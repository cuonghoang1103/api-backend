/**
 * azure-devops — Chapter 2 — Identity: Entra ID and Azure RBAC / Chương 2 — Danh tính: Entra ID và Azure RBAC
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-azure-devops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T11:09. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Identity: Entra ID and Azure RBAC|||Chương 2 — Danh tính: Entra ID và Azure RBAC",
  description: "Chỗ Azure khác AWS nhiều nhất.",
  lessons: [
    {
      title: "2.1 — Microsoft Entra ID: users, groups, app registrations, service principals|||2.1 — Microsoft Entra ID: user, group, app registration, service principal",
      slug: "azd-2-1-entra",
      type: "LESSON",
      isFreePreview: true,
      description: "Entra ID không phải AD tại chỗ; phân biệt tenant, user, group, app registration, service principal; credential, hạn secret, Entra role vs Azure RBAC, MFA và Conditional Access, đối chiếu IAM của AWS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · Identity</span>
<h2>Everyone is an "identity" in Entra ID: people carry an employee badge, applications carry a contractor badge, and permissions do not travel with the badge</h2>
<p class="lead">This lesson answers: when you are added to a customer's tenant, or when a pipeline needs to call Azure, who is "behind" that request and how does Azure know? By the end you can tell tenant, user, group, app registration, service principal and managed identity apart; read a token; explain why an application secret is a time bomb; and say what MFA and Conditional Access do — all compared with the AWS IAM you already know.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-2-1-entra/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-2-1-entra/</code>. The program text is in Vietnamese.</p></div>

<h3>A message in your OJT week (hypothetical situation)</h3>
<p>You are an intern on an outsourcing project. On Monday morning an email arrives: "You've been invited to collaborate", from the customer's tenant. You click it, are forced to register MFA (multi-factor authentication), then enter the portal and see exactly one resource group. On Wednesday afternoon the team lead writes: "The pipeline says <code>AADSTS7000222</code>, can you look?" You open the log and find one long error line. All of this — the invitation, MFA, few permissions, the pipeline error — is <strong>Microsoft Entra ID</strong>, Azure's "HR department". Understanding it before RBAC (lesson 2.2) and managed identity (lesson 2.3) makes both much easier.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-1-khai-niem">AWS 1.1 — Users, groups, roles and policies</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">AWS 1.5 — Roles and temporary credentials (STS)</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">AWS 1.6 — Roles for machines: OIDC</a>: on AWS a user has a password or access keys, a group collects users, a role is a "hat" carrying temporary permissions, and a machine (GitHub Actions) swaps an OIDC token for a role. This lesson does not teach those ideas again; it only points at where Azure <em>cuts differently</em>: identity lives in one service (Entra ID) and permissions on resources live in another (RBAC).</p></div>
<p>Also already learned in <a href="/courses/authentication/learn?lessonSlug=auth-8-1-oauth-la-gi">Authentication 8.1 — OAuth</a>: OAuth and OIDC are how an application gets a token instead of holding a user's password; TOTP (a 6-digit code that changes with time) and passkeys are in <a href="/courses/authentication/learn?lessonSlug=auth-7-2-totp">7.2</a> and <a href="/courses/authentication/learn?lessonSlug=auth-7-4-passkey">7.4</a>. Tenant and subscription are in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">lesson 1.2</a>. The multi-cloud identity map (AWS–Azure–Google) will be studied in depth in the <a href="/courses/cloud-architecture">Cloud Architecture</a> course (in preparation).</p>

<h3>AWS ↔ Azure comparison for identity</h3>
<p>Microsoft's official comparison pairs both IAM and IAM Identity Center of AWS with <strong>Microsoft Entra ID</strong> (see the <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/security-identity">security-identity page</a>, read 09/12/2026). Pairing by <em>job</em> is more detailed:</p>
<table>
<thead><tr><th>Job</th><th>AWS</th><th>Azure</th><th>Remember</th></tr></thead>
<tbody>
<tr><td>A person who signs in</td><td>IAM user (or IAM Identity Center user)</td><td>Entra user</td><td>An Entra user belongs to a <em>tenant</em> and serves both the Azure portal and Microsoft 365; an AWS IAM user lives in one account only.</td></tr>
<tr><td>Collecting people</td><td>IAM group</td><td>Entra group</td><td>Assign permissions to a group, not to individuals — the same principle.</td></tr>
<tr><td>A temporary hat for machines</td><td>IAM role + STS</td><td>Service principal / managed identity</td><td>Entra has no "role that carries permissions" like IAM; an Azure role is just a list of permissions that is <em>assigned</em> to an identity (lesson 2.2).</td></tr>
<tr><td>A machine's long-lived key</td><td>Access key</td><td>Client secret or certificate of an app registration</td><td>Same risk: leak it and it is gone.</td></tr>
<tr><td>Trusting an outside token issuer</td><td>OIDC provider + role trust policy</td><td>Federated credential</td><td>Lesson 9.4, for pipelines.</td></tr>
<tr><td>Granting permissions on resources</td><td>IAM policy attached to a user/role</td><td>Azure RBAC (role assignment)</td><td>Lesson 2.2; it is <em>not inside</em> Entra.</td></tr>
<tr><td>Administering the directory itself</td><td>IAM admin (e.g. the AdministratorAccess policy) manages IAM; the root user is the account owner, outside IAM</td><td>Entra role (e.g. Global Administrator)</td><td>Not 1-to-1: Global Administrator is just a role inside the tenant, not an "owner" like root, and has no access to subscriptions until it elevates (see "two worlds of permissions").</td></tr>
</tbody>
</table>

<h3>Entra ID is not on-premises Active Directory</h3>
<p>Its old name was <strong>Azure Active Directory (Azure AD)</strong>; Microsoft announced the rename to Microsoft Entra ID on 11 July 2023 and began renaming across its interfaces on 15 August 2023 (the <a href="https://learn.microsoft.com/en-us/entra/fundamentals/new-name">new-name page</a>). So you will see both names in older documents, blogs, and in your team lead's mouth.</p>
<p>The words "Active Directory" make many people think it is the AD installed on a company server, moved to the cloud. <strong>It is not.</strong> Active Directory Domain Services (AD DS) is a system for the <em>internal network</em>: domain controller servers, Windows machines "joined to the domain", internal applications using LDAP, NTLM or Kerberos, and Group Policy. Entra ID is an identity service <em>on the internet</em>; applications connect with OAuth2, SAML or WS-* (and OpenID Connect) — the web protocols you know from the Authentication course. The <a href="https://learn.microsoft.com/en-us/entra/fundamentals/compare">official comparison</a> says the same: AD DS serves applications using LDAP and Windows-Integrated Authentication (NTLM and Kerberos); Entra serves SaaS applications using OAuth2, SAML and WS-*.</p>
<p>Analogy: on-premises AD is the <em>security desk of one building</em>, issuing key cards to people already standing inside. Entra ID is an <em>online HR department</em>: it issues an "employee badge" that works at any building (application) that agrees to trust this HR department, wherever you sit. A company that has both links them with a sync tool (Microsoft Entra Connect) or builds a Microsoft-managed AD domain (Microsoft Entra Domain Services — the documentation says it is a stand-alone domain, not an extension of the on-premises domain). That part is name-level knowledge; your Azure project usually touches only Entra ID.</p>
<table>
<thead><tr><th></th><th>AD DS (on-premises)</th><th>Microsoft Entra ID</th></tr></thead>
<tbody>
<tr><td>Where it runs</td><td>Domain controllers on company servers</td><td>Microsoft's cloud service</td></tr>
<tr><td>Application protocols</td><td>LDAP, NTLM, Kerberos</td><td>OAuth2, OIDC, SAML, WS-*</td></tr>
<tr><td>Managing Windows machines</td><td>Group Policy, domain join</td><td>Not its main job (other services do it)</td></tr>
<tr><td>Isolation unit</td><td>Domain / forest</td><td>Tenant</td></tr>
</tbody>
</table>

<h3>The tenant, and why a subscription "trusts" it</h3>
<p>A <strong>tenant</strong> is one organization's Entra ID "building": it holds that organization's users, groups and applications, carries a <em>tenant ID</em> (a GUID — an identifier shaped like <code>xxxxxxxx-xxxx-…</code>) and usually a domain like <code>name.onmicrosoft.com</code>. <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">Lesson 1.2</a> already drew the tenant → subscription tree; what is new here is the <em>trust</em> relationship: Microsoft's documentation says "Subscriptions can only trust a single directory while one Microsoft Entra tenant might be trusted by multiple subscriptions" (the <a href="https://learn.microsoft.com/en-us/entra/fundamentals/how-subscriptions-associated-directory">how-subscriptions-associated-directory page</a>). So each subscription asks <em>exactly one</em> tenant "who is this person" — while one tenant can be trusted by many subscriptions.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tenant (Entra ID)</span><span class="lz-v">The HR department: users, groups, app registrations, service principals. The tenant ID is a GUID.</span></div>
  <div class="lz-layer"><span class="lz-k">Subscriptions A, B, C…</span><span class="lz-v">Each trusts exactly ONE tenant; billing is separate (lessons 1.2, 1.4).</span></div>
  <div class="lz-layer"><span class="lz-k">Resource group</span><span class="lz-v">One project's box of belongings (lesson 1.2).</span></div>
  <div class="lz-layer"><span class="lz-k">Resources</span><span class="lz-v">App Service, Key Vault, VMs… — RBAC (lesson 2.2) decides who may touch them.</span></div>
</div>
<p>Practical consequence: when you say "I sign in to Azure", there are really <strong>two steps</strong>: Entra ID confirms <em>who you are</em> (authentication), then Azure RBAC checks <em>what you may do</em> on each resource (authorization). They are two different systems; mixing them up is the source of almost every "I can sign in but I see nothing" question.</p>

<h3>The kinds of identity: people, groups, applications, machines</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">User — the employee badge</div><div class="lz-nsub">A member of the tenant, or a guest invited from another organization. The sign-in name is the UPN (user principal name), shaped like an email.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Group — a shared list</div><div class="lz-nsub">A security group for assigning permissions; a Microsoft 365 group for collaboration (users only). Members are added by hand (assigned) or by a rule (dynamic).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">App registration — the contractor's registration file</div><div class="lz-nsub">The "original" of an application, in its home tenant. It has an Application (client) ID.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Service principal — the contractor's access badge</div><div class="lz-nsub">The "in-use copy" of the application inside ONE specific tenant; this is what receives permissions.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Managed identity — the badge bolted to the machine</div><div class="lz-nsub">A kind of service principal that Azure manages itself; no password to keep (lesson 2.3).</div></div></div>
</div>

<h3>Users, guests, and an intern's reality</h3>
<p>A user in the tenant has a UPN like <code>cuong@khachhang-demo.onmicrosoft.com</code> (a made-up name for illustration). But outsourcing staff are usually <em>not</em> given a new account in the customer's tenant: they are <strong>invited as guests (B2B)</strong> with their own company email. The UPN inside the customer's tenant then looks like your email with the <code>@</code> turned into <code>_</code>, then <code>#EXT#</code>, then the customer's tenant name — Microsoft's own example: <code>john_contoso.com#EXT#@fabrikam.onmicrosoft.com</code> (the <a href="https://learn.microsoft.com/en-us/entra/external-id/user-properties">user-properties page</a>). Seeing <code>#EXT#</code> in a name means a guest.</p>
<p>Guests are restricted by default: they cannot enumerate all users, groups and other directory objects (the <a href="https://learn.microsoft.com/en-us/entra/fundamentals/users-default-permissions">users-default-permissions page</a>). Member users, by default, <em>can register applications</em> — but an organization can switch that off, and large customer tenants often do. So if your <code>az ad app create</code> on a customer tenant says you lack permission, that is normal: ask the tenant administrator, do not try to work around it.</p>
<p><strong>Groups</strong> are where you should assign everything. Two kinds are common: <em>security groups</em> ("used to manage access to shared resources") and <em>Microsoft 365 groups</em> (for collaboration; users only). Membership is either <em>assigned</em> (added by hand) or <em>dynamic</em> (a rule adds and removes people, for example by department) (the <a href="https://learn.microsoft.com/en-us/entra/fundamentals/concept-learn-about-groups">concept-learn-about-groups page</a>). Why assign to groups: when you leave the project, an administrator removes you from the group and all your access is revoked at once, instead of hunting through every resource group.</p>

<h3>App registration and service principal: one application, two objects</h3>
<p>This is where newcomers get most confused, so go slowly. An application that wants to talk to Azure (a pipeline, the LabFlow API, a script) needs an identity in Entra. That identity has <em>two</em> parts:</p>
<ul>
<li><strong>Application object — shown in the portal as "App registrations".</strong> Like the <em>contractor's registration file</em> submitted to HR: exactly one copy, in the tenant where the application was registered (the home tenant). It describes the application: name, <em>Application (client) ID</em>, credentials (secret, certificate, federated), and the API permissions the application asks for.</li>
<li><strong>Service principal — shown in the portal as "Enterprise applications".</strong> Like the <em>specific access badge</em> issued to the contractor for <em>one building</em>. Every tenant where the application is used has its own service principal. The documentation: the application object "resides in the Microsoft Entra tenant where the application was registered", while a service principal is created in "every tenant where the application is used" (the <a href="https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals">app-objects-and-service-principals page</a>).</li>
</ul>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Register the application</span><span class="lz-d">Create the application object in the home tenant: it gets a client ID.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">A service principal exists</span><span class="lz-d">Each tenant using the application has one, with a different objectId.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Attach a credential</span><span class="lz-d">Secret, certificate or federated credential — to prove "I am this application".</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Ask for a token</span><span class="lz-d">Send the client ID + credential to Entra ID, receive an access token.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Call the API</span><span class="lz-d">Send the token to Azure; RBAC checks the service principal's permissions.</span></div>
</div>
<p>Three kinds of service principal, per the documentation: <em>Application</em> (the in-use copy of an application object), <em>Managed identity</em> (managed by Azure, no application object attached) and <em>Legacy</em> (created before App registrations existed). This lesson focuses on the first kind; the second is lesson 2.3.</p>
<p>Who creates what: the documentation says that when you register an application, the application object and a service principal "are automatically created in your home tenant" (registration in the portal). With the CLI, these are two separate commands: <code>az ad app create</code> creates the application object and <code>az ad sp create --id &lt;appId&gt;</code> creates the service principal. If the second command says it already exists, the service principal is already there — fine. And <code>az ad sp create-for-rbac</code> does both in one command, but by the documentation it <em>assigns no role</em> by default ("By default, this command does not assign any role").</p>
<p>The biggest source of errors is the <strong>three GUIDs</strong>: the client ID (appId), the objectId of the application object, and the objectId of the service principal. To <em>sign in</em> you use the appId; to <em>assign</em> an RBAC role, the subject is the objectId of the <em>service principal</em>. Run the next step to see it with your own eyes.</p>

<h3>Step-by-step run 1 — let the CLI state the real syntax</h3>
<p>The authoring machine is not signed in to Azure; <code>--help</code> works without touching any account. You can type the same on your machine (install Azure CLI in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>) and get the same lines; your version number may differ.</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong', AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions', AZURE_CORE_COLLECT_TELEMETRY: 'no' };
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
function show(command, ...starts) {
  const lines = az(...command.split(' '), '--help').split('&#92;n');
  console.log(&#96;$ az &#36;{command} --help&#96;);
  for (const start of starts) {
    const i = lines.findIndex((l) =&gt; l.startsWith(start));
    if (i &lt; 0) { console.log(&#96;(không thấy &#36;{start.trim()})&#96;); continue; }
    console.log(lines[i]);
    for (let j = i + 1; /^ {20,}/.test(lines[j]); j++) console.log(lines[j]);
  }
  console.log('');
}
const v = JSON.parse(az('version'));
console.log(&#96;$ az version  -&gt;  azure-cli &#36;{v['azure-cli']}&#92;n&#96;);
show('ad app create', '    --sign-in-audience');
show('ad sp create', '    --id');
show('ad app credential reset', '    --append', '    --cert', '    --years');
show('ad group member add', '    --member-id');
show('ad user create', '    --force-change-password-next-sign-in');</code></pre>
<div class="out">$ az version  -&gt;  azure-cli 2.93.0

$ az ad app create --help
    --sign-in-audience               : Specifies the Microsoft accounts that are supported for the
                                       current application.  Allowed values: AzureADMultipleOrgs,
                                       AzureADMyOrg, AzureADandPersonalMicrosoftAccount,
                                       PersonalMicrosoftAccount.

$ az ad sp create --help
    --id        [Required] : Identifier uri, application id, or object id of the associated
                             application.

$ az ad app credential reset --help
    --append               : Append the new credential instead of overwriting.
    --cert                 : Certificate to use for credentials. When used with &#96;--keyvault,&#96;,
                             indicates the name of the cert to use or create. Otherwise, supply a
                             PEM or DER formatted public certificate string. Use &#96;@{path}&#96; to load
                             from a file. Do not include the private key.
    --years                : Number of years for which the credentials will be valid. Default: 1
                             year.

$ az ad group member add --help
    --member-id [Required] : The object ID of the contact, group, user, or service principal.

$ az ad user create --help
    --force-change-password-next-sign-in : Marks this user as needing to update their password the
                                           next time they authenticate. If omitted, false will be
                                           used.  Allowed values: false, true.
</div>
<p>Two things to notice. <code>--sign-in-audience</code> decides in how many tenants the application can be used (<code>AzureADMyOrg</code> is the home tenant only, <code>AzureADMultipleOrgs</code> any organizational tenant). And <code>--cert</code> for a credential <em>takes only the public certificate</em>: the help line says plainly "Do not include the private key".</p>

<h3>Step-by-step run 2 — an application asks for a token, and what the token contains</h3>
<p>An application uses the <strong>client credentials flow</strong> (the application's own credentials — no person typing): it sends <code>POST /{tenant}/oauth2/v2.0/token</code> with <code>grant_type=client_credentials</code>, <code>client_id</code>, <code>scope</code> and <code>client_secret</code> (or a certificate), per the <a href="https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-client-creds-grant-flow">documentation for this flow</a>. The <code>scope</code> must be the resource identifier plus the suffix <code>/.default</code> (for example <code>https://graph.microsoft.com/.default</code> for Microsoft Graph, or <code>https://management.azure.com/.default</code> for Azure Resource Manager). The program below builds a <em>fake server</em> on 127.0.0.1:20450 that keeps exactly those rules, calls it three times (correct, missing <code>/.default</code>, wrong secret), then decodes the token payload.</p>
<p><strong>Before reading the token, two concepts.</strong> The access token here is a <strong>JWT</strong> (JSON Web Token): three parts joined by dots, <code>eyJ….eyJ….signature</code>. The first is the header, the middle one (it also starts with <code>eyJ</code>) is the <em>payload</em> — a JSON object encoded as <em>base64url</em> (just a rewriting, not secret encryption) — and the last is the signature. Each field in the payload is a <strong>claim</strong> (a statement about the token: who issued it, for whom…). The seven claims the program prints:</p>
<table>
<thead><tr><th>Claim</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>iss</code></td><td>Issuer — who issued the token (Entra's address for this tenant)</td></tr>
<tr><td><code>aud</code></td><td>Audience — which API the token is for; another API that receives it will reject it</td></tr>
<tr><td><code>tid</code></td><td>Tenant ID — which tenant the token belongs to</td></tr>
<tr><td><code>oid</code></td><td>Object ID of the principal (user or service principal) in the directory</td></tr>
<tr><td><code>sub</code></td><td>Subject — a stable identifier of the principal, but specific to each application</td></tr>
<tr><td><code>azp</code></td><td>Authorized party — which application (client ID) asked for the token</td></tr>
<tr><td><code>scp</code></td><td>Scope — permissions the <em>user</em> delegated to the application (only in tokens with a person)</td></tr>
</tbody>
</table>
<p>The program also prints <code>roles</code>: the <em>application's own</em> permissions (app permissions) that an admin has consented to, for example Microsoft Graph's <code>User.Read.All</code>. Do not confuse it with an Azure RBAC role (Owner, Reader…) — the two are unrelated, see "two worlds of permissions".</p>
<pre><code class="language-javascript">import http from 'node:http';
import { createHmac, randomBytes } from 'node:crypto';
const TENANT = 'aaaaaaaa-0000-0000-0000-000000000001';
const APP_ID = 'cccccccc-1111-0000-0000-00000000000a';
const SP_OID = '22222222-aaaa-0000-0000-000000000001';
const USER_OID = '99999999-aaaa-0000-0000-000000000009';
const SECRET = randomBytes(12).toString('hex');
const SIGN_KEY = randomBytes(16);
const b64 = (o) =&gt; Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt(claims) {
  const head = b64({ alg: 'HS256', typ: 'JWT' });
  const body = b64(claims);
  return &#96;&#36;{head}.&#36;{body}.&#36;{createHmac('sha256', SIGN_KEY).update(&#96;&#36;{head}.&#36;{body}&#96;).digest('base64url')}&#96;;
}
const decode = (t) =&gt; JSON.parse(Buffer.from(t.split('.')[1], 'base64url').toString());
const now = Math.floor(Date.now() / 1000);
const base = { iss: &#96;https://login.microsoftonline.com/&#36;{TENANT}/v2.0&#96;, iat: now, nbf: now, exp: now + 3600, tid: TENANT, azp: APP_ID, ver: '2.0' };

const server = http.createServer((req, res) =&gt; {
  let raw = '';
  req.on('data', (c) =&gt; { raw += c; });
  req.on('end', () =&gt; {
    const f = new URLSearchParams(raw);
    const send = (code, o) =&gt; { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (req.method !== 'POST' || req.url !== &#96;/&#36;{TENANT}/oauth2/v2.0/token&#96;) return send(404, { error: 'not_found' });
    if (f.get('grant_type') !== 'client_credentials') return send(400, { error: 'unsupported_grant_type' });
    const scope = f.get('scope') || '';
    if (!scope.endsWith('/.default')) return send(400, { error: 'invalid_scope', hint: 'client credentials chỉ nhận scope dạng &lt;resource&gt;/.default' });
    if (f.get('client_id') !== APP_ID || f.get('client_secret') !== SECRET) return send(401, { error: 'invalid_client' });
    const aud = scope.slice(0, -'/.default'.length);
    send(200, { token_type: 'Bearer', expires_in: 3600, access_token: jwt({ ...base, aud, oid: SP_OID, sub: SP_OID, roles: ['User.Read.All'] }) });
  });
});

const call = async (port, body) =&gt; {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{port}/&#36;{TENANT}/oauth2/v2.0/token&#96;, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(body) });
  return { status: r.status, json: await r.json() };
};
const PORT = 20450;
const timer = setTimeout(() =&gt; process.exit(2), 15000);
await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
try {
  console.log('MÔ PHỎNG (không phải Entra thật) — máy chủ giả 127.0.0.1:20450 theo learn.microsoft.com/entra/identity-platform/v2-oauth2-client-creds-grant-flow');
  console.log('Token ký HS256 bằng khoá cục bộ vừa sinh; Entra thật ký bất đối xứng — bài chỉ dùng để thấy HÌNH DẠNG request và claim.&#92;n');
  const ok = { grant_type: 'client_credentials', client_id: APP_ID, client_secret: SECRET, scope: 'https://graph.microsoft.com/.default' };
  const shown = { ...ok, client_secret: '****' };
  console.log('POST /{tenant}/oauth2/v2.0/token  body =', JSON.stringify(shown));
  const a = await call(PORT, ok);
  console.log('  -&gt;', a.status, 'token_type =', a.json.token_type, 'expires_in =', a.json.expires_in, '(do server giả đặt)');
  const b = await call(PORT, { ...ok, scope: 'https://graph.microsoft.com' });
  console.log('Thiếu /.default -&gt;', b.status, JSON.stringify(b.json));
  const c = await call(PORT, { ...ok, client_secret: 'sai-bi-mat' });
  console.log('Sai secret      -&gt;', c.status, JSON.stringify(c.json));
  const appTok = decode(a.json.access_token);
  const userTok = { ...base, aud: 'https://graph.microsoft.com', oid: USER_OID, sub: 'abc-user-sub', scp: 'User.Read' };
  console.log('&#92;nGiải mã payload (không cần khoá — payload chỉ được mã hoá base64url, KHÔNG được giấu):');
  const keys = ['iss', 'aud', 'tid', 'oid', 'sub', 'azp', 'scp', 'roles'];
  console.log('claim | token của ứng dụng (client credentials) | token của người dùng (đăng nhập)');
  for (const k of keys) console.log(&#96;&#36;{k} | &#36;{[appTok[k]].flat()[0] === undefined ? '(không có)' : [appTok[k]].flat().join(',')} | &#36;{userTok[k] ?? '(không có)'}&#96;);
  console.log(&#96;&#92;noid của app token = objectId của SERVICE PRINCIPAL (&#36;{SP_OID.slice(0, 8)}…), không phải appId; appId nằm ở azp (token v2.0). roles = app permission đã được admin consent, không phải Azure RBAC role.&#96;);
} finally {
  clearTimeout(timer);
  server.close();
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Entra thật) — máy chủ giả 127.0.0.1:20450 theo learn.microsoft.com/entra/identity-platform/v2-oauth2-client-creds-grant-flow
Token ký HS256 bằng khoá cục bộ vừa sinh; Entra thật ký bất đối xứng — bài chỉ dùng để thấy HÌNH DẠNG request và claim.

POST /{tenant}/oauth2/v2.0/token  body = {"grant_type":"client_credentials","client_id":"cccccccc-1111-0000-0000-00000000000a","client_secret":"****","scope":"https://graph.microsoft.com/.default"}
  -&gt; 200 token_type = Bearer expires_in = 3600 (do server giả đặt)
Thiếu /.default -&gt; 400 {"error":"invalid_scope","hint":"client credentials chỉ nhận scope dạng &lt;resource&gt;/.default"}
Sai secret      -&gt; 401 {"error":"invalid_client"}

Giải mã payload (không cần khoá — payload chỉ được mã hoá base64url, KHÔNG được giấu):
claim | token của ứng dụng (client credentials) | token của người dùng (đăng nhập)
iss | https://login.microsoftonline.com/aaaaaaaa-0000-0000-0000-000000000001/v2.0 | https://login.microsoftonline.com/aaaaaaaa-0000-0000-0000-000000000001/v2.0
aud | https://graph.microsoft.com | https://graph.microsoft.com
tid | aaaaaaaa-0000-0000-0000-000000000001 | aaaaaaaa-0000-0000-0000-000000000001
oid | 22222222-aaaa-0000-0000-000000000001 | 99999999-aaaa-0000-0000-000000000009
sub | 22222222-aaaa-0000-0000-000000000001 | abc-user-sub
azp | cccccccc-1111-0000-0000-00000000000a | cccccccc-1111-0000-0000-00000000000a
scp | (không có) | User.Read
roles | User.Read.All | (không có)

oid của app token = objectId của SERVICE PRINCIPAL (22222222…), không phải appId; appId nằm ở azp (token v2.0). roles = app permission đã được admin consent, không phải Azure RBAC role.</div>
<p>This is a <strong>simulation</strong>: it keeps the client-credentials rules and the claim names from the <a href="https://learn.microsoft.com/en-us/entra/identity-platform/access-token-claims-reference">claims reference page</a> (<code>scp</code> appears only in user tokens; <code>roles</code> only in application tokens; <code>azp</code> is the client ID in a v2.0 token; <code>aud</code> is the resource the token is for). The simulated token has the <strong>v2.0</strong> shape for illustration. Real tokens do not always look like this: an API can accept a different token version. For example Azure Resource Manager (<code>az account get-access-token</code>) issues <strong>v1.0</strong> tokens, where <code>iss</code> is <code>https://sts.windows.net/&lt;tenant&gt;/</code>, the client ID is in <code>appid</code> rather than <code>azp</code>, and <code>aud</code> often has a trailing <code>/</code> — so do not be surprised if your real token differs from the table above (real Microsoft Graph tokens are usually v1.0-shaped too, and Microsoft says tokens issued for its own APIs use a proprietary format, so never write code that depends on their contents; the table above matches an API that you register yourself with <code>requestedAccessTokenVersion</code> set to 2). It ignores everything else: the real asymmetric signature of Entra, real token lifetimes, consent checks. A real token is obtained with <code>az account get-access-token</code> once you are signed in.</p>
<p>Three takeaways. One: <strong>a token's payload is not hidden</strong> — anyone holding the token can read the claims; the secret lies in the signature and in not handing the token to anyone. Two: the <code>oid</code> of an application token is the objectId of the <em>service principal</em>, while the client ID sits in <code>azp</code> (v2.0 token). Three: an application token <em>has no</em> <code>scp</code> because no person delegated anything; it carries <code>roles</code> instead.</p>

<h3>Step-by-step run 3 — look at the three GUIDs across two tenants</h3>
<p>To avoid mixing them up, read a miniature Entra directory in <code>directory.json</code> (built for this lesson, not real data): one application registered in tenant <code>labflow-dev</code> and allowed in the customer's tenant.</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const dir = JSON.parse(readFileSync(new URL('./directory.json', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Entra thật) — mô hình theo learn.microsoft.com/entra/identity-platform/app-objects-and-service-principals');
console.log('Đọc directory.json: mỗi tenant giữ những đối tượng nào?&#92;n');
for (const [name, t] of Object.entries(dir.tenants)) {
  console.log(&#96;Tenant &#36;{name} (&#36;{t.tenantId.slice(0, 8)}…) — &#36;{t.role}&#96;);
  for (const a of dir.applicationObjects.filter((x) =&gt; x.tenant === name))
    console.log(&#96;  [App registration  ] &#36;{a.displayName}  objectId=&#36;{a.id.slice(0, 8)}…  appId=&#36;{a.appId.slice(0, 8)}…  audience=&#36;{a.signInAudience}&#96;);
  for (const s of dir.servicePrincipals.filter((x) =&gt; x.tenant === name))
    console.log(&#96;  [Service principal ] &#36;{s.displayName}  objectId=&#36;{s.id.slice(0, 8)}…  appId=&#36;{s.appId.slice(0, 8)}…  type=&#36;{s.type}&#96;);
  console.log('');
}
function whatIs(id) {
  const hits = [];
  for (const a of dir.applicationObjects) {
    if (a.id === id) hits.push(&#96;objectId của App registration "&#36;{a.displayName}" (tenant &#36;{a.tenant})&#96;);
    if (a.appId === id) hits.push(&#96;appId (client ID) của "&#36;{a.displayName}" — dùng để ĐĂNG NHẬP, chung cho mọi tenant&#96;);
  }
  for (const s of dir.servicePrincipals) {
    if (s.id === id) hits.push(&#96;objectId của service principal "&#36;{s.displayName}" ở tenant &#36;{s.tenant} — đây là principalId khi GÁN QUYỀN&#96;);
  }
  return hits.length ? hits : ['không khớp đối tượng nào'];
}
console.log('Ba chuỗi GUID hay bị lẫn — chúng là gì?');
for (const id of ['cccccccc-1111-0000-0000-00000000000a', '11111111-aaaa-0000-0000-000000000001', '33333333-bbbb-0000-0000-000000000001'])
  for (const line of whatIs(id)) console.log(&#96;  &#36;{id.slice(0, 8)}… = &#36;{line}&#96;);
const same = dir.servicePrincipals.filter((s) =&gt; s.appId === 'cccccccc-1111-0000-0000-00000000000a');
console.log(&#96;&#92;nCùng một appId có &#36;{same.length} service principal (mỗi tenant một cái, objectId khác nhau).&#96;);
const mi = dir.servicePrincipals.find((s) =&gt; s.type === 'ManagedIdentity');
console.log(&#96;Managed identity "&#36;{mi.displayName}" có service principal nhưng &#36;{dir.applicationObjects.some((a) =&gt; a.appId === mi.appId) ? 'CÓ' : 'KHÔNG có'} App registration đi kèm.&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Entra thật) — mô hình theo learn.microsoft.com/entra/identity-platform/app-objects-and-service-principals
Đọc directory.json: mỗi tenant giữ những đối tượng nào?

Tenant labflow-dev (aaaaaaaa…) — tenant nhà của app (home tenant)
  [App registration  ] labflow-pipeline  objectId=11111111…  appId=cccccccc…  audience=AzureADMultipleOrgs
  [Service principal ] labflow-pipeline  objectId=22222222…  appId=cccccccc…  type=Application
  [Service principal ] app-labflow-api  objectId=44444444…  appId=dddddddd…  type=ManagedIdentity

Tenant khachhang-demo (bbbbbbbb…) — tenant của khách hàng (app được cho phép dùng)
  [Service principal ] labflow-pipeline  objectId=33333333…  appId=cccccccc…  type=Application

Ba chuỗi GUID hay bị lẫn — chúng là gì?
  cccccccc… = appId (client ID) của "labflow-pipeline" — dùng để ĐĂNG NHẬP, chung cho mọi tenant
  11111111… = objectId của App registration "labflow-pipeline" (tenant labflow-dev)
  33333333… = objectId của service principal "labflow-pipeline" ở tenant khachhang-demo — đây là principalId khi GÁN QUYỀN

Cùng một appId có 2 service principal (mỗi tenant một cái, objectId khác nhau).
Managed identity "app-labflow-api" có service principal nhưng KHÔNG có App registration đi kèm.</div>
<p>This simulation only keeps the documentation's "one application object, many service principals" model; it has no consent, no permissions, no credentials. What to see: one <code>appId</code> with two service principals whose objectIds differ across the two tenants; and a managed identity that has a service principal but no app registration.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — pasting the appId where an objectId is needed.</strong> When you assign a role (lesson 2.2) or add to a group, the subject is the <em>objectId of the service principal</em>. Paste the client ID (appId) or the app registration's objectId and the command says not found or assigns the wrong object. How to avoid it: always ask again with <code>az ad sp show --id &lt;appId&gt; --query id -o tsv</code> and paste that result. Where that GUID ends up (studied properly in lesson 2.2) looks like this: <code>az role assignment create --assignee-object-id &lt;spObjectId&gt; --assignee-principal-type ServicePrincipal --role Reader --scope &lt;scope&gt;</code>.</p></div>

<h3>An application's credential: a secret, a certificate, or no secret at all</h3>
<p>To get a token, the application must prove it is itself. There are three ways, from weak to strong (Microsoft's documentation advises "a certificate or federated credential instead of a shared secret"):</p>
<table>
<thead><tr><th>Way</th><th>What it is</th><th>Risk</th></tr></thead>
<tbody>
<tr><td>Client secret</td><td>A string like a password, shown in full only when created; it has an expiry date</td><td>Whoever has the string becomes the application; when it expires the application stops</td></tr>
<tr><td>Certificate</td><td>A key pair: the private key stays on the application server, only the public part is uploaded to Entra</td><td>You must protect the private key; certificates also expire</td></tr>
<tr><td>Federated credential</td><td>Entra trusts a token from another issuer (for example GitHub Actions OIDC) that matches a "subject" you declare</td><td>No secret to store or leak — like AWS 1.6 and <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3</a>; lesson 9.4 does it for Azure Pipelines</td></tr>
</tbody>
</table>
<p>For certificates, the key point is separating the public and private halves. Try it with OpenSSL (a real tool, present on the authoring machine); the script <code>04-cert.sh</code> makes a temporary key pair, checks that the public part contains no private key, then prints the name and the fingerprint — what is used to recognise a certificate.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Tạo chứng chỉ tự ký làm "credential" cho app registration: khoá riêng ở lại máy bạn, chỉ tải phần công khai lên.
set -euo pipefail
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
openssl req -x509 -newkey rsa:2048 -nodes -days 365 &#92;
  -subj "/CN=labflow-pipeline-demo" &#92;
  -keyout "$dir/private.key" -out "$dir/public-cert.pem" 2&gt;/dev/null
echo "Tệp công khai (tải lên Entra) chứa khoá riêng không?  $(grep -c 'PRIVATE KEY' "$dir/public-cert.pem" || true) dòng PRIVATE KEY"
echo "Tệp khoá riêng (ở lại máy)    chứa khoá riêng không?  $(grep -c 'PRIVATE KEY' "$dir/private.key") dòng PRIVATE KEY"
openssl x509 -in "$dir/public-cert.pem" -noout -subject -enddate
openssl x509 -in "$dir/public-cert.pem" -noout -fingerprint -sha1</code></pre>
<div class="out">Tệp công khai (tải lên Entra) chứa khoá riêng không?  0 dòng PRIVATE KEY
Tệp khoá riêng (ở lại máy)    chứa khoá riêng không?  2 dòng PRIVATE KEY
subject=CN=labflow-pipeline-demo
notAfter=Dec  9 06:01:00 2027 GMT
sha1 Fingerprint=64:6E:B4:26:8C:EE:FA:DD:36:75:09:B1:5E:5B:B0:10:F3:87:D1:8C</div>
<p>The fingerprint and expiry date come from one run on the authoring machine, so yours will differ. The public part (<code>public-cert.pem</code>) is what you attach to the app registration, for example <code>az ad app credential reset --id &lt;appId&gt; --cert @public-cert.pem --append</code> (the parameter names were seen in run 1; <code>--append</code> adds rather than overwrites existing credentials).</p>

<h3>An expiring secret is an incident on a timer</h3>
<p>A client secret has an expiry date. When it expires, token requests fail with <code>AADSTS7000222</code>, described in the <a href="https://learn.microsoft.com/en-us/entra/identity-platform/reference-error-codes">error code list</a> as "InvalidClientSecretExpiredKeysProvided - The provided client secret keys are expired" (while <code>AADSTS7000215</code> is "Invalid client secret is provided" — a wrong value). The pipeline was green last night and red this morning: that is the team lead's message at the start. Hypothetical situation: a secret made long ago for a monthly report, its creator has left, nobody remembers; on the expiry day the job stops and half a morning goes into finding which application it was.</p>
<p>The hypothetical above has happened in the real world. <strong>A sourced incident:</strong> on 03/02/2020 Microsoft Teams was down for several hours for many users. The Microsoft 365 Status account then posted that "an authentication certificate has expired", pointing to item TM202916 in the Admin center (quoted via <a href="https://www.theregister.com/software/2020/02/03/microsoft-teams-starts-february-with-a-good-old-fashioned-titsup/1500974">The Register</a>, read on 09/12/2026). Outlets disagree on the duration and number of affected users, so this lesson copies no figures. Limit of the source: I could not read Microsoft's official post-incident report (the original Microsoft 365 Status page was not accessible when this was written), so only what Microsoft said publicly through that quote is stated. The lesson is this topic's lesson: <em>an expiring certificate/secret is a failure with an exactly known date</em>, and even a large provider gets hit.</p>
<p>Prevention, drawn for your team (not Microsoft's words): (1) <strong>inventory expiry dates</strong> of every secret/certificate in one list; (2) <strong>early warnings</strong> (e.g. 30 days, 7 days) to a team, not a single person; (3) every credential has a named <strong>owner</strong>; (4) prefer credentials that do not expire this way (federated, managed identity).</p>
<p>The defence is an <em>inventory</em>. The program below reads a simplified file modelled on the credential properties (field names follow Microsoft Graph, but it is not real <code>az</code> output) with a fixed check date so the result is repeatable, and flags three kinds: expiring soon, already expired, and too long-lived. The thresholds of 30 and 365 days are this example team's choice, not an Azure rule.</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('./credentials.json', import.meta.url), 'utf8'));
const today = new Date(&#96;&#36;{data.ngayKiem}T00:00:00Z&#96;);
const days = (iso) =&gt; Math.round((new Date(iso) - today) / 86400000);
const WARN = 30, LONG = 365; // ngưỡng do TEAM chọn, không phải luật của Azure
console.log(&#96;MÔ PHỎNG (không phải az/Graph thật) — đọc credentials.json (dạng đơn giản hoá của thuộc tính passwordCredentials/keyCredentials/federated credentials của application). Ngày kiểm cố định: &#36;{data.ngayKiem}&#96;);
console.log(&#96;Ngưỡng của team: cảnh báo khi còn &lt;= &#36;{WARN} ngày; coi là "sống quá lâu" khi còn &gt; &#36;{LONG} ngày&#92;n&#96;);
let bad = 0;
for (const app of data.apps) {
  const notes = [];
  for (const s of app.passwordCredentials) {
    const d = days(s.endDateTime);
    if (d &lt; 0) { notes.push(&#96;SECRET "&#36;{s.displayName}" ĐÃ HẾT HẠN &#36;{-d} ngày trước -&gt; đăng nhập báo AADSTS7000222&#96;); bad++; }
    else if (d &lt;= WARN) { notes.push(&#96;SECRET "&#36;{s.displayName}" còn &#36;{d} ngày -&gt; xoay NGAY&#96;); bad++; }
    else if (d &gt; LONG) { notes.push(&#96;SECRET "&#36;{s.displayName}" còn &#36;{d} ngày -&gt; sống quá lâu, nên thay bằng chứng chỉ/federated&#96;); bad++; }
    else notes.push(&#96;secret "&#36;{s.displayName}" còn &#36;{d} ngày (ổn)&#96;);
  }
  for (const k of app.keyCredentials) notes.push(&#96;chứng chỉ "&#36;{k.displayName}" còn &#36;{days(k.endDateTime)} ngày (khoá riêng không rời máy chủ ứng dụng)&#96;);
  for (const f of app.federatedCredentials) notes.push(&#96;federated "&#36;{f.name}" (subject &#36;{f.subject}) -&gt; không có bí mật để hết hạn hay bị lộ&#96;);
  console.log(&#96;&#36;{app.displayName}&#96;);
  for (const n of notes) console.log(&#96;   - &#36;{n}&#96;);
}
console.log(&#96;&#92;nTổng cộng &#36;{bad} credential cần xử lý.&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải az/Graph thật) — đọc credentials.json (dạng đơn giản hoá của thuộc tính passwordCredentials/keyCredentials/federated credentials của application). Ngày kiểm cố định: 2026-12-09
Ngưỡng của team: cảnh báo khi còn &lt;= 30 ngày; coi là "sống quá lâu" khi còn &gt; 365 ngày

labflow-pipeline
   - SECRET "ci-secret" còn 11 ngày -&gt; xoay NGAY
labflow-report
   - SECRET "old-secret" ĐÃ HẾT HẠN 69 ngày trước -&gt; đăng nhập báo AADSTS7000222
labflow-api
   - chứng chỉ "cert-2026" còn 266 ngày (khoá riêng không rời máy chủ ứng dụng)
labflow-deploy
   - federated "github-main" (subject repo:ct/labflow:ref:refs/heads/main) -&gt; không có bí mật để hết hạn hay bị lộ
labflow-legacy-sync
   - SECRET "forever" còn 1818 ngày -&gt; sống quá lâu, nên thay bằng chứng chỉ/federated

Tổng cộng 3 credential cần xử lý.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — setting a secret to "never expire" to avoid expiry.</strong> A far-off expiry removes the surprise, but a leaked secret stays valuable for a very long time, and the <code>labflow-legacy-sync</code> line above is the kind you will find in an old tenant. How to avoid it: prefer federated credentials/certificates; if you must use a secret, keep it short, give it an owner, a rotation schedule and an alert before expiry.</p></div>

<h3>Two worlds of permissions: Entra roles and Azure RBAC</h3>
<p>"Permissions" in Azure live in two <em>independent</em> systems, and nearly everyone mixes them up the first time:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Entra role</span><span class="lz-v">Manages the directory itself: create users, reset passwords, manage app registrations. Examples: Global Administrator, User Administrator.</span></div>
  <div class="lz-layer"><span class="lz-k">Azure RBAC role</span><span class="lz-v">Manages Azure resources: create a VM, read a Key Vault. Examples: Owner, Contributor, Reader (lesson 2.2).</span></div>
  <div class="lz-layer"><span class="lz-k">API permission of an app (Microsoft Graph…)</span><span class="lz-v">What an application requests to read directory/Microsoft 365 data; an admin must consent. Neither of the two above.</span></div>
</div>
<p>The documentation says Azure has "its own role-based access control system for Azure resources", separate from Entra roles. Consequence: a Global Administrator does <em>not</em> automatically have access to subscriptions (which is also why the comparison table at the top says "not 1-to-1" with AWS root); they can "elevate access" to receive User Access Administrator at the root scope <code>/</code>, and the documentation says to remove that access as soon as the work is done (the <a href="https://learn.microsoft.com/en-us/azure/role-based-access-control/elevate-access-global-admin">elevate-access page</a>). Conversely, a subscription Owner cannot reset a tenant user's password. So do not ask for "Owner" when the problem is an Entra permission, and vice versa.</p>
<p>In a token, the signal for Graph permissions is <code>scp</code> (permissions delegated by a user) or <code>roles</code> (the application's own "application permissions" that an admin has consented to, for example <code>User.Read.All</code>). <code>roles</code> in a token is <strong>not</strong> an Azure RBAC role such as Owner or Reader; the RBAC part is not in the token — Azure looks it up when the request arrives.</p>

<h3>MFA and Conditional Access, at concept level</h3>
<p><strong>MFA</strong> (multi-factor authentication) demands two different kinds of proof: something you <em>know</em> (a password), something you <em>have</em> (a phone, a security key) or something you <em>are</em> (a fingerprint). You learned TOTP and passkeys in the Authentication course. In Entra, Microsoft's list of phishing-resistant methods includes Windows Hello for Business, passkeys (FIDO2), FIDO2 security keys and certificate-based sign-in; SMS codes and one-time codes are described as still prone to remote phishing (the <a href="https://learn.microsoft.com/en-us/entra/identity/authentication/concept-authentication-methods">authentication methods page</a>).</p>
<p>There are two ways to switch on MFA for a whole organization, and they <em>replace each other</em>:</p>
<ul>
<li><strong>Security defaults</strong> — a ready-made safety bundle, free per the documentation: it requires all users to register for MFA, requires administrators to use MFA, blocks legacy authentication protocols, and protects access to the Azure portal.</li>
<li><strong>Conditional Access</strong> — you write finer "if… then…" rules yourself; it needs Microsoft Entra ID P1 licenses. The documentation says that to use Conditional Access in place of security defaults you must disable security defaults.</li>
</ul>
<p>A Conditional Access policy has <em>signals</em> (who, which application, location, client type, risk level) and a <em>decision</em> (block, or allow with a requirement such as MFA). Three rules to remember: it runs only <em>after</em> first-factor authentication completes; if several policies apply, <em>all</em> must be satisfied; Block is the most restrictive decision. <em>Report-only</em> mode records but does not block — use it to try a rule before turning it on (the <a href="https://learn.microsoft.com/en-us/entra/identity/conditional-access/overview">overview page</a>).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">First-factor authentication</span><span class="lz-d">A password or equivalent. Until it passes, Conditional Access is not reached.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Collect signals</span><span class="lz-d">Who, which application, which client type, from where.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Filter applicable policies</span><span class="lz-d">All assigned conditions must match (logical AND); excluded people are skipped.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Decide</span><span class="lz-d">Any Block stops it; otherwise every requirement (MFA…) must be met.</span></div>
</div>
<h3>Step-by-step run 4 — five sign-ins through three policies</h3>
<p>The program reads <code>ca-policies.json</code> (policy names are written without diacritics to keep them short) and judges five situations. It is a simulation that keeps only the three rules above plus the rule "a policy aimed at users does not apply to a service principal".</p>
<pre><code class="language-json">{
  "policies": [
    { "name": "CA01 Bat MFA cho quan tri vien", "state": "enabled", "users": { "include": ["role:admin"], "exclude": ["breakglass"] }, "clientApps": ["browser", "modern", "legacy"], "grant": "mfa" },
    { "name": "CA02 Chan xac thuc cu (legacy)", "state": "enabled", "users": { "include": ["all"], "exclude": ["breakglass"] }, "clientApps": ["legacy"], "grant": "block" },
    { "name": "CA03 MFA cho moi nguoi (chay thu)", "state": "report-only", "users": { "include": ["all"], "exclude": ["breakglass"] }, "clientApps": ["browser", "modern"], "grant": "mfa" }
  ]
}</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const { policies } = JSON.parse(readFileSync(new URL('./ca-policies.json', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Entra thật) — quy tắc theo learn.microsoft.com/entra/identity/conditional-access/overview và concept-conditional-access-policies:');
console.log('  * chỉ chạy SAU khi bước xác thực thứ nhất (mật khẩu...) xong; * mọi chính sách áp dụng đều phải thoả; * Block là quyết định chặt nhất;');
console.log('  * report-only chỉ ghi nhận, không chặn; * chính sách nhắm vào người dùng KHÔNG áp cho service principal.&#92;n');
const matches = (list, who) =&gt; list.some((x) =&gt; x === 'all' || who.tags.includes(x));
function decide(s) {
  const lines = [];
  let blocked = false, needMfa = false;
  for (const p of policies) {
    if (s.kind === 'service-principal') continue;
    if (p.state === 'disabled') continue;
    const applies = matches(p.users.include, s) &amp;&amp; !matches(p.users.exclude, s) &amp;&amp; p.clientApps.includes(s.clientApp);
    if (!applies) continue;
    if (p.state === 'report-only') { lines.push(&#96;    (report-only) &#36;{p.name}: sẽ &#36;{p.grant === 'block' ? 'CHẶN' : 'đòi MFA'} nhưng chỉ ghi nhận&#96;); continue; }
    lines.push(&#96;    áp dụng &#36;{p.name}: &#36;{p.grant === 'block' ? 'CHẶN' : 'đòi MFA'}&#96;);
    if (p.grant === 'block') blocked = true; else needMfa = true;
  }
  let result = 'CHO PHÉP';
  if (blocked) result = 'CHẶN';
  else if (needMfa &amp;&amp; !s.mfaDone) result = 'CHO PHÉP SAU KHI làm MFA (đang chưa làm -&gt; hiện màn hình MFA)';
  return { lines, result };
}
const scenarios = [
  { title: '1. Quản trị viên đăng nhập portal, chưa làm MFA', kind: 'user', tags: ['role:admin'], clientApp: 'browser', mfaDone: false },
  { title: '2. Nhân viên thường dùng giao thức cũ (IMAP/POP)', kind: 'user', tags: [], clientApp: 'legacy', mfaDone: false },
  { title: '3. Tài khoản khẩn cấp (break-glass) đăng nhập', kind: 'user', tags: ['breakglass', 'role:admin'], clientApp: 'browser', mfaDone: false },
  { title: '4. Nhân viên thường vào portal bằng trình duyệt', kind: 'user', tags: [], clientApp: 'browser', mfaDone: false },
  { title: '5. Pipeline (service principal) gọi API Azure', kind: 'service-principal', tags: [], clientApp: 'modern', mfaDone: false },
];
for (const s of scenarios) {
  const d = decide(s);
  console.log(s.title);
  for (const l of d.lines) console.log(l);
  if (!d.lines.length) console.log('    (không chính sách nào áp dụng)');
  console.log(&#96;    =&gt; &#36;{d.result}&#92;n&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Entra thật) — quy tắc theo learn.microsoft.com/entra/identity/conditional-access/overview và concept-conditional-access-policies:
  * chỉ chạy SAU khi bước xác thực thứ nhất (mật khẩu...) xong; * mọi chính sách áp dụng đều phải thoả; * Block là quyết định chặt nhất;
  * report-only chỉ ghi nhận, không chặn; * chính sách nhắm vào người dùng KHÔNG áp cho service principal.

1. Quản trị viên đăng nhập portal, chưa làm MFA
    áp dụng CA01 Bat MFA cho quan tri vien: đòi MFA
    (report-only) CA03 MFA cho moi nguoi (chay thu): sẽ đòi MFA nhưng chỉ ghi nhận
    =&gt; CHO PHÉP SAU KHI làm MFA (đang chưa làm -&gt; hiện màn hình MFA)

2. Nhân viên thường dùng giao thức cũ (IMAP/POP)
    áp dụng CA02 Chan xac thuc cu (legacy): CHẶN
    =&gt; CHẶN

3. Tài khoản khẩn cấp (break-glass) đăng nhập
    (không chính sách nào áp dụng)
    =&gt; CHO PHÉP

4. Nhân viên thường vào portal bằng trình duyệt
    (report-only) CA03 MFA cho moi nguoi (chay thu): sẽ đòi MFA nhưng chỉ ghi nhận
    =&gt; CHO PHÉP

5. Pipeline (service principal) gọi API Azure
    (không chính sách nào áp dụng)
    =&gt; CHO PHÉP
</div>
<p>Two points. The emergency (<em>break-glass</em>) account is excluded from the usual blocking/MFA policies so there is still a way in when a policy or the MFA provider breaks (case 3 of the simulation shows only the "excluded" part: no policy applies; the separate strong method and the monitoring are yours to configure and are not simulated); Microsoft advises creating two or more, cloud-only (domain <code>*.onmicrosoft.com</code>), using a phishing-resistant method such as a passkey, excluded from blocking policies, and validating them at least every 90 days (the <a href="https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access">emergency access page</a>) — and therefore monitored closely. <strong>The simulation looks only at your own policies</strong>: since October 2024 Microsoft requires MFA for every user who signs in to the Azure portal, break-glass accounts included, and a Conditional Access exclusion does not exempt them (the <a href="https://learn.microsoft.com/en-us/entra/identity/authentication/concept-mandatory-multifactor-authentication" target="_blank" rel="noopener">mandatory MFA</a> page); so on the real portal, cases 3 and 4 are still asked for MFA. And case 5: a service principal is <em>not</em> blocked by a user-scoped policy; the documentation says "Calls made by service principals aren't blocked by Conditional Access policies scoped to users". To set rules for application identities you need the separate workload-identity feature (it needs Workload Identities Premium licenses, and managed identities are not covered). In other words: <strong>MFA protects people, not the application's secret</strong> — secrets must be protected the ways above.</p>

<h3>Lab on your own account (20 minutes, no cost expected, with a cleanup)</h3>
<p><strong>Precondition:</strong> work in <em>your own personal tenant</em>, where you are an admin. <code>az ad group create</code> and <code>az ad app create</code> need permissions: a tenant can restrict app registration (you need a role such as Application Developer, or users allowed to register apps), and the default tenant of a free account can sometimes be restricted too. You need an Azure account and <code>az login</code> done per <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (budget and alerts already set). Entra objects are billed by Microsoft according to the tenant's plan — prices and limits change over time, see the official pricing page, not copied here. The script below creates one group, one app registration, one service principal, prints the three different GUIDs and adds the service principal to the group.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 2.1 — đối tượng Entra thật trên tenant của bạn. Chạy: ./lab.sh &lt;hậu-tố-ngắn&gt;
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab.sh &lt;hậu-tố-ngắn, ví dụ cuong01&gt;}"

az account show --query "{tenantId:tenantId, subscription:name}" -o table

az ad group create --display-name "labflow-readers-$suffix" &#92;
  --mail-nickname "labflow-readers-$suffix" --query id -o tsv

app_id=$(az ad app create --display-name "labflow-demo-$suffix" --query appId -o tsv)
sp_id=$(az ad sp create --id "$app_id" --query id -o tsv)

az ad app show --id "$app_id" --query "{appId:appId, appObjectId:id}" -o json
az ad sp show --id "$app_id" --query "{appId:appId, spObjectId:id}" -o json

az ad group member add --group "labflow-readers-$suffix" --member-id "$sp_id"
az ad group member list --group "labflow-readers-$suffix" --query "[].displayName" -o tsv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the first line is a table with your tenantId and subscription name; the group-creation command prints one GUID; two JSON blocks, one with <code>appId</code> + <code>appObjectId</code>, one with <code>appId</code> + <code>spObjectId</code>, where the <code>appId</code> is the same and the two objectIds <em>differ</em>; finally the group's member list prints the service principal's display name (<code>labflow-demo-…</code>). <strong>Done when:</strong> you can point out which GUID is for signing in and which is for assigning permissions. If you use a customer tenant and meet a permission-denied message, stop — it is the tenant's policy, not your mistake.</p></div>
<p>Cleanup: Entra objects are <strong>not inside a resource group</strong>, so <code>az group delete</code> does not remove them. Run the separate cleanup script. Note: a deleted app registration does not vanish at once; it sits in the tenant's <em>deleted items</em> for a while (see Microsoft's official page for the exact length; this lesson does not state a number of days). <code>az ad app list</code> no longer lists it, so an empty list is enough to pass this lab; to look, check Deleted applications in the portal.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 2.1 — đối tượng Entra KHÔNG nằm trong resource group nên &#96;az group delete&#96; không xoá chúng.
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-don.sh &lt;hậu-tố-đã-dùng&gt;}"
app_id=$(az ad app list --display-name "labflow-demo-$suffix" --query "[0].appId" -o tsv)
if [ -n "$app_id" ]; then
  az ad sp delete --id "$app_id" || true
  az ad app delete --id "$app_id"
fi
az ad group delete --group "labflow-readers-$suffix"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the delete commands print no error; running <code>az ad app list --display-name labflow-demo-&lt;suffix&gt;</code> again returns an empty array and <code>az ad group list --display-name labflow-readers-&lt;suffix&gt;</code> is empty too. <strong>Done when:</strong> both lists are empty.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking deleting the resource group leaves everything clean.</strong> Users, groups, app registrations and service principals belong to the <em>tenant</em>, not to a resource group; throwing away the box does not cancel the employee badge. After every lab, check both places.</p></div>

<h3>What if… and the attacker's corner</h3>
<ul>
<li><strong>What if an app's secret leaks into a repo?</strong> Anyone holding <code>client_id</code> + <code>client_secret</code> + tenant ID needs only one request like run 2 to get a token carrying the service principal's permissions, from any machine, without MFA (see above: MFA does not protect application identities). Defence: secret scanning in CI (the DevSecOps course will study this in depth in <a href="/courses/devsecops">DevSecOps</a>, in preparation), limit the service principal's permissions (lesson 2.2), use federated credentials/managed identity. If it already leaked: create a new credential, delete the old one, then read the Activity log and sign-in logs (lesson 1.3).</li>
<li><strong>What if a user clicks "Accept" for a strange application?</strong> A malicious application can ask for permission to read mail or files, and the user consents thinking it is company business. Defence: restrict users' ability to consent per tenant policy and have an administrator approval process.</li>
<li><strong>What if an attacker has your password?</strong> MFA is the next layer; phishing-resistant methods (passkeys, FIDO2 keys) are harder to trick than SMS codes. Two incidents with Microsoft sources — one involving a token-signing key (Storm-0558, 2023), one involving a test account without MFA (Midnight Blizzard, 2024) — will be read strictly from the MSRC pages in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">lesson 2.4</a>; here just remember: identity is a top attack surface.</li>
<li><strong>What if you lock yourself out of the tenant with your own Conditional Access policy?</strong> That is why break-glass accounts are excluded, and why report-only mode exists to try first.</li>
</ul>

<h3>cuongthai.com: does one VPS + scripts need Entra ID?</h3>
<p>Today cuongthai.com's identity has no "directory": you enter the VPS with an SSH key, and secrets (connection strings, R2 keys…) sit in <code>/opt/…/.env</code> on the server — that is your "client secret": a string, and whoever can copy it becomes the application. For one operator that is reasonable and fast. On <strong>10/10/2026</strong>, running tests on a personal machine with real R2 keys left test junk on the production bucket: exactly the error of "one identity for every environment". In Azure the fix is <em>one service principal (or managed identity) per environment</em>, each with permissions only on that environment's resource group.</p>
<p>When is Entra ID worth it? When a second person needs different access from yours; when you need to revoke one person's access in <em>one place</em> instead of editing every machine; when a customer asks for evidence of who did what (sign-in log, Activity log). One VPS with two SSH keys does not need it yet.</p>

<h3>How it works at a company</h3>
<ul>
<li>You usually receive a guest invitation or an account in the customer's tenant, are forced to register MFA at first sign-in, and get Reader or Contributor on <em>one</em> resource group. You do not create app registrations freely: if you need one, send a request to the platform team / tenant administrators.</li>
<li>Permissions are assigned to a <strong>group</strong>, not to individuals; joining or leaving the project means joining or leaving the group.</li>
<li>Every application/pipeline has its own service principal, named by convention (lesson 1.2), with a clearly recorded <em>owner</em> and a tag/note of its purpose; no sharing one service principal across every job.</li>
<li>Prefer managed identity and federated credentials; secrets only when forced, with a rotation schedule and an alert before expiry.</li>
<li>Conditional Access: MFA for administrators and everyone, block legacy authentication, break-glass accounts excluded and monitored. New policies usually run report-only first.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1 (intern). How does Entra ID differ from on-premises Active Directory?</strong> Sample: AD DS runs on domain controllers inside the company network and applications use LDAP/NTLM/Kerberos; Entra ID is a cloud identity service and applications use OAuth2/OIDC/SAML. Follow-up: "What was it called before?" — Azure AD, rename announced 07/2023. Common mistake: calling Entra "AD moved to the cloud".</p>
<p><strong>2 (fresher). How do app registration, service principal and enterprise application differ?</strong> Sample: an app registration is the application object in the home tenant (the original, with the client ID); a service principal is the in-use copy in each tenant and is the subject that receives permissions; "Enterprise applications" in the portal is where you view service principals. Follow-up: "To assign a role to an application, which GUID do you paste?" — the objectId of the service principal. Mistake: pasting the client ID.</p>
<p><strong>3 (1–2 years). A pipeline suddenly reports AADSTS7000222. What do you do and how do you prevent it?</strong> Sample: the client secret has expired; create a new credential, update where it is stored (pipeline secret/Key Vault), delete the old one, then consider moving to a federated credential to have no secret. Prevention: inventory credential expiry, alert before expiry, a clear owner. Follow-up: "Why not set a 10-year expiry?" — a leaked secret stays valuable far too long. Mistake: only extending it without knowing who uses it.</p>
<p><strong>4 (3+ years). Design MFA and Conditional Access for a new tenant; how does an Entra role differ from Azure RBAC?</strong> Sample: start with security defaults or a baseline policy requiring MFA for everyone, block legacy authentication, MFA for admins, at least two break-glass accounts excluded and monitored; test with report-only; workload identities need a separate mechanism because user-scoped policies do not apply to service principals. An Entra role manages the directory, Azure RBAC manages resources; a Global Administrator has no subscription access by default and must elevate and then remove it. Follow-up: "Why exclude break-glass accounts from the usual blocking/MFA policies?" — the account uses its own strong method (FIDO2/passkey), is monitored, and is used when a policy or the MFA provider is broken. Mistake: excluding the whole admin group from a policy "for convenience".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>No sign-in needed: run <code>az ad app create --help</code> and <code>az ad app credential reset --help</code> on your machine, and find the allowed values of <code>--sign-in-audience</code> and the sentence about the private key under <code>--cert</code>.</li>
<li>Create a working folder, copy the lesson's <code>directory.json</code> and run <code>03-app-vs-sp.mjs</code> again. Add a third service principal for the same <code>appId</code> in a third tenant (add a new entry to <code>tenants</code>, choosing your own tenantId and objectId; each tenant has only one service principal per <code>appId</code>) and run again: the line that counts the service principals of that one <code>appId</code> must change.</li>
<li>Copy <code>credentials.json</code>, change <code>ngayKiem</code> to <code>2026-12-25</code> and predict on paper first: which category will <code>ci-secret</code> fall into? Run <code>05-secret-audit.mjs</code> to check.</li>
<li>(Optional, needs an account) do the Lab above, then clean up with <code>lab-don.sh</code>.</li>
</ol><p><strong>Done when:</strong> in step 1 you read <code>AzureADMultipleOrgs</code> in the allowed values and the line "Do not include the private key" (per Azure CLI 2.93.0 on the authoring machine); in step 2 the counting line changes from <code>2</code> to <code>3</code> service principals; in step 3 the <code>ci-secret</code> line reports that it expired 5 days earlier (20 Dec against 25 Dec).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Tenant</span><span class="v">An organization's own directory holding users, groups, applications; has a tenant ID (GUID).</span></div>
<div class="kv"><span class="k">User principal name — UPN</span><span class="v">A user's email-shaped sign-in name; guests carry <code>#EXT#</code>.</span></div>
<div class="kv"><span class="k">Guest user — B2B</span><span class="v">A person from another organization invited into the tenant, restricted from viewing the directory by default.</span></div>
<div class="kv"><span class="k">App registration</span><span class="v">The application object in the home tenant; holds the client ID and credentials.</span></div>
<div class="kv"><span class="k">Service principal</span><span class="v">The in-use copy of an application in one tenant; the subject that receives RBAC permissions.</span></div>
<div class="kv"><span class="k">Client credentials flow</span><span class="v">The application sends client ID + credential and gets a token with no user involved.</span></div>
<div class="kv"><span class="k">Conditional Access</span><span class="v">"If signals… then block or require MFA" rules; needs Entra ID P1.</span></div>
<div class="kv"><span class="k">Break-glass account</span><span class="v">A cloud-only account excluded from blocking policies, used when things break.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Entra ID is a cloud identity service (formerly Azure AD), not on-premises AD moved to the cloud; applications connect with OAuth2/OIDC/SAML.</li>
<li>Each subscription trusts exactly one tenant; signing in is two steps: Entra confirms "who you are", RBAC checks "what you may do".</li>
<li>An app registration is the original in the home tenant; a service principal is the in-use copy per tenant and the subject that receives permissions; client ID, app objectId and service principal objectId are three different GUIDs.</li>
<li>Credentials rank from weak to strong: secret → certificate → federated credential/managed identity; an expiring secret is an incident on a timer (AADSTS7000222).</li>
<li>Entra roles (directory) and Azure RBAC (resources) are separate systems; Entra objects do not live in a resource group.</li>
<li>MFA and Conditional Access protect <em>people</em> (needs P1, or the free security defaults); application identities need other mechanisms. For cuongthai.com, one VPS + SSH keys + <code>.env</code> does not need it yet, but "one identity per environment" is worth adopting early.</li>
</ul>

<p>📌 Read further at the official sources:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/whatis" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">What is Microsoft Entra ID</span><span class="lc-sub">The official introduction: tenants, users, groups, applications.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Application and service principal objects</span><span class="lc-sub">The official explanation of the app registration ↔ service principal relationship.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/security-identity" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Compare AWS and Azure identity management</span><span class="lc-sub">Microsoft's official comparison table.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/conditional-access/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Conditional Access overview</span><span class="lc-sub">Signals, decisions, licensing and report-only mode.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-client-creds-grant-flow" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Client credentials flow</span><span class="lc-sub">Required parameters, the /.default scope and the advice to use certificates.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Danh tính</span>
<h2>Ai cũng là một "danh tính" trong Entra ID: người có thẻ nhân viên, ứng dụng có thẻ nhà thầu, và quyền không đi cùng thẻ</h2>
<p class="lead">Bài này trả lời: khi bạn được thêm vào tenant của khách hàng, hoặc khi một pipeline cần gọi Azure, thì "ai" đang đứng sau yêu cầu đó và Azure biết điều ấy bằng cách nào? Học xong bạn phân biệt được tenant, user, group, app registration, service principal và managed identity; đọc được một token; biết vì sao secret của ứng dụng là quả bom hẹn giờ; và nói được MFA với Conditional Access (truy cập có điều kiện) làm gì — tất cả đối chiếu với IAM của AWS mà bạn đã học.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-2-1-entra/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-2-1-entra/</code> rồi gõ.</p></div>

<h3>Một tin nhắn trong tuần OJT (tình huống giả định)</h3>
<p>Bạn là intern ở một dự án outsourcing. Sáng thứ Hai có email "You've been invited to collaborate" từ tenant của khách hàng. Bạn bấm vào, bị bắt đăng ký MFA (xác thực nhiều yếu tố), rồi vào portal và chỉ thấy một resource group duy nhất. Chiều thứ Tư, anh lead nhắn: "Pipeline báo <code>AADSTS7000222</code>, em xem hộ anh." Bạn mở log và thấy một dòng lỗi dài. Tất cả những chuyện này — lời mời, MFA, ít quyền, lỗi của pipeline — đều là <strong>Microsoft Entra ID</strong>, "phòng nhân sự" của Azure. Hiểu nó trước khi đụng tới RBAC (bài 2.2) và managed identity (bài 2.3) sẽ giúp hai bài kia dễ hơn nhiều.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-1-khai-niem">AWS 1.1 — User, group, role và policy</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">AWS 1.5 — Role và thông tin xác thực tạm (STS)</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">AWS 1.6 — Role cho máy: OIDC</a>: bên AWS, user có mật khẩu hoặc khoá truy cập, group gom user, role là "mũ" mang quyền tạm thời, và máy (GitHub Actions) đổi token OIDC lấy role. Bài này không dạy lại các ý đó; nó chỉ chỉ ra nơi Azure <em>cắt khác</em>: danh tính nằm ở một dịch vụ riêng (Entra ID) còn quyền trên tài nguyên nằm ở dịch vụ khác (RBAC).</p></div>
<p>Cũng đã học ở <a href="/courses/authentication/learn?lessonSlug=auth-8-1-oauth-la-gi">Authentication 8.1 — OAuth</a>: OAuth và OIDC là cách một ứng dụng nhận token thay vì giữ mật khẩu người dùng; TOTP (mã 6 số đổi theo thời gian) và passkey ở <a href="/courses/authentication/learn?lessonSlug=auth-7-2-totp">7.2</a> và <a href="/courses/authentication/learn?lessonSlug=auth-7-4-passkey">7.4</a>. Phần tenant/subscription đã có ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">bài 1.2</a>. Bài bản đồ danh tính đa cloud (AWS–Azure–Google) sẽ học kỹ ở khoá <a href="/courses/cloud-architecture">Cloud Architecture</a> (đang soạn).</p>

<h3>Bảng đối chiếu AWS ↔ Azure cho danh tính</h3>
<p>Trang đối chiếu chính thức của Microsoft ghép cả IAM lẫn IAM Identity Center của AWS với <strong>Microsoft Entra ID</strong> (xem <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/security-identity">trang security-identity</a>, đọc ngày 09/12/2026). Nhưng ghép theo <em>việc</em> thì chi tiết hơn:</p>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS</th><th>Azure</th><th>Cần nhớ</th></tr></thead>
<tbody>
<tr><td>Người đăng nhập</td><td>IAM user (hoặc người dùng IAM Identity Center)</td><td>Entra user</td><td>User Entra thuộc về một <em>tenant</em> và dùng cho cả portal Azure lẫn Microsoft 365; bên AWS user IAM chỉ sống trong một account.</td></tr>
<tr><td>Gom người</td><td>IAM group</td><td>Entra group</td><td>Gán quyền cho group, không gán cho từng người — nguyên tắc y hệt.</td></tr>
<tr><td>Mũ quyền tạm cho máy</td><td>IAM role + STS</td><td>Service principal / managed identity</td><td>Entra không có "role mang theo quyền" như IAM; role Azure chỉ là danh sách quyền, được <em>gán</em> cho một danh tính (bài 2.2).</td></tr>
<tr><td>Chìa khoá dài hạn của máy</td><td>Access key</td><td>Client secret hoặc chứng chỉ của app registration</td><td>Cùng rủi ro: lộ là mất.</td></tr>
<tr><td>Tin một nhà phát hành token ngoài</td><td>OIDC provider + role trust policy</td><td>Federated credential</td><td>Học ở bài 9.4 cho pipeline.</td></tr>
<tr><td>Gán quyền lên tài nguyên</td><td>Policy IAM gắn vào user/role</td><td>Azure RBAC (role assignment)</td><td>Ở bài 2.2; <em>không nằm</em> trong Entra.</td></tr>
<tr><td>Quản trị chính thư mục người dùng</td><td>IAM admin (ví dụ policy AdministratorAccess) quản lý IAM; còn root user là chủ tài khoản, nằm ngoài IAM</td><td>Entra role (ví dụ Global Administrator)</td><td>Không ánh xạ 1-1: Global Administrator chỉ là một role trong tenant, không phải "chủ" như root, và không có quyền trên subscription cho đến khi elevate (xem "hai thế giới quyền").</td></tr>
</tbody>
</table>

<h3>Entra ID không phải Active Directory tại chỗ</h3>
<p>Tên cũ của nó là <strong>Azure Active Directory (Azure AD)</strong>; Microsoft công bố đổi tên thành Microsoft Entra ID ngày 11/07/2023 và bắt đầu đổi trên giao diện từ 15/08/2023 (<a href="https://learn.microsoft.com/en-us/entra/fundamentals/new-name">trang new-name</a>). Vì vậy bạn sẽ thấy cả hai tên trong tài liệu cũ, blog, và cả lời của anh lead.</p>
<p>Cái tên có chữ "Active Directory" khiến nhiều người tưởng đó là AD cài trên máy chủ công ty, đưa lên mây. <strong>Không phải.</strong> Active Directory Domain Services (AD DS) là hệ thống của <em>mạng nội bộ</em>: máy chủ domain controller, máy Windows "gia nhập domain", ứng dụng nội bộ dùng LDAP, NTLM hoặc Kerberos, và Group Policy. Entra ID là dịch vụ danh tính <em>trên mạng internet</em>, ứng dụng nối vào bằng OAuth2, SAML hoặc WS-* (và OpenID Connect) — nghĩa là các giao thức web bạn đã quen ở khoá Authentication. Trang <a href="https://learn.microsoft.com/en-us/entra/fundamentals/compare">so sánh chính thức</a> ghi đúng ý này: AD DS cho ứng dụng dùng LDAP, Windows-Integrated Authentication (NTLM và Kerberos); Entra cho ứng dụng SaaS dùng OAuth2, SAML, WS-*.</p>
<p>Liên tưởng: AD tại chỗ là <em>phòng bảo vệ của một toà nhà</em>, cấp thẻ từ cho người đã đứng trong toà nhà. Entra ID là <em>phòng nhân sự trực tuyến</em>: cấp "thẻ nhân viên" dùng được ở mọi toà nhà (ứng dụng) đồng ý tin phòng nhân sự này, dù bạn ngồi ở đâu. Công ty có cả hai thì nối chúng bằng công cụ đồng bộ (Microsoft Entra Connect) hoặc dựng một miền AD do Microsoft quản lý (Microsoft Entra Domain Services — tài liệu ghi đó là một miền độc lập, không phải phần mở rộng của miền tại chỗ). Phần này ở mức biết tên; dự án Azure của bạn thường chỉ đụng Entra ID.</p>
<table>
<thead><tr><th></th><th>AD DS (tại chỗ)</th><th>Microsoft Entra ID</th></tr></thead>
<tbody>
<tr><td>Chạy ở đâu</td><td>Domain controller trên máy chủ công ty</td><td>Dịch vụ đám mây của Microsoft</td></tr>
<tr><td>Giao thức ứng dụng</td><td>LDAP, NTLM, Kerberos</td><td>OAuth2, OIDC, SAML, WS-*</td></tr>
<tr><td>Quản lý máy Windows</td><td>Group Policy, gia nhập domain</td><td>Không phải việc chính của nó (có dịch vụ khác)</td></tr>
<tr><td>Đơn vị cô lập</td><td>Domain / forest</td><td>Tenant</td></tr>
</tbody>
</table>

<h3>Tenant, và vì sao subscription "tin" nó</h3>
<p>Một <strong>tenant</strong> là một "toà nhà" Entra ID của một tổ chức: chứa user, group, ứng dụng của tổ chức đó, mang một <em>tenant ID</em> (một GUID — chuỗi định danh dạng <code>xxxxxxxx-xxxx-…</code>) và thường một tên miền dạng <code>ten.onmicrosoft.com</code>. Bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">1.2</a> đã vẽ cây tenant → subscription; điều mới ở đây là mối quan hệ <em>tin cậy</em>: tài liệu của Microsoft ghi "Subscriptions can only trust a single directory while one Microsoft Entra tenant might be trusted by multiple subscriptions" (<a href="https://learn.microsoft.com/en-us/entra/fundamentals/how-subscriptions-associated-directory">trang how-subscriptions-associated-directory</a>). Tức mỗi subscription chỉ hỏi <em>đúng một</em> tenant "người này là ai" — còn một tenant có thể được nhiều subscription tin.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tenant (Entra ID)</span><span class="lz-v">Phòng nhân sự: user, group, app registration, service principal. Tenant ID là GUID.</span></div>
  <div class="lz-layer"><span class="lz-k">Subscription A, B, C…</span><span class="lz-v">Mỗi cái tin đúng MỘT tenant; hoá đơn tách riêng (bài 1.2, 1.4).</span></div>
  <div class="lz-layer"><span class="lz-k">Resource group</span><span class="lz-v">Thùng đồ của một dự án (bài 1.2).</span></div>
  <div class="lz-layer"><span class="lz-k">Tài nguyên</span><span class="lz-v">App Service, Key Vault, VM… — do RBAC (bài 2.2) quyết ai được chạm.</span></div>
</div>
<p>Hệ quả thực tế: khi bạn nói "tôi đăng nhập Azure", thật ra có <strong>hai bước</strong>: Entra ID xác nhận <em>bạn là ai</em> (xác thực), rồi Azure RBAC xét <em>bạn được làm gì</em> với từng tài nguyên (phân quyền). Hai việc này ở hai hệ khác nhau; nhầm chúng là nguồn của gần như mọi câu hỏi "tôi đăng nhập được mà sao không thấy gì".</p>

<h3>Các loại danh tính: người, nhóm, ứng dụng, máy</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">User (người dùng) — thẻ nhân viên</div><div class="lz-nsub">Thành viên (member) của tenant, hoặc khách (guest) được mời từ tổ chức khác. Tên đăng nhập là UPN (user principal name) dạng email.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Group (nhóm) — danh sách chung</div><div class="lz-nsub">Security group để gán quyền; Microsoft 365 group để cộng tác (chỉ chứa user). Thành viên gán tay (assigned) hoặc tự động theo luật (dynamic).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">App registration — hồ sơ đăng ký nhà thầu</div><div class="lz-nsub">Bản "gốc" của một ứng dụng, nằm ở tenant nhà (home tenant). Có Application (client) ID.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Service principal — thẻ ra vào của nhà thầu</div><div class="lz-nsub">Bản "đang dùng" của ứng dụng trong MỘT tenant cụ thể; chính cái này được gán quyền.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Managed identity — thẻ gắn liền với máy</div><div class="lz-nsub">Một loại service principal do Azure tự quản; không có mật khẩu để giữ (bài 2.3).</div></div></div>
</div>

<h3>User, khách mời, và chuyện của intern</h3>
<p>Một user trong tenant có UPN như <code>cuong@khachhang-demo.onmicrosoft.com</code> (tên giả để minh hoạ). Nhưng nhân viên outsourcing thường <em>không</em> được tạo tài khoản mới trong tenant khách: họ được <strong>mời làm khách (guest, B2B)</strong> bằng chính email công ty của mình. Khi đó UPN trong tenant khách có dạng email của bạn với dấu <code>@</code> đổi thành <code>_</code>, rồi <code>#EXT#</code>, rồi tên tenant khách — ví dụ của chính Microsoft: <code>john_contoso.com#EXT#@fabrikam.onmicrosoft.com</code> (<a href="https://learn.microsoft.com/en-us/entra/external-id/user-properties">trang user-properties</a>). Thấy <code>#EXT#</code> trong tên là biết đó là khách.</p>
<p>Khách mặc định bị hạn chế: không liệt kê được toàn bộ user, group và đối tượng khác trong thư mục (<a href="https://learn.microsoft.com/en-us/entra/fundamentals/users-default-permissions">trang users-default-permissions</a>). Còn thành viên (member) thì mặc định <em>đăng ký được ứng dụng</em> — nhưng tổ chức có thể tắt tuỳ chọn này, và tenant khách hàng lớn thường tắt. Nên nếu <code>az ad app create</code> của bạn trên tenant khách báo thiếu quyền, đó là chuyện bình thường: hỏi quản trị tenant, đừng cố vòng.</p>
<p><strong>Group</strong> là chỗ bạn nên gán mọi thứ. Có hai loại hay gặp: <em>Security group</em> ("dùng để quản lý quyền truy cập tài nguyên dùng chung") và <em>Microsoft 365 group</em> (cho cộng tác; chỉ chứa user). Về cách thêm thành viên: <em>assigned</em> (thêm tay từng người) hoặc <em>dynamic</em> (luật tự thêm/bớt, ví dụ theo phòng ban) (<a href="https://learn.microsoft.com/en-us/entra/fundamentals/concept-learn-about-groups">trang concept-learn-about-groups</a>). Lý do gán cho group: khi bạn rời dự án, người quản trị chỉ cần xoá bạn khỏi group là mọi quyền thu hồi một lần, không phải dò từng resource group.</p>

<h3>App registration và service principal: cùng một ứng dụng, hai đối tượng</h3>
<p>Đây là chỗ người mới rối nhất, nên đi chậm. Một ứng dụng muốn nói chuyện với Azure (một pipeline, một API LabFlow, một script) thì phải có danh tính trong Entra. Danh tính ấy gồm <em>hai</em> phần:</p>
<ul>
<li><strong>Application object — hiển thị trong portal là "App registrations".</strong> Giống <em>hồ sơ đăng ký nhà thầu</em> nộp ở phòng nhân sự: một bản duy nhất, nằm ở tenant nơi ứng dụng được đăng ký (home tenant). Nó mô tả ứng dụng: tên, <em>Application (client) ID</em>, các credential (secret, chứng chỉ, federated), quyền API mà ứng dụng xin.</li>
<li><strong>Service principal — hiển thị trong portal là "Enterprise applications".</strong> Giống <em>tấm thẻ ra vào cụ thể</em> cấp cho nhà thầu để vào <em>một toà nhà</em>. Mỗi tenant nơi ứng dụng được dùng có một service principal riêng. Tài liệu: application object "resides in the Microsoft Entra tenant where the application was registered", còn service principal được tạo ở "every tenant where the application is used" (<a href="https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals">trang app-objects-and-service-principals</a>).</li>
</ul>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đăng ký ứng dụng</span><span class="lz-d">Tạo application object ở tenant nhà: có client ID.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Có service principal</span><span class="lz-d">Mỗi tenant dùng ứng dụng có một cái, objectId khác nhau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gắn credential</span><span class="lz-d">Secret, chứng chỉ hoặc federated credential — để chứng minh "tôi là ứng dụng này".</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xin token</span><span class="lz-d">Gửi client ID + credential tới Entra ID, nhận access token.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Gọi API</span><span class="lz-d">Gửi token cho Azure; RBAC xét quyền của service principal.</span></div>
</div>
<p>Ba loại service principal theo tài liệu: <em>Application</em> (bản dùng của một application object), <em>Managed identity</em> (do Azure quản, không có application object đi kèm) và <em>Legacy</em> (tạo trước khi có App registrations). Bài này tập trung loại thứ nhất; loại thứ hai là bài 2.3.</p>
<p>Về chuyện ai tạo cái gì: tài liệu ghi khi bạn đăng ký ứng dụng thì application object và service principal "are automatically created in your home tenant" (đăng ký trong portal). Với CLI, hai việc là hai lệnh riêng: <code>az ad app create</code> tạo application object, còn <code>az ad sp create --id &lt;appId&gt;</code> tạo service principal. Nếu lệnh thứ hai báo "đã tồn tại" thì service principal có rồi — không sao. Và <code>az ad sp create-for-rbac</code> làm cả hai trong một lệnh, nhưng theo tài liệu mặc định <em>không gán role nào</em> cho service principal ("By default, this command does not assign any role").</p>
<p>Điểm gây lỗi nhiều nhất là <strong>ba chuỗi GUID</strong>: client ID (appId), objectId của application object, objectId của service principal. Khi <em>đăng nhập</em> bạn dùng appId; khi <em>gán quyền</em> RBAC thì chủ thể là objectId của <em>service principal</em>. Chạy thử dưới đây để thấy tận mắt.</p>

<h3>Chạy thử từng bước 1 — để CLI nói cú pháp thật</h3>
<p>Máy soạn không đăng nhập Azure; lệnh <code>--help</code> thì chạy được mà không chạm tài khoản. Bạn gõ lại trên máy mình (cần cài Azure CLI ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>) được cùng các dòng này; số phiên bản của bạn có thể khác.</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-trong', AZURE_EXTENSION_DIR: 'tmp/azure-trong/no-extensions', AZURE_CORE_COLLECT_TELEMETRY: 'no' };
const az = (...a) =&gt; execFileSync('az', a, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
function show(command, ...starts) {
  const lines = az(...command.split(' '), '--help').split('&#92;n');
  console.log(&#96;$ az &#36;{command} --help&#96;);
  for (const start of starts) {
    const i = lines.findIndex((l) =&gt; l.startsWith(start));
    if (i &lt; 0) { console.log(&#96;(không thấy &#36;{start.trim()})&#96;); continue; }
    console.log(lines[i]);
    for (let j = i + 1; /^ {20,}/.test(lines[j]); j++) console.log(lines[j]);
  }
  console.log('');
}
const v = JSON.parse(az('version'));
console.log(&#96;$ az version  -&gt;  azure-cli &#36;{v['azure-cli']}&#92;n&#96;);
show('ad app create', '    --sign-in-audience');
show('ad sp create', '    --id');
show('ad app credential reset', '    --append', '    --cert', '    --years');
show('ad group member add', '    --member-id');
show('ad user create', '    --force-change-password-next-sign-in');</code></pre>
<div class="out">$ az version  -&gt;  azure-cli 2.93.0

$ az ad app create --help
    --sign-in-audience               : Specifies the Microsoft accounts that are supported for the
                                       current application.  Allowed values: AzureADMultipleOrgs,
                                       AzureADMyOrg, AzureADandPersonalMicrosoftAccount,
                                       PersonalMicrosoftAccount.

$ az ad sp create --help
    --id        [Required] : Identifier uri, application id, or object id of the associated
                             application.

$ az ad app credential reset --help
    --append               : Append the new credential instead of overwriting.
    --cert                 : Certificate to use for credentials. When used with &#96;--keyvault,&#96;,
                             indicates the name of the cert to use or create. Otherwise, supply a
                             PEM or DER formatted public certificate string. Use &#96;@{path}&#96; to load
                             from a file. Do not include the private key.
    --years                : Number of years for which the credentials will be valid. Default: 1
                             year.

$ az ad group member add --help
    --member-id [Required] : The object ID of the contact, group, user, or service principal.

$ az ad user create --help
    --force-change-password-next-sign-in : Marks this user as needing to update their password the
                                           next time they authenticate. If omitted, false will be
                                           used.  Allowed values: false, true.
</div>
<p>Hai điều đáng để ý. <code>--sign-in-audience</code> quyết định ứng dụng dùng được ở bao nhiêu tenant (<code>AzureADMyOrg</code> chỉ tenant nhà, <code>AzureADMultipleOrgs</code> mọi tenant tổ chức). Và <code>--cert</code> cho credential <em>chỉ nhận chứng chỉ công khai</em>: dòng help ghi rõ "Do not include the private key".</p>

<h3>Chạy thử từng bước 2 — một ứng dụng xin token, và token chứa gì</h3>
<p>Ứng dụng dùng <strong>client credentials flow</strong> (luồng thông tin xác thực của ứng dụng — không có người ngồi gõ): gửi <code>POST /{tenant}/oauth2/v2.0/token</code> với <code>grant_type=client_credentials</code>, <code>client_id</code>, <code>scope</code> và <code>client_secret</code> (hoặc chứng chỉ), theo <a href="https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-client-creds-grant-flow">tài liệu luồng này</a>. <code>scope</code> phải là định danh tài nguyên cộng đuôi <code>/.default</code> (ví dụ <code>https://graph.microsoft.com/.default</code> cho Microsoft Graph, hoặc <code>https://management.azure.com/.default</code> cho Azure Resource Manager). Chương trình dưới đây dựng một <em>máy chủ giả</em> trên 127.0.0.1:20450 giữ đúng các quy tắc đó, gọi nó ba lần (đúng, thiếu <code>/.default</code>, sai secret) rồi giải mã payload token.</p>
<p><strong>Trước khi đọc token, hai khái niệm.</strong> Access token ở đây là một <strong>JWT</strong> (JSON Web Token): ba đoạn nối bằng dấu chấm, <code>eyJ….eyJ….chữ-ký</code>. Đoạn đầu là header, đoạn giữa (cũng bắt đầu bằng <code>eyJ</code>) là <em>payload</em> — một đối tượng JSON mã hoá <em>base64url</em> (chỉ là cách viết lại, không phải mã hoá bí mật), đoạn cuối là chữ ký. Mỗi trường trong payload gọi là một <strong>claim</strong> (một lời khẳng định về token: ai cấp, cho ai…). Bảy claim chương trình sẽ in:</p>
<table>
<thead><tr><th>Claim</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td><code>iss</code></td><td>Issuer — ai cấp token (địa chỉ của Entra cho tenant này)</td></tr>
<tr><td><code>aud</code></td><td>Audience — token dành cho API nào; API khác nhận được token này sẽ từ chối</td></tr>
<tr><td><code>tid</code></td><td>Tenant ID — token thuộc tenant nào</td></tr>
<tr><td><code>oid</code></td><td>Object ID của chủ thể (user hoặc service principal) trong thư mục</td></tr>
<tr><td><code>sub</code></td><td>Subject — định danh chủ thể, ổn định nhưng riêng theo từng ứng dụng</td></tr>
<tr><td><code>azp</code></td><td>Authorized party — ứng dụng (client ID) nào đã xin token</td></tr>
<tr><td><code>scp</code></td><td>Scope — quyền mà <em>người dùng</em> đã uỷ quyền cho ứng dụng (chỉ có ở token có người)</td></tr>
</tbody>
</table>
<p>Chương trình in thêm <code>roles</code>: quyền riêng của <em>ứng dụng</em> (app permission) đã được admin đồng ý (consent), ví dụ <code>User.Read.All</code> của Microsoft Graph. Đừng nhầm với Azure RBAC role (Owner, Reader…) — hai thứ không liên quan, xem phần "hai thế giới quyền".</p>
<pre><code class="language-javascript">import http from 'node:http';
import { createHmac, randomBytes } from 'node:crypto';
const TENANT = 'aaaaaaaa-0000-0000-0000-000000000001';
const APP_ID = 'cccccccc-1111-0000-0000-00000000000a';
const SP_OID = '22222222-aaaa-0000-0000-000000000001';
const USER_OID = '99999999-aaaa-0000-0000-000000000009';
const SECRET = randomBytes(12).toString('hex');
const SIGN_KEY = randomBytes(16);
const b64 = (o) =&gt; Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt(claims) {
  const head = b64({ alg: 'HS256', typ: 'JWT' });
  const body = b64(claims);
  return &#96;&#36;{head}.&#36;{body}.&#36;{createHmac('sha256', SIGN_KEY).update(&#96;&#36;{head}.&#36;{body}&#96;).digest('base64url')}&#96;;
}
const decode = (t) =&gt; JSON.parse(Buffer.from(t.split('.')[1], 'base64url').toString());
const now = Math.floor(Date.now() / 1000);
const base = { iss: &#96;https://login.microsoftonline.com/&#36;{TENANT}/v2.0&#96;, iat: now, nbf: now, exp: now + 3600, tid: TENANT, azp: APP_ID, ver: '2.0' };

const server = http.createServer((req, res) =&gt; {
  let raw = '';
  req.on('data', (c) =&gt; { raw += c; });
  req.on('end', () =&gt; {
    const f = new URLSearchParams(raw);
    const send = (code, o) =&gt; { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (req.method !== 'POST' || req.url !== &#96;/&#36;{TENANT}/oauth2/v2.0/token&#96;) return send(404, { error: 'not_found' });
    if (f.get('grant_type') !== 'client_credentials') return send(400, { error: 'unsupported_grant_type' });
    const scope = f.get('scope') || '';
    if (!scope.endsWith('/.default')) return send(400, { error: 'invalid_scope', hint: 'client credentials chỉ nhận scope dạng &lt;resource&gt;/.default' });
    if (f.get('client_id') !== APP_ID || f.get('client_secret') !== SECRET) return send(401, { error: 'invalid_client' });
    const aud = scope.slice(0, -'/.default'.length);
    send(200, { token_type: 'Bearer', expires_in: 3600, access_token: jwt({ ...base, aud, oid: SP_OID, sub: SP_OID, roles: ['User.Read.All'] }) });
  });
});

const call = async (port, body) =&gt; {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{port}/&#36;{TENANT}/oauth2/v2.0/token&#96;, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(body) });
  return { status: r.status, json: await r.json() };
};
const PORT = 20450;
const timer = setTimeout(() =&gt; process.exit(2), 15000);
await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
try {
  console.log('MÔ PHỎNG (không phải Entra thật) — máy chủ giả 127.0.0.1:20450 theo learn.microsoft.com/entra/identity-platform/v2-oauth2-client-creds-grant-flow');
  console.log('Token ký HS256 bằng khoá cục bộ vừa sinh; Entra thật ký bất đối xứng — bài chỉ dùng để thấy HÌNH DẠNG request và claim.&#92;n');
  const ok = { grant_type: 'client_credentials', client_id: APP_ID, client_secret: SECRET, scope: 'https://graph.microsoft.com/.default' };
  const shown = { ...ok, client_secret: '****' };
  console.log('POST /{tenant}/oauth2/v2.0/token  body =', JSON.stringify(shown));
  const a = await call(PORT, ok);
  console.log('  -&gt;', a.status, 'token_type =', a.json.token_type, 'expires_in =', a.json.expires_in, '(do server giả đặt)');
  const b = await call(PORT, { ...ok, scope: 'https://graph.microsoft.com' });
  console.log('Thiếu /.default -&gt;', b.status, JSON.stringify(b.json));
  const c = await call(PORT, { ...ok, client_secret: 'sai-bi-mat' });
  console.log('Sai secret      -&gt;', c.status, JSON.stringify(c.json));
  const appTok = decode(a.json.access_token);
  const userTok = { ...base, aud: 'https://graph.microsoft.com', oid: USER_OID, sub: 'abc-user-sub', scp: 'User.Read' };
  console.log('&#92;nGiải mã payload (không cần khoá — payload chỉ được mã hoá base64url, KHÔNG được giấu):');
  const keys = ['iss', 'aud', 'tid', 'oid', 'sub', 'azp', 'scp', 'roles'];
  console.log('claim | token của ứng dụng (client credentials) | token của người dùng (đăng nhập)');
  for (const k of keys) console.log(&#96;&#36;{k} | &#36;{[appTok[k]].flat()[0] === undefined ? '(không có)' : [appTok[k]].flat().join(',')} | &#36;{userTok[k] ?? '(không có)'}&#96;);
  console.log(&#96;&#92;noid của app token = objectId của SERVICE PRINCIPAL (&#36;{SP_OID.slice(0, 8)}…), không phải appId; appId nằm ở azp (token v2.0). roles = app permission đã được admin consent, không phải Azure RBAC role.&#96;);
} finally {
  clearTimeout(timer);
  server.close();
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Entra thật) — máy chủ giả 127.0.0.1:20450 theo learn.microsoft.com/entra/identity-platform/v2-oauth2-client-creds-grant-flow
Token ký HS256 bằng khoá cục bộ vừa sinh; Entra thật ký bất đối xứng — bài chỉ dùng để thấy HÌNH DẠNG request và claim.

POST /{tenant}/oauth2/v2.0/token  body = {"grant_type":"client_credentials","client_id":"cccccccc-1111-0000-0000-00000000000a","client_secret":"****","scope":"https://graph.microsoft.com/.default"}
  -&gt; 200 token_type = Bearer expires_in = 3600 (do server giả đặt)
Thiếu /.default -&gt; 400 {"error":"invalid_scope","hint":"client credentials chỉ nhận scope dạng &lt;resource&gt;/.default"}
Sai secret      -&gt; 401 {"error":"invalid_client"}

Giải mã payload (không cần khoá — payload chỉ được mã hoá base64url, KHÔNG được giấu):
claim | token của ứng dụng (client credentials) | token của người dùng (đăng nhập)
iss | https://login.microsoftonline.com/aaaaaaaa-0000-0000-0000-000000000001/v2.0 | https://login.microsoftonline.com/aaaaaaaa-0000-0000-0000-000000000001/v2.0
aud | https://graph.microsoft.com | https://graph.microsoft.com
tid | aaaaaaaa-0000-0000-0000-000000000001 | aaaaaaaa-0000-0000-0000-000000000001
oid | 22222222-aaaa-0000-0000-000000000001 | 99999999-aaaa-0000-0000-000000000009
sub | 22222222-aaaa-0000-0000-000000000001 | abc-user-sub
azp | cccccccc-1111-0000-0000-00000000000a | cccccccc-1111-0000-0000-00000000000a
scp | (không có) | User.Read
roles | User.Read.All | (không có)

oid của app token = objectId của SERVICE PRINCIPAL (22222222…), không phải appId; appId nằm ở azp (token v2.0). roles = app permission đã được admin consent, không phải Azure RBAC role.</div>
<p>Đây là <strong>mô phỏng</strong>: giữ đúng quy tắc của luồng client credentials và tên claim theo <a href="https://learn.microsoft.com/en-us/entra/identity-platform/access-token-claims-reference">trang claims reference</a> (<code>scp</code> chỉ có trong token người dùng; <code>roles</code> chỉ có trong token ứng dụng; <code>azp</code> là client ID ở token v2.0; <code>aud</code> là tài nguyên mà token dành cho). Token mô phỏng ở dạng <strong>v2.0</strong> để minh hoạ. Token thật không phải lúc nào cũng thế: API có thể nhận token phiên bản khác. Ví dụ Azure Resource Manager (<code>az account get-access-token</code>) cấp token <strong>v1.0</strong>, trong đó <code>iss</code> là <code>https://sts.windows.net/&lt;tenant&gt;/</code>, client ID nằm ở <code>appid</code> chứ không phải <code>azp</code>, và <code>aud</code> thường có dấu <code>/</code> ở cuối — nên đừng ngạc nhiên nếu token thật của bạn khác bảng trên (token thật cho Microsoft Graph cũng thường ở dạng v1.0, và Microsoft dặn token cấp cho API của Microsoft có định dạng riêng, đừng viết mã phụ thuộc vào nội dung của nó; bảng trên khớp với API do bạn tự đăng ký và đặt <code>requestedAccessTokenVersion</code> bằng 2). Nó bỏ qua mọi thứ khác: chữ ký bất đối xứng của Entra thật, vòng đời token thật, kiểm tra consent. Token thật thì lấy bằng <code>az account get-access-token</code> khi bạn đã đăng nhập.</p>
<p>Ba điều cần rút ra. Một: <strong>payload của token không được giấu</strong> — ai cầm token đọc được claim; bí mật nằm ở chữ ký và ở việc không đưa token cho ai. Hai: <code>oid</code> của token ứng dụng là objectId của <em>service principal</em>, còn client ID nằm ở <code>azp</code> (token v2.0). Ba: token của ứng dụng <em>không có</em> <code>scp</code> vì không có người nào uỷ quyền; thay vào đó nó có <code>roles</code>.</p>

<h3>Chạy thử từng bước 3 — nhìn ba GUID trong hai tenant</h3>
<p>Để khỏi lẫn, đọc một thư mục Entra thu nhỏ trong <code>directory.json</code> (do bài dựng, không phải dữ liệu thật): một ứng dụng đăng ký ở tenant <code>labflow-dev</code> và được cho phép dùng ở tenant khách.</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const dir = JSON.parse(readFileSync(new URL('./directory.json', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Entra thật) — mô hình theo learn.microsoft.com/entra/identity-platform/app-objects-and-service-principals');
console.log('Đọc directory.json: mỗi tenant giữ những đối tượng nào?&#92;n');
for (const [name, t] of Object.entries(dir.tenants)) {
  console.log(&#96;Tenant &#36;{name} (&#36;{t.tenantId.slice(0, 8)}…) — &#36;{t.role}&#96;);
  for (const a of dir.applicationObjects.filter((x) =&gt; x.tenant === name))
    console.log(&#96;  [App registration  ] &#36;{a.displayName}  objectId=&#36;{a.id.slice(0, 8)}…  appId=&#36;{a.appId.slice(0, 8)}…  audience=&#36;{a.signInAudience}&#96;);
  for (const s of dir.servicePrincipals.filter((x) =&gt; x.tenant === name))
    console.log(&#96;  [Service principal ] &#36;{s.displayName}  objectId=&#36;{s.id.slice(0, 8)}…  appId=&#36;{s.appId.slice(0, 8)}…  type=&#36;{s.type}&#96;);
  console.log('');
}
function whatIs(id) {
  const hits = [];
  for (const a of dir.applicationObjects) {
    if (a.id === id) hits.push(&#96;objectId của App registration "&#36;{a.displayName}" (tenant &#36;{a.tenant})&#96;);
    if (a.appId === id) hits.push(&#96;appId (client ID) của "&#36;{a.displayName}" — dùng để ĐĂNG NHẬP, chung cho mọi tenant&#96;);
  }
  for (const s of dir.servicePrincipals) {
    if (s.id === id) hits.push(&#96;objectId của service principal "&#36;{s.displayName}" ở tenant &#36;{s.tenant} — đây là principalId khi GÁN QUYỀN&#96;);
  }
  return hits.length ? hits : ['không khớp đối tượng nào'];
}
console.log('Ba chuỗi GUID hay bị lẫn — chúng là gì?');
for (const id of ['cccccccc-1111-0000-0000-00000000000a', '11111111-aaaa-0000-0000-000000000001', '33333333-bbbb-0000-0000-000000000001'])
  for (const line of whatIs(id)) console.log(&#96;  &#36;{id.slice(0, 8)}… = &#36;{line}&#96;);
const same = dir.servicePrincipals.filter((s) =&gt; s.appId === 'cccccccc-1111-0000-0000-00000000000a');
console.log(&#96;&#92;nCùng một appId có &#36;{same.length} service principal (mỗi tenant một cái, objectId khác nhau).&#96;);
const mi = dir.servicePrincipals.find((s) =&gt; s.type === 'ManagedIdentity');
console.log(&#96;Managed identity "&#36;{mi.displayName}" có service principal nhưng &#36;{dir.applicationObjects.some((a) =&gt; a.appId === mi.appId) ? 'CÓ' : 'KHÔNG có'} App registration đi kèm.&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Entra thật) — mô hình theo learn.microsoft.com/entra/identity-platform/app-objects-and-service-principals
Đọc directory.json: mỗi tenant giữ những đối tượng nào?

Tenant labflow-dev (aaaaaaaa…) — tenant nhà của app (home tenant)
  [App registration  ] labflow-pipeline  objectId=11111111…  appId=cccccccc…  audience=AzureADMultipleOrgs
  [Service principal ] labflow-pipeline  objectId=22222222…  appId=cccccccc…  type=Application
  [Service principal ] app-labflow-api  objectId=44444444…  appId=dddddddd…  type=ManagedIdentity

Tenant khachhang-demo (bbbbbbbb…) — tenant của khách hàng (app được cho phép dùng)
  [Service principal ] labflow-pipeline  objectId=33333333…  appId=cccccccc…  type=Application

Ba chuỗi GUID hay bị lẫn — chúng là gì?
  cccccccc… = appId (client ID) của "labflow-pipeline" — dùng để ĐĂNG NHẬP, chung cho mọi tenant
  11111111… = objectId của App registration "labflow-pipeline" (tenant labflow-dev)
  33333333… = objectId của service principal "labflow-pipeline" ở tenant khachhang-demo — đây là principalId khi GÁN QUYỀN

Cùng một appId có 2 service principal (mỗi tenant một cái, objectId khác nhau).
Managed identity "app-labflow-api" có service principal nhưng KHÔNG có App registration đi kèm.</div>
<p>Mô phỏng này chỉ giữ mô hình "một application object, nhiều service principal" của tài liệu; nó không có consent, không có quyền, không có credential. Điều cần thấy: cùng một <code>appId</code> mà hai service principal có objectId khác nhau ở hai tenant; và managed identity có service principal nhưng không có app registration.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dán nhầm appId vào chỗ cần objectId.</strong> Khi gán role (bài 2.2) hay thêm vào group, chủ thể là <em>objectId của service principal</em>. Dán client ID (appId) hoặc objectId của app registration thì lệnh báo không tìm thấy hoặc gán nhầm đối tượng. Cách tránh: luôn hỏi lại <code>az ad sp show --id &lt;appId&gt; --query id -o tsv</code> và dán kết quả đó. Đích đến của GUID ấy (sẽ học kỹ ở bài 2.2) trông như vầy: <code>az role assignment create --assignee-object-id &lt;spObjectId&gt; --assignee-principal-type ServicePrincipal --role Reader --scope &lt;scope&gt;</code>.</p></div>

<h3>Credential của ứng dụng: bí mật, chứng chỉ, hay không bí mật nào cả</h3>
<p>Muốn xin token, ứng dụng phải chứng minh nó là nó. Có ba cách, xếp từ yếu tới mạnh (tài liệu của Microsoft khuyên dùng "a certificate or federated credential instead of a shared secret"):</p>
<table>
<thead><tr><th>Cách</th><th>Bản chất</th><th>Rủi ro</th></tr></thead>
<tbody>
<tr><td>Client secret</td><td>Một chuỗi như mật khẩu, portal chỉ hiện đầy đủ lúc tạo; có ngày hết hạn</td><td>Ai có chuỗi này là thành ứng dụng; hết hạn thì ứng dụng ngừng chạy</td></tr>
<tr><td>Chứng chỉ</td><td>Cặp khoá: khoá riêng ở lại máy chủ ứng dụng, chỉ tải phần công khai lên Entra</td><td>Phải bảo vệ khoá riêng; chứng chỉ cũng hết hạn</td></tr>
<tr><td>Federated credential</td><td>Entra tin token của một bên phát hành khác (ví dụ GitHub Actions OIDC) khớp một "subject" bạn khai</td><td>Không có bí mật để lưu hay lộ — như AWS 1.6 và <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3</a>; bài 9.4 sẽ làm cho Azure Pipelines</td></tr>
</tbody>
</table>
<p>Với chứng chỉ, điều quan trọng là tách khoá công khai và khoá riêng. Chạy thử bằng OpenSSL (công cụ thật, có trên máy soạn); script <code>04-cert.sh</code> tạo cặp khoá tạm, kiểm tra phần công khai không chứa khoá riêng, rồi in tên và dấu vân tay (fingerprint) — thứ dùng để nhận ra một chứng chỉ.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Tạo chứng chỉ tự ký làm "credential" cho app registration: khoá riêng ở lại máy bạn, chỉ tải phần công khai lên.
set -euo pipefail
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
openssl req -x509 -newkey rsa:2048 -nodes -days 365 &#92;
  -subj "/CN=labflow-pipeline-demo" &#92;
  -keyout "$dir/private.key" -out "$dir/public-cert.pem" 2&gt;/dev/null
echo "Tệp công khai (tải lên Entra) chứa khoá riêng không?  $(grep -c 'PRIVATE KEY' "$dir/public-cert.pem" || true) dòng PRIVATE KEY"
echo "Tệp khoá riêng (ở lại máy)    chứa khoá riêng không?  $(grep -c 'PRIVATE KEY' "$dir/private.key") dòng PRIVATE KEY"
openssl x509 -in "$dir/public-cert.pem" -noout -subject -enddate
openssl x509 -in "$dir/public-cert.pem" -noout -fingerprint -sha1</code></pre>
<div class="out">Tệp công khai (tải lên Entra) chứa khoá riêng không?  0 dòng PRIVATE KEY
Tệp khoá riêng (ở lại máy)    chứa khoá riêng không?  2 dòng PRIVATE KEY
subject=CN=labflow-pipeline-demo
notAfter=Dec  9 06:01:00 2027 GMT
sha1 Fingerprint=64:6E:B4:26:8C:EE:FA:DD:36:75:09:B1:5E:5B:B0:10:F3:87:D1:8C</div>
<p>Dấu vân tay và ngày hết hạn là kết quả của một lần chạy trên máy soạn nên máy bạn sẽ khác. Phần công khai (<code>public-cert.pem</code>) là thứ bạn gắn vào app registration, ví dụ <code>az ad app credential reset --id &lt;appId&gt; --cert @public-cert.pem --append</code> (tên tham số đã thấy ở Chạy thử 1; <code>--append</code> để thêm chứ không ghi đè credential cũ).</p>

<h3>Secret hết hạn là một sự cố đã được hẹn giờ</h3>
<p>Client secret có ngày hết hạn. Hết hạn thì lúc xin token Entra trả lỗi <code>AADSTS7000222</code>, mô tả trong <a href="https://learn.microsoft.com/en-us/entra/identity-platform/reference-error-codes">danh sách mã lỗi</a> là "InvalidClientSecretExpiredKeysProvided - The provided client secret keys are expired" (còn <code>AADSTS7000215</code> là "Invalid client secret is provided" — nhập sai). Pipeline đêm qua còn chạy, sáng nay đỏ: đó là tin nhắn của anh lead ở đầu bài. Tình huống giả định: một secret tạo từ lâu cho báo cáo hàng tháng, người tạo đã nghỉ, không ai nhớ; đến ngày hết hạn việc ngừng và mất nửa buổi tìm xem ứng dụng nào.</p>
<p>Tình huống giả định ở trên có thật ngoài đời. <strong>Sự cố có nguồn:</strong> ngày 03/02/2020, Microsoft Teams ngừng hoạt động nhiều giờ với nhiều người dùng. Tài khoản Microsoft 365 Status khi đó đăng rằng "an authentication certificate has expired", đồng thời chỉ tới mục TM202916 trong Admin center (trích lại qua bài của <a href="https://www.theregister.com/software/2020/02/03/microsoft-teams-starts-february-with-a-good-old-fashioned-titsup/1500974">The Register</a>, đọc ngày 09/12/2026). Thời lượng và số người bị ảnh hưởng mỗi báo một khác nên bài không chép số. Giới hạn của nguồn: tôi chưa đọc được báo cáo post-incident chính thức của Microsoft (trang Microsoft 365 Status gốc không truy cập được ở thời điểm soạn), nên chỉ nêu điều Microsoft đã công bố công khai qua trích dẫn đó. Bài học ở đây là bài học của chủ đề này: <em>một chứng chỉ/secret hết hạn là lỗi có ngày giờ chính xác biết trước</em>, và ngay cả nhà cung cấp lớn cũng bị.</p>
<p>Cách phòng, rút ra cho đội của bạn (không phải lời của Microsoft): (1) <strong>kiểm kê hạn</strong> mọi secret/chứng chỉ trong một danh sách duy nhất; (2) <strong>cảnh báo sớm</strong> (ví dụ 30 ngày, 7 ngày) tới nhóm chứ không chỉ một người; (3) mỗi credential có <strong>chủ sở hữu</strong> ghi rõ; (4) ưu tiên credential không hết hạn theo kiểu này (federated, managed identity).</p>
<p>Cách phòng là <em>kiểm kê</em>. Chương trình dưới đây đọc một tệp mô phỏng đơn giản hoá của thuộc tính credential (tên trường theo Microsoft Graph, nhưng không phải đầu ra thật của <code>az</code>) với ngày kiểm cố định để kết quả lặp lại được, và gắn cờ ba loại: sắp hết hạn, đã hết hạn, và sống quá lâu. Hai ngưỡng 30 ngày và 365 ngày là lựa chọn của <em>đội</em> trong ví dụ, không phải luật của Azure.</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const data = JSON.parse(readFileSync(new URL('./credentials.json', import.meta.url), 'utf8'));
const today = new Date(&#96;&#36;{data.ngayKiem}T00:00:00Z&#96;);
const days = (iso) =&gt; Math.round((new Date(iso) - today) / 86400000);
const WARN = 30, LONG = 365; // ngưỡng do TEAM chọn, không phải luật của Azure
console.log(&#96;MÔ PHỎNG (không phải az/Graph thật) — đọc credentials.json (dạng đơn giản hoá của thuộc tính passwordCredentials/keyCredentials/federated credentials của application). Ngày kiểm cố định: &#36;{data.ngayKiem}&#96;);
console.log(&#96;Ngưỡng của team: cảnh báo khi còn &lt;= &#36;{WARN} ngày; coi là "sống quá lâu" khi còn &gt; &#36;{LONG} ngày&#92;n&#96;);
let bad = 0;
for (const app of data.apps) {
  const notes = [];
  for (const s of app.passwordCredentials) {
    const d = days(s.endDateTime);
    if (d &lt; 0) { notes.push(&#96;SECRET "&#36;{s.displayName}" ĐÃ HẾT HẠN &#36;{-d} ngày trước -&gt; đăng nhập báo AADSTS7000222&#96;); bad++; }
    else if (d &lt;= WARN) { notes.push(&#96;SECRET "&#36;{s.displayName}" còn &#36;{d} ngày -&gt; xoay NGAY&#96;); bad++; }
    else if (d &gt; LONG) { notes.push(&#96;SECRET "&#36;{s.displayName}" còn &#36;{d} ngày -&gt; sống quá lâu, nên thay bằng chứng chỉ/federated&#96;); bad++; }
    else notes.push(&#96;secret "&#36;{s.displayName}" còn &#36;{d} ngày (ổn)&#96;);
  }
  for (const k of app.keyCredentials) notes.push(&#96;chứng chỉ "&#36;{k.displayName}" còn &#36;{days(k.endDateTime)} ngày (khoá riêng không rời máy chủ ứng dụng)&#96;);
  for (const f of app.federatedCredentials) notes.push(&#96;federated "&#36;{f.name}" (subject &#36;{f.subject}) -&gt; không có bí mật để hết hạn hay bị lộ&#96;);
  console.log(&#96;&#36;{app.displayName}&#96;);
  for (const n of notes) console.log(&#96;   - &#36;{n}&#96;);
}
console.log(&#96;&#92;nTổng cộng &#36;{bad} credential cần xử lý.&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải az/Graph thật) — đọc credentials.json (dạng đơn giản hoá của thuộc tính passwordCredentials/keyCredentials/federated credentials của application). Ngày kiểm cố định: 2026-12-09
Ngưỡng của team: cảnh báo khi còn &lt;= 30 ngày; coi là "sống quá lâu" khi còn &gt; 365 ngày

labflow-pipeline
   - SECRET "ci-secret" còn 11 ngày -&gt; xoay NGAY
labflow-report
   - SECRET "old-secret" ĐÃ HẾT HẠN 69 ngày trước -&gt; đăng nhập báo AADSTS7000222
labflow-api
   - chứng chỉ "cert-2026" còn 266 ngày (khoá riêng không rời máy chủ ứng dụng)
labflow-deploy
   - federated "github-main" (subject repo:ct/labflow:ref:refs/heads/main) -&gt; không có bí mật để hết hạn hay bị lộ
labflow-legacy-sync
   - SECRET "forever" còn 1818 ngày -&gt; sống quá lâu, nên thay bằng chứng chỉ/federated

Tổng cộng 3 credential cần xử lý.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — secret để "mãi mãi" cho khỏi hết hạn.</strong> Đặt hạn xa thì hết bất ngờ nhưng một secret bị lộ có giá trị rất lâu, và dòng <code>labflow-legacy-sync</code> ở trên là kiểu bạn sẽ thấy trong tenant cũ. Cách tránh: ưu tiên federated credential/chứng chỉ; nếu buộc dùng secret, hạn ngắn, có người sở hữu, có lịch xoay và cảnh báo trước hạn.</p></div>

<h3>Hai thế giới quyền: Entra role và Azure RBAC</h3>
<p>"Quyền" ở Azure nằm ở hai hệ <em>độc lập</em>, và gần như mọi người mới đều nhầm lần đầu:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Entra role</span><span class="lz-v">Quản chính thư mục: tạo user, reset mật khẩu, quản app registration. Ví dụ Global Administrator, User Administrator.</span></div>
  <div class="lz-layer"><span class="lz-k">Azure RBAC role</span><span class="lz-v">Quản tài nguyên Azure: tạo VM, đọc Key Vault. Ví dụ Owner, Contributor, Reader (bài 2.2).</span></div>
  <div class="lz-layer"><span class="lz-k">API permission của app (Microsoft Graph…)</span><span class="lz-v">Cái ứng dụng xin để đọc dữ liệu thư mục/Microsoft 365; admin phải đồng ý (consent). Không phải hai loại trên.</span></div>
</div>
<p>Tài liệu ghi Azure có "its own role-based access control system for Azure resources" tách khỏi Entra roles. Hệ quả: một Global Administrator <em>không</em> mặc định có quyền với subscription (đây cũng là lý do bảng đối chiếu ở đầu bài nói "không ánh xạ 1-1" với root của AWS); họ có thể "elevate access" để nhận User Access Administrator ở scope gốc <code>/</code>, và tài liệu dặn gỡ quyền đó ngay khi xong việc (<a href="https://learn.microsoft.com/en-us/azure/role-based-access-control/elevate-access-global-admin">trang elevate-access</a>). Ngược lại, Owner của một subscription cũng không có quyền reset mật khẩu user của tenant. Nên đừng nhờ "cấp Owner" khi vấn đề là quyền Entra, và ngược lại.</p>
<p>Trong token, tín hiệu của quyền Graph là <code>scp</code> (quyền được người dùng uỷ quyền, "delegated") hoặc <code>roles</code> (quyền riêng của ứng dụng, "application permission" đã được admin consent, ví dụ <code>User.Read.All</code>). <code>roles</code> trong token <strong>không phải</strong> Azure RBAC role như Owner hay Reader; phần RBAC không nằm trong token mà được Azure tra khi nhận yêu cầu.</p>

<h3>MFA và Conditional Access ở mức khái niệm</h3>
<p><strong>MFA</strong> (multi-factor authentication — xác thực nhiều yếu tố) là đòi hai thứ khác loại: cái bạn <em>biết</em> (mật khẩu), cái bạn <em>có</em> (điện thoại, khoá bảo mật) hoặc cái bạn <em>là</em> (vân tay). Bạn đã học TOTP và passkey ở khoá Authentication. Ở Entra, danh sách phương thức mạnh chống được lừa đảo (phishing-resistant) của Microsoft gồm Windows Hello for Business, passkey (FIDO2), khoá bảo mật FIDO2 và đăng nhập bằng chứng chỉ; mã SMS hay mã dùng một lần bị tài liệu xếp là còn dễ bị lừa từ xa (<a href="https://learn.microsoft.com/en-us/entra/identity/authentication/concept-authentication-methods">trang các phương thức</a>).</p>
<p>Có hai cách bật MFA cho cả tổ chức, và chúng <em>thay thế nhau</em>:</p>
<ul>
<li><strong>Security defaults</strong> — gói an toàn dựng sẵn, miễn phí theo tài liệu: bắt mọi user đăng ký MFA, bắt quản trị viên làm MFA, chặn giao thức xác thực cũ (legacy authentication), bảo vệ việc vào portal Azure.</li>
<li><strong>Conditional Access (truy cập có điều kiện)</strong> — bạn tự viết luật "nếu… thì…" chi tiết hơn; cần giấy phép Microsoft Entra ID P1. Tài liệu ghi muốn dùng Conditional Access thay security defaults thì phải tắt security defaults.</li>
</ul>
<p>Một chính sách Conditional Access gồm <em>tín hiệu</em> (ai, ứng dụng nào, vị trí, kiểu client, mức rủi ro) và <em>quyết định</em> (chặn, hoặc cho phép kèm yêu cầu như MFA). Ba quy tắc cần nhớ: nó chỉ chạy <em>sau</em> khi bước xác thực thứ nhất xong; nếu nhiều chính sách cùng áp thì <em>tất cả</em> phải được thoả; Block là quyết định chặt nhất. Chế độ <em>report-only</em> chỉ ghi nhận mà không chặn — dùng để thử luật trước khi bật thật (<a href="https://learn.microsoft.com/en-us/entra/identity/conditional-access/overview">trang overview</a>).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác thực yếu tố đầu</span><span class="lz-d">Mật khẩu hoặc tương đương. Chưa qua thì chưa tới Conditional Access.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thu tín hiệu</span><span class="lz-d">Ai, vào ứng dụng nào, kiểu client nào, từ đâu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lọc chính sách áp dụng</span><span class="lz-d">Mọi điều kiện gán phải khớp (logic AND); người bị loại trừ thì bỏ qua.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Quyết định</span><span class="lz-d">Có Block thì dừng; còn lại đòi đủ mọi yêu cầu (MFA…).</span></div>
</div>
<h3>Chạy thử từng bước 4 — năm lượt đăng nhập qua ba chính sách</h3>
<p>Chương trình đọc <code>ca-policies.json</code> (tên chính sách không dấu cho gọn) và xét năm tình huống. Đây là mô phỏng, chỉ giữ ba quy tắc trên cộng quy tắc "chính sách nhắm vào user không áp cho service principal".</p>
<pre><code class="language-json">{
  "policies": [
    { "name": "CA01 Bat MFA cho quan tri vien", "state": "enabled", "users": { "include": ["role:admin"], "exclude": ["breakglass"] }, "clientApps": ["browser", "modern", "legacy"], "grant": "mfa" },
    { "name": "CA02 Chan xac thuc cu (legacy)", "state": "enabled", "users": { "include": ["all"], "exclude": ["breakglass"] }, "clientApps": ["legacy"], "grant": "block" },
    { "name": "CA03 MFA cho moi nguoi (chay thu)", "state": "report-only", "users": { "include": ["all"], "exclude": ["breakglass"] }, "clientApps": ["browser", "modern"], "grant": "mfa" }
  ]
}</code></pre>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
const { policies } = JSON.parse(readFileSync(new URL('./ca-policies.json', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Entra thật) — quy tắc theo learn.microsoft.com/entra/identity/conditional-access/overview và concept-conditional-access-policies:');
console.log('  * chỉ chạy SAU khi bước xác thực thứ nhất (mật khẩu...) xong; * mọi chính sách áp dụng đều phải thoả; * Block là quyết định chặt nhất;');
console.log('  * report-only chỉ ghi nhận, không chặn; * chính sách nhắm vào người dùng KHÔNG áp cho service principal.&#92;n');
const matches = (list, who) =&gt; list.some((x) =&gt; x === 'all' || who.tags.includes(x));
function decide(s) {
  const lines = [];
  let blocked = false, needMfa = false;
  for (const p of policies) {
    if (s.kind === 'service-principal') continue;
    if (p.state === 'disabled') continue;
    const applies = matches(p.users.include, s) &amp;&amp; !matches(p.users.exclude, s) &amp;&amp; p.clientApps.includes(s.clientApp);
    if (!applies) continue;
    if (p.state === 'report-only') { lines.push(&#96;    (report-only) &#36;{p.name}: sẽ &#36;{p.grant === 'block' ? 'CHẶN' : 'đòi MFA'} nhưng chỉ ghi nhận&#96;); continue; }
    lines.push(&#96;    áp dụng &#36;{p.name}: &#36;{p.grant === 'block' ? 'CHẶN' : 'đòi MFA'}&#96;);
    if (p.grant === 'block') blocked = true; else needMfa = true;
  }
  let result = 'CHO PHÉP';
  if (blocked) result = 'CHẶN';
  else if (needMfa &amp;&amp; !s.mfaDone) result = 'CHO PHÉP SAU KHI làm MFA (đang chưa làm -&gt; hiện màn hình MFA)';
  return { lines, result };
}
const scenarios = [
  { title: '1. Quản trị viên đăng nhập portal, chưa làm MFA', kind: 'user', tags: ['role:admin'], clientApp: 'browser', mfaDone: false },
  { title: '2. Nhân viên thường dùng giao thức cũ (IMAP/POP)', kind: 'user', tags: [], clientApp: 'legacy', mfaDone: false },
  { title: '3. Tài khoản khẩn cấp (break-glass) đăng nhập', kind: 'user', tags: ['breakglass', 'role:admin'], clientApp: 'browser', mfaDone: false },
  { title: '4. Nhân viên thường vào portal bằng trình duyệt', kind: 'user', tags: [], clientApp: 'browser', mfaDone: false },
  { title: '5. Pipeline (service principal) gọi API Azure', kind: 'service-principal', tags: [], clientApp: 'modern', mfaDone: false },
];
for (const s of scenarios) {
  const d = decide(s);
  console.log(s.title);
  for (const l of d.lines) console.log(l);
  if (!d.lines.length) console.log('    (không chính sách nào áp dụng)');
  console.log(&#96;    =&gt; &#36;{d.result}&#92;n&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Entra thật) — quy tắc theo learn.microsoft.com/entra/identity/conditional-access/overview và concept-conditional-access-policies:
  * chỉ chạy SAU khi bước xác thực thứ nhất (mật khẩu...) xong; * mọi chính sách áp dụng đều phải thoả; * Block là quyết định chặt nhất;
  * report-only chỉ ghi nhận, không chặn; * chính sách nhắm vào người dùng KHÔNG áp cho service principal.

1. Quản trị viên đăng nhập portal, chưa làm MFA
    áp dụng CA01 Bat MFA cho quan tri vien: đòi MFA
    (report-only) CA03 MFA cho moi nguoi (chay thu): sẽ đòi MFA nhưng chỉ ghi nhận
    =&gt; CHO PHÉP SAU KHI làm MFA (đang chưa làm -&gt; hiện màn hình MFA)

2. Nhân viên thường dùng giao thức cũ (IMAP/POP)
    áp dụng CA02 Chan xac thuc cu (legacy): CHẶN
    =&gt; CHẶN

3. Tài khoản khẩn cấp (break-glass) đăng nhập
    (không chính sách nào áp dụng)
    =&gt; CHO PHÉP

4. Nhân viên thường vào portal bằng trình duyệt
    (report-only) CA03 MFA cho moi nguoi (chay thu): sẽ đòi MFA nhưng chỉ ghi nhận
    =&gt; CHO PHÉP

5. Pipeline (service principal) gọi API Azure
    (không chính sách nào áp dụng)
    =&gt; CHO PHÉP
</div>
<p>Hai điều đáng nói. Tài khoản khẩn cấp (<em>break-glass</em>) được loại trừ khỏi chính sách chặn/MFA thông thường để còn đường vào khi chính sách hoặc nhà cung cấp MFA hỏng (lượt 3 trong mô phỏng chỉ thể hiện đúng phần "được loại trừ": không chính sách nào áp dụng; còn phương thức mạnh riêng và việc giám sát là việc bạn tự cấu hình, mô phỏng không có); Microsoft khuyên tạo từ hai tài khoản, chỉ trên đám mây (tên miền <code>*.onmicrosoft.com</code>), dùng phương thức chống lừa đảo như passkey, loại khỏi chính sách chặn, và kiểm tra hoạt động ít nhất mỗi 90 ngày (<a href="https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access">trang emergency access</a>) — và vì vậy phải giám sát chặt. <strong>Mô phỏng chỉ xét chính sách của bạn</strong>: từ tháng 10/2024 Microsoft bắt buộc MFA với mọi user đăng nhập Azure portal, kể cả break-glass, và loại trừ trong Conditional Access không miễn được (trang <a href="https://learn.microsoft.com/en-us/entra/identity/authentication/concept-mandatory-multifactor-authentication" target="_blank" rel="noopener">mandatory MFA</a>); nên trên portal thật, lượt 3 và lượt 4 vẫn bị đòi MFA. Và lượt 5: service principal <em>không</em> bị chính sách nhắm vào user chặn; tài liệu ghi "Calls made by service principals aren't blocked by Conditional Access policies scoped to users". Muốn đặt luật cho danh tính ứng dụng phải dùng tính năng riêng cho workload identity (cần giấy phép Workload Identities Premium, và managed identity không nằm trong phạm vi). Nói cách khác: <strong>MFA bảo vệ người, không bảo vệ secret của ứng dụng</strong> — secret thì phải bảo vệ bằng các cách ở trên.</p>

<h3>Lab trên tài khoản của bạn (20 phút, không tốn tiền dự kiến, có lệnh dọn)</h3>
<p><strong>Điều kiện trước:</strong> làm trên tenant <em>cá nhân của bạn</em>, nơi bạn là admin. <code>az ad group create</code> và <code>az ad app create</code> cần quyền: tenant có thể giới hạn việc đăng ký ứng dụng (cần role như Application Developer hoặc cho phép user đăng ký app), và tenant mặc định của tài khoản miễn phí đôi khi cũng bị hạn chế. Cần đã có tài khoản Azure và đăng nhập <code>az login</code> theo <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (ngân sách và cảnh báo đã đặt). Đối tượng Entra do Microsoft tính theo gói của tenant — giá và hạn mức đổi theo thời gian, xem trang giá chính thức, không chép ở đây. Script dưới tạo một group, một app registration, một service principal, in ba GUID khác nhau và thêm service principal vào group.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 2.1 — đối tượng Entra thật trên tenant của bạn. Chạy: ./lab.sh &lt;hậu-tố-ngắn&gt;
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab.sh &lt;hậu-tố-ngắn, ví dụ cuong01&gt;}"

az account show --query "{tenantId:tenantId, subscription:name}" -o table

az ad group create --display-name "labflow-readers-$suffix" &#92;
  --mail-nickname "labflow-readers-$suffix" --query id -o tsv

app_id=$(az ad app create --display-name "labflow-demo-$suffix" --query appId -o tsv)
sp_id=$(az ad sp create --id "$app_id" --query id -o tsv)

az ad app show --id "$app_id" --query "{appId:appId, appObjectId:id}" -o json
az ad sp show --id "$app_id" --query "{appId:appId, spObjectId:id}" -o json

az ad group member add --group "labflow-readers-$suffix" --member-id "$sp_id"
az ad group member list --group "labflow-readers-$suffix" --query "[].displayName" -o tsv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> dòng đầu là bảng có tenantId và tên subscription của bạn; lệnh tạo group in một GUID; hai khối JSON, một có <code>appId</code> + <code>appObjectId</code>, một có <code>appId</code> + <code>spObjectId</code>, trong đó <code>appId</code> giống nhau còn hai objectId <em>khác nhau</em>; cuối cùng danh sách thành viên group in ra tên hiển thị của service principal (<code>labflow-demo-…</code>). <strong>Đạt khi:</strong> bạn chỉ ra được GUID nào dùng để đăng nhập, GUID nào dùng để gán quyền. Nếu bạn dùng tenant của khách và gặp thông báo thiếu quyền thì dừng — đó là chính sách của tenant, không phải lỗi của bạn.</p></div>
<p>Dọn dẹp: đối tượng Entra <strong>không nằm trong resource group</strong>, nên <code>az group delete</code> không xoá được chúng. Chạy script dọn riêng. Lưu ý: app registration bị xoá không biến mất ngay mà vào <em>deleted items</em> của tenant một thời gian (độ dài chính xác xem trang chính thức của Microsoft, bài không khẳng định số ngày); <code>az ad app list</code> không liệt kê chúng nữa, nên danh sách rỗng là đủ để đạt bài lab, còn muốn xem thì kiểm mục Deleted applications trong portal.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 2.1 — đối tượng Entra KHÔNG nằm trong resource group nên &#96;az group delete&#96; không xoá chúng.
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-don.sh &lt;hậu-tố-đã-dùng&gt;}"
app_id=$(az ad app list --display-name "labflow-demo-$suffix" --query "[0].appId" -o tsv)
if [ -n "$app_id" ]; then
  az ad sp delete --id "$app_id" || true
  az ad app delete --id "$app_id"
fi
az ad group delete --group "labflow-readers-$suffix"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh xoá không in lỗi; chạy lại <code>az ad app list --display-name labflow-demo-&lt;hậu-tố&gt;</code> trả mảng rỗng và <code>az ad group list --display-name labflow-readers-&lt;hậu-tố&gt;</code> cũng rỗng. <strong>Đạt khi:</strong> cả hai danh sách rỗng.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng xoá resource group là sạch.</strong> User, group, app registration, service principal thuộc về <em>tenant</em>, không thuộc resource group; xoá thùng đồ không xoá thẻ nhân viên. Sau mỗi lab, kiểm cả hai nơi.</p></div>

<h3>Nếu… thì sao — và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu secret của app bị lộ trong repo?</strong> Ai có <code>client_id</code> + <code>client_secret</code> + tenant ID chỉ cần một request như ở Chạy thử 2 là được token mang quyền của service principal, từ máy nào cũng được, không qua MFA (xem phần trên: MFA không bảo vệ danh tính ứng dụng). Phòng: quét bí mật trong CI (khoá DevSecOps sẽ học kỹ ở <a href="/courses/devsecops">DevSecOps</a>, đang soạn), giới hạn quyền của service principal (bài 2.2), dùng federated credential/managed identity. Nếu đã lộ: tạo credential mới, xoá cái cũ, rồi xem Activity log và sign-in log (bài 1.3).</li>
<li><strong>Nếu người dùng bấm "Đồng ý" cho một ứng dụng lạ?</strong> Một ứng dụng độc hại có thể xin quyền đọc thư hoặc tệp, và người dùng bấm đồng ý (consent) vì nghĩ đó là việc của công ty. Phòng: hạn chế quyền tự đồng ý của user theo chính sách tenant và có quy trình quản trị viên duyệt.</li>
<li><strong>Nếu kẻ xấu có mật khẩu của bạn?</strong> MFA là lớp chặn kế tiếp; phương thức chống lừa đảo (passkey, khoá FIDO2) khó bị lừa hơn mã SMS. Hai sự cố có nguồn của Microsoft — một vụ liên quan khoá ký token (Storm-0558, 2023), một vụ liên quan tài khoản thử nghiệm không bật MFA (Midnight Blizzard, 2024) — sẽ được đọc đúng theo trang MSRC ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">bài 2.4</a>; ở đây chỉ nhớ: danh tính là bề mặt tấn công hàng đầu.</li>
<li><strong>Nếu bị khoá khỏi tenant vì chính sách Conditional Access của mình?</strong> Đó là lý do có tài khoản break-glass đã loại trừ, và có chế độ report-only để thử trước.</li>
</ul>

<h3>cuongthai.com: một VPS + script có cần Entra ID không?</h3>
<p>Hôm nay danh tính của cuongthai.com không có "thư mục": bạn vào VPS bằng khoá SSH, và bí mật (chuỗi kết nối, khoá R2…) nằm trong <code>/opt/…/.env</code> trên máy chủ — đó chính là "client secret" của bạn: một chuỗi, ai chép được là thành ứng dụng. Với một người vận hành, như vậy là hợp lý và nhanh. Lần <strong>10/10/2026</strong>, chạy test ở máy cá nhân với khoá R2 thật làm rác nằm trên bucket production: đúng một lỗi "dùng một danh tính cho mọi môi trường". Trong Azure, cách sửa là <em>một service principal (hoặc managed identity) cho mỗi môi trường</em>, mỗi cái chỉ có quyền ở resource group của môi trường đó.</p>
<p>Khi nào mới đáng dùng Entra ID? Khi có người thứ hai cần quyền khác bạn; khi cần thu hồi quyền của một người ở <em>một chỗ</em> thay vì đi sửa từng máy; khi khách hàng yêu cầu bằng chứng ai đã làm gì (sign-in log, Activity log). Một VPS với hai khoá SSH thì chưa cần.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Bạn thường nhận lời mời làm khách hoặc một tài khoản trong tenant khách hàng, bắt đăng ký MFA ngay lần đầu, và có quyền Reader hoặc Contributor ở <em>một</em> resource group. Bạn không tạo app registration bừa: nếu cần, gửi yêu cầu cho đội nền tảng/quản trị tenant.</li>
<li>Quyền gán cho <strong>group</strong>, không gán cho từng người; vào/ra dự án nghĩa là vào/ra group.</li>
<li>Mỗi ứng dụng/pipeline có service principal riêng, tên theo quy ước (bài 1.2), có <em>chủ sở hữu</em> ghi rõ (owner) và tag/ghi chú mục đích; không dùng chung một service principal cho mọi việc.</li>
<li>Ưu tiên managed identity và federated credential; secret chỉ khi bắt buộc, có lịch xoay và cảnh báo trước hạn.</li>
<li>Conditional Access: MFA cho quản trị viên và mọi người, chặn xác thực cũ, tài khoản break-glass loại trừ và được giám sát. Chính sách mới thường chạy report-only trước.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). Entra ID khác Active Directory tại chỗ chỗ nào?</strong> Mẫu: AD DS chạy trên domain controller trong mạng công ty, ứng dụng dùng LDAP/NTLM/Kerberos; Entra ID là dịch vụ danh tính trên đám mây, ứng dụng dùng OAuth2/OIDC/SAML. Đào sâu: "Tên cũ là gì?" — Azure AD, đổi tên công bố 07/2023. Lỗi hay gặp: nói Entra là "AD đưa lên mây".</p>
<p><strong>2 (fresher). App registration, service principal và enterprise application khác nhau thế nào?</strong> Mẫu: app registration là application object ở tenant nhà (bản gốc, có client ID); service principal là bản dùng ở từng tenant và là chủ thể được gán quyền; "Enterprise applications" trong portal là nơi xem các service principal. Đào sâu: "Gán role cho ứng dụng thì dán GUID nào?" — objectId của service principal. Lỗi: dán client ID.</p>
<p><strong>3 (1–2 năm). Pipeline đột nhiên báo AADSTS7000222. Bạn làm gì và phòng thế nào?</strong> Mẫu: đó là client secret hết hạn; tạo credential mới, cập nhật nơi lưu (secret của pipeline/Key Vault), xoá cái cũ, rồi cân nhắc chuyển sang federated credential để hết secret. Phòng: kiểm kê hạn credential, cảnh báo trước hạn, chủ sở hữu rõ ràng. Đào sâu: "Vì sao không đặt hạn 10 năm?" — secret lộ có giá trị quá lâu. Lỗi: chỉ gia hạn mà không biết ai đang dùng.</p>
<p><strong>4 (3+ năm). Thiết kế MFA và Conditional Access cho một tenant mới; Entra role khác Azure RBAC thế nào?</strong> Mẫu: bắt đầu bằng security defaults hoặc một chính sách nền MFA cho mọi người, chặn xác thực cũ, MFA cho admin, ít nhất hai tài khoản break-glass loại trừ và giám sát; thử bằng report-only; workload identity cần cơ chế riêng vì chính sách nhắm user không áp cho service principal. Entra role quản thư mục, Azure RBAC quản tài nguyên; Global Administrator không tự có quyền subscription và phải elevate rồi gỡ. Đào sâu: "Vì sao loại break-glass khỏi chính sách chặn/MFA thông thường?" — tài khoản này dùng phương thức mạnh riêng (FIDO2/passkey), được giám sát, và dùng khi chính sách hoặc nhà cung cấp MFA hỏng. Lỗi: loại cả nhóm admin khỏi chính sách "cho tiện".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Không cần đăng nhập: chạy <code>az ad app create --help</code> và <code>az ad app credential reset --help</code> trên máy bạn, tìm các giá trị cho phép của <code>--sign-in-audience</code> và câu dặn về khoá riêng ở <code>--cert</code>.</li>
<li>Tạo thư mục làm việc, chép <code>directory.json</code> của bài và chạy lại <code>03-app-vs-sp.mjs</code>. Thêm một service principal thứ ba cho cùng <code>appId</code> ở một tenant thứ ba (thêm một mục mới vào <code>tenants</code>, tự chọn tenantId và objectId; mỗi tenant chỉ có một service principal cho một <code>appId</code>) và chạy lại: dòng "Cùng một appId có … service principal" phải đổi.</li>
<li>Chép <code>credentials.json</code>, đổi <code>ngayKiem</code> sang <code>2026-12-25</code> và dự đoán trước trên giấy: <code>ci-secret</code> sẽ rơi vào mục nào? Chạy <code>05-secret-audit.mjs</code> để kiểm.</li>
<li>(Tuỳ chọn, cần tài khoản) làm Lab ở trên, rồi dọn bằng <code>lab-don.sh</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 bạn đọc ra <code>AzureADMultipleOrgs</code> trong danh sách giá trị và dòng "Do not include the private key" (theo Azure CLI 2.93.0 máy soạn); bước 2 dòng đếm đổi từ <code>2 service principal</code> thành <code>3 service principal</code>; bước 3 <code>ci-secret</code> thành "ĐÃ HẾT HẠN 5 ngày trước" (20/12 so với 25/12).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Tenant (toà nhà Entra của một tổ chức)</span><span class="v">Thư mục riêng chứa user, group, ứng dụng; có tenant ID (GUID).</span></div>
<div class="kv"><span class="k">User principal name — UPN (tên đăng nhập)</span><span class="v">Tên dạng email của user; khách có <code>#EXT#</code>.</span></div>
<div class="kv"><span class="k">Guest user — B2B (khách mời)</span><span class="v">Người của tổ chức khác được mời vào tenant, mặc định bị hạn chế xem thư mục.</span></div>
<div class="kv"><span class="k">App registration (đăng ký ứng dụng)</span><span class="v">Application object ở tenant nhà; chứa client ID và credential.</span></div>
<div class="kv"><span class="k">Service principal (danh tính ứng dụng trong một tenant)</span><span class="v">Bản dùng của ứng dụng; là chủ thể được gán quyền RBAC.</span></div>
<div class="kv"><span class="k">Client credentials flow (luồng ứng dụng tự xin token)</span><span class="v">Ứng dụng gửi client ID + credential, nhận token không có người dùng.</span></div>
<div class="kv"><span class="k">Conditional Access (truy cập có điều kiện)</span><span class="v">Luật "nếu tín hiệu… thì chặn hoặc đòi MFA", cần Entra ID P1.</span></div>
<div class="kv"><span class="k">Break-glass account (tài khoản khẩn cấp)</span><span class="v">Tài khoản cloud-only loại khỏi chính sách chặn, dùng khi hệ thống hỏng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Entra ID là dịch vụ danh tính trên đám mây (tên cũ Azure AD), không phải AD tại chỗ đưa lên mây; ứng dụng nối vào bằng OAuth2/OIDC/SAML.</li>
<li>Mỗi subscription tin đúng một tenant; đăng nhập là hai bước: Entra xác nhận "bạn là ai", RBAC xét "bạn được làm gì".</li>
<li>App registration là bản gốc ở tenant nhà, service principal là bản dùng ở từng tenant và là chủ thể được gán quyền; client ID, objectId app và objectId service principal là ba GUID khác nhau.</li>
<li>Credential xếp từ yếu tới mạnh: secret → chứng chỉ → federated credential/managed identity; secret hết hạn là sự cố hẹn giờ (AADSTS7000222).</li>
<li>Entra role (quản thư mục) và Azure RBAC (quản tài nguyên) là hai hệ riêng; đối tượng Entra không nằm trong resource group.</li>
<li>MFA và Conditional Access bảo vệ <em>người</em> (cần P1, hoặc security defaults miễn phí); danh tính ứng dụng cần cơ chế khác. Với cuongthai.com, một VPS + khoá SSH + <code>.env</code> chưa cần, nhưng nguyên tắc "mỗi môi trường một danh tính" thì nên có sớm.</li>
</ul>

<p>📌 Đọc tiếp ở nguồn chính thức:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/whatis" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Entra ID là gì</span><span class="lc-sub">Trang giới thiệu chính thức: tenant, user, group, ứng dụng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Application và service principal objects</span><span class="lc-sub">Giải thích chính thức mối quan hệ app registration ↔ service principal.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/security-identity" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">So sánh quản lý danh tính AWS và Azure</span><span class="lc-sub">Bảng đối chiếu chính thức của Microsoft.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/conditional-access/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Conditional Access overview</span><span class="lc-sub">Tín hiệu, quyết định, giấy phép và chế độ report-only.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-client-creds-grant-flow" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Client credentials flow</span><span class="lc-sub">Tham số bắt buộc, scope /.default và khuyến nghị dùng chứng chỉ.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — Azure RBAC: roles, scopes and assignments|||2.2 — Azure RBAC: role, phạm vi và gán quyền",
      slug: "azd-2-2-rbac",
      type: "LESSON",
      isFreePreview: true,
      description: "Azure RBAC gồm principal, role và scope; quyền kế thừa từ management group xuống tài nguyên, Owner/Contributor/Reader và role dịch vụ, khác IAM của AWS (không Deny, cộng dồn), quyền tối thiểu cho đồ án.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Authorization</span>
<h2>Azure RBAC is three pieces — WHO, may do WHAT, WHERE — and permissions flow downhill</h2>
<div class="callout warn"><p>⚠️ <strong>Video correction.</strong> The video (in Vietnamese) has not been re-recorded yet. The text of this lesson is already right; trust it where the two differ.</p><ul><li><strong>At 4:37 · 9:57</strong>, the video says: check your own access with <code>assignee</code>, <code>include-groups</code> and <code>include-inherited</code>.<br><strong>Correct:</strong> add <code>--all</code>. Without it the command misses roles assigned at a resource group, which is exactly the intern case.</li></ul></div>
<p class="lead">Lesson 2.1 told you who stands behind a request (Entra ID authenticates). This lesson answers the next question: what may that identity do to which resource? By the end you can read a role assignment, see how a grant at a management group flows down to every resource, tell Owner/Contributor/Reader from service-specific roles, explain why Azure has no "Deny" like AWS IAM, and assign least privilege for a team project.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-2-2-rbac/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-2-2-rbac/</code>. The program text is in Vietnamese.</p></div>

<h3>A Thursday in your OJT week (hypothetical situation)</h3>
<p>Your lead writes: "You've been added to the <code>labflow-dev</code> group — please restart the dev web app in the portal." You open the dev App Service, click Restart — it works. You try the <code>prod</code> web app — "you do not have permission to perform this action". You broke nothing: that is Azure RBAC doing its job. Your group has permissions on the dev resource group and nothing on the prod one. This lesson lets you see that yourself without asking.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-2-doc-policy">AWS 1.2 — Reading and writing IAM policies in JSON</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-3-toi-thieu">AWS 1.3 — Least privilege in practice</a>: AWS grants permissions with JSON policies (Effect, Action, Resource), denies by default, an explicit Deny always wins, and the method is "start at zero, read the error, add one line". This lesson does not re-teach those; it shows where Azure differs.</p></div>
<p>For who the "who" is (user, group, service principal), see <a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">lesson 2.1</a>.</p>

<h3>AWS ↔ Azure comparison for authorization</h3>
<table>
<thead><tr><th>Need</th><th>AWS IAM</th><th>Azure RBAC</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>A named bundle of permissions</td><td>Policy (managed or inline)</td><td>Role definition (role): Owner, Contributor, Reader…</td><td>Azure: a role is a reusable bundle that can be assigned anywhere.</td></tr>
<tr><td>Attach it to whom, where</td><td>Attach a policy to a user/group/role; resource policies carry a Principal</td><td>Role assignment = who + role + scope</td><td>Azure: "where" (scope) is part of the assignment, not part of the policy body.</td></tr>
<tr><td>A hard block</td><td>Explicit Deny beats every Allow; SCPs in Organizations</td><td>Roles have no Deny; permissions only add up. There are deny assignments, but Azure creates them; you cannot write your own. Your team's blocking tools: remove access, Azure Policy, locks (a lock stops delete/modify of a resource; it is not authorization)</td><td>The spot where AWS learners trip most (see Run 3).</td></tr>
<tr><td>Reach</td><td>The account is the hard boundary; ARNs in a policy</td><td>Management group → subscription → resource group → resource; permissions inherit downward</td><td>Azure: assign once at a higher level and the whole subtree is covered.</td></tr>
<tr><td>Data access</td><td>Same policy, e.g. <code>s3:GetObject</code></td><td>Split: Actions (management) and DataActions (reading/writing data)</td><td>An owner of a vault may still be unable to read a secret (see Run 3).</td></tr>
</tbody></table>
<p>Microsoft's official page compares the two sides under security and identity (link at the end). Remember: AWS IAM is a <em>language for writing rules</em>; Azure RBAC is a <em>table of assignments</em> that places pre-named rules into positions.</p>

<h3>Analogy: key cards in an office building</h3>
<p>Entra ID is the HR department issuing staff badges (lesson 2.1). RBAC is security deciding <em>which badge opens which door</em>. Each setup has three facts: <strong>whose badge</strong> (principal — a person, group, service principal, managed identity), <strong>what kind of work it permits</strong> (role — say "view only", "view and edit"), and <strong>where it opens</strong> (scope — the whole building, one floor, one room). Set at a higher floor, it opens every room on the floors below. If any of the three is missing, there is no permission.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Piece 1</span><span class="lz-t">Principal (who)</span><span class="lz-d">User, group, service principal or managed identity — preferably a group.</span></div>
<div class="lz-step"><span class="lz-k">Piece 2</span><span class="lz-t">Role definition (what)</span><span class="lz-d">The list of allowed actions: Actions, NotActions, DataActions.</span></div>
<div class="lz-step"><span class="lz-k">Piece 3</span><span class="lz-t">Scope (where)</span><span class="lz-d">Management group, subscription, resource group or a single resource.</span></div>
<div class="lz-step"><span class="lz-k">Join</span><span class="lz-t">Role assignment</span><span class="lz-d">The three pieces become one record; Azure checks that record when you call an API.</span></div>
</div>
<p><strong>Scope</strong> is the hardest word for newcomers, yet simple: it is just a path string (met in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">lesson 1.2</a>). A longer path means a narrower reach.</p>

<h3>Scope and inheritance: permissions flow downhill like water</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Management group</span><span class="lz-v">/providers/Microsoft.Management/managementGroups/mg-labflow — a grant here covers every child subscription. A personal account usually has no management group yet; you will meet it at a company. This lesson's lab uses only a resource group.</span></div>
<div class="lz-layer"><span class="lz-k">Subscription</span><span class="lz-v">/subscriptions/&lt;id&gt; — a grant here covers every resource group inside.</span></div>
<div class="lz-layer"><span class="lz-k">Resource group</span><span class="lz-v">…/resourceGroups/rg-labflow-dev — the sensible place for one environment's dev team.</span></div>
<div class="lz-layer"><span class="lz-k">Resource</span><span class="lz-v">…/providers/Microsoft.Web/sites/app-labflow-dev — the narrowest, for special needs like one Key Vault.</span></div>
</div>
<p>Inheritance goes <strong>one way: downward</strong>. Reader at a management group means you can view everything below it; Contributor at one resource group does nothing for its sibling and does not travel up to the subscription. That is why you assign at the lowest level that still works: assigning high is handing out a master key to the whole tree.</p>
<div class="callout ok"><p>For an intern: Azure typically gives Reader or Contributor on <em>one resource group</em> of the customer's tenant — exactly the example at the top. To see what you have, run <code>az role assignment list --assignee &lt;your-email-or-objectId&gt; --all --include-groups --include-inherited -o table</code>. Without <code>--assignee</code> the command lists every assignment in the subscription (not just yours). With <code>--assignee</code> but without <code>--include-groups</code> it returns only assignments made directly to your name; an intern's access arrives through the group <code>labflow-dev</code>, so it would not appear and you could wrongly conclude you have no access at all. <code>--include-inherited</code> adds assignments at parent scopes. Without <code>--all</code> the command looks only at the subscription level (and above), so it misses assignments made on a resource group — exactly where an intern gets access.</p></div>

<h3>Owner, Contributor, Reader — and service-specific roles</h3>
<p>Three "base" roles appear in almost every project. The data below comes from Microsoft's built-in roles page (read 09 Dec 2026):</p>
<table>
<thead><tr><th>Role</th><th>Can do</th><th>Remember</th></tr></thead>
<tbody>
<tr><td>Owner</td><td>Everything, including granting access to others</td><td>Actions is <code>*</code>, no NotActions. The fewer holders the better.</td></tr>
<tr><td>Contributor</td><td>Create, change, delete resources — but NOT grant access</td><td>Actions <code>*</code> except <code>Microsoft.Authorization/*/Write</code>, <code>…/Delete</code> and a few other actions.</td></tr>
<tr><td>Reader</td><td>Read only</td><td>Actions is <code>*/read</code>. Cannot read a Key Vault secret value.</td></tr>
<tr><td>User Access Administrator</td><td>Manage access assignments only</td><td>Has <code>*/read</code> and <code>Microsoft.Authorization/*</code>: cannot create/modify resources, but can read everything and assign access. It is an escalation role (it can grant itself Owner), so a pipeline's service principal should not hold it (matches finding 8 in Run 4).</td></tr>
</tbody></table>
<p>Beside these are hundreds of service roles, far narrower: for example <code>Key Vault Secrets User</code> (read secret values), <code>Storage Blob Data Reader</code> (read blob data), <code>AcrPull</code> / <code>AcrPush</code> (pull / push container images), <code>Website Contributor</code> (manage web apps but not the App Service plan — description "Manage websites, but not web plans" on the built-in roles page, read 09/12/2026). Rule of choice: <strong>narrow service role first, Contributor second, Owner last</strong>. The full list is on the built-in roles page.</p>
<p>A role is just a JSON file. This is the important part of Contributor:</p>
<pre><code class="language-json">{
  "roleName": "Contributor",
  "id": "b24988ac-6180-42a0-ab88-20f7382dd24c",
  "permissions": [{
    "actions": ["*"],
    "notActions": ["Microsoft.Authorization/*/Delete", "Microsoft.Authorization/*/Write", "Microsoft.Authorization/elevateAccess/Action", "…"],
    "dataActions": [],
    "notDataActions": []
  }]
}</code></pre>
<p>Read it: <code>actions</code> is the allowed list (<code>*</code> matches anything), <code>notActions</code> is <em>subtracted</em> from it. Effective = Actions − NotActions. The real file has a few more entries (the Microsoft page read on 09 Dec 2026 lists 11 notActions); above they are shortened with <code>…</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking NotActions is a Deny.</strong> NotActions only means "subtract from this role". If the same person has another assignment (at another scope, through another group) that allows the action, it is still allowed. Microsoft's role definitions page states that NotActions is not a deny rule. Run 3 proves it.</p></div>

<h3>Control plane and data plane: two surfaces</h3>
<p>The <strong>control plane</strong> is managing resources: create a vault, delete a web app, change settings — it goes through Azure Resource Manager (lesson 1.3) and is checked with <code>Actions</code>. The <strong>data plane</strong> is reading and writing the data inside: read a secret value, download a blob — checked with <code>DataActions</code>. They are separate. An Owner of a Key Vault that uses the RBAC model has full management rights but <em>no DataActions</em>, so cannot yet read secrets. (An Owner can assign themselves a role, so "cannot yet" is only an extra step — and it leaves a trace in the logs, see lesson 1.3.)</p>
<p>This is deliberate: people who administer infrastructure need not see the data. AWS gets a similar effect by spelling out <code>kms:Decrypt</code> or <code>secretsmanager:GetSecretValue</code>; Azure makes it a separate field of the role.</p>

<h3>Entra role ≠ Azure role</h3>
<p>Two permission systems with similar names, and beginners (and interviewers) mix them up constantly. An <strong>Azure role</strong> (Owner, Contributor, Reader…) is the RBAC of this lesson and manages <em>Azure resources</em>. An <strong>Entra role</strong> (User Administrator, Global Administrator…) manages <em>the Entra ID directory itself</em>: creating users, groups, app registrations.</p>
<table>
<thead><tr><th>Kind of role</th><th>What it manages</th><th>Where it is assigned</th></tr></thead>
<tbody>
<tr><td>Azure role (Owner, Contributor, Reader)</td><td>Azure resources: VMs, web apps, vaults, resource groups</td><td>At a scope (management group → resource), via Access control (IAM) or <code>az role assignment</code></td></tr>
<tr><td>Entra role (User Administrator, Global Administrator)</td><td>Directory objects: users, groups, app registrations, tenant settings</td><td>At tenant level, in the Microsoft Entra admin center (Roles and administrators)</td></tr>
</tbody></table>
<p>Real consequences: <strong>a Global Administrator has no access to subscriptions by default</strong> — only after the "elevate access" operation does it become User Access Administrator at the root scope. Conversely, <strong>a subscription Owner cannot create users in Entra ID</strong>, because that is an Entra role's job. Intern example: getting into group <code>labflow-dev</code> is done by someone with an Entra role that manages groups; the group being able to edit the dev web app comes from an Azure role assigned on the resource group.</p>

<h3>Step-by-step run 1 — let the CLI state the real syntax</h3>
<p>Before typing commands against a real account, we make Azure CLI 2.93.0 (on the authoring machine) print the real parameters of the three commands we will use. The program only calls <code>--help</code> and touches no account.</p>
<div class="out">azure-cli 2.93.0

$ az role assignment create --help
    --role             [Required] : Role name or id.
    --assignee-object-id          : The assignee's object ID (also known as principal ID). Use this
                                    argument instead of '--assignee' to bypass Microsoft Graph query
                                    in case the logged-in account has no permission or the machine
                                    has no network access to query Microsoft Graph.
    --assignee-principal-type     : Use with --assignee-object-id to avoid errors caused by
                                    propagation latency in Microsoft Graph.  Allowed values:
                                    ForeignGroup, Group, ServicePrincipal, User.
    --scope            [Required] : Scope at which the role assignment or definition applies to,
                                    e.g., /subscriptions/0b1f6471-1bf0-4dda-aec3-111122223333,
                                    /subscriptions/0b1f6471-1bf0-4dda-
                                    aec3-111122223333/resourceGroups/myGroup, or

$ az role assignment list --help
    --all                       : Show all assignments under the current subscription.
    --include-inherited         : Include assignments applied on parent scopes.
    --include-groups            : Include extra assignments to the groups of which the user is a
                                  member (transitively).

$ az role definition create --help
    --role-definition [Required] : Description of a role as JSON, or a path to a file containing a
                                   JSON description.
</div>
<p>Two points to keep: <code>--assignee-object-id</code> with <code>--assignee-principal-type</code> avoids errors when Microsoft Graph has not yet synchronised a freshly created object; and <code>--include-inherited</code> shows permissions inherited from parent scopes — exactly what an intern needs when asking "why can I edit this?". The third flag, <code>--include-groups</code>, adds the assignments of the groups you belong to (transitively); without it, access that arrives through a group does not show up.</p>

<h3>Step-by-step run 2 — read a tree of assignments</h3>
<p>There is no Azure account on the authoring machine, so we use a <strong>simulation</strong>: the program reads the lesson's own files <code>roles.json</code>, <code>tree.json</code>, <code>assignments.json</code> and applies the RBAC documentation's rules (additive, inherit downward, Actions minus NotActions, DataActions kept separate). It <em>ignores</em> deny assignments, ABAC conditions and propagation delay; the role definitions are also shortened. This is not output from real Azure. The tree: group <code>grp-labflow-readers</code> (cuong and an) is Reader at the management group; group <code>grp-labflow-dev</code> (an) is Contributor at the dev resource group; <code>sp-pipeline</code> has Contributor on dev, Key Vault Secrets User only on the dev vault, and a custom "Web Restarter" role on the prod resource group.</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/overview và /role-definitions
Giữ: cộng dồn các gán quyền, kế thừa xuống scope con, Actions trừ NotActions, tách Actions / DataActions, nhóm.
Bỏ qua: deny assignment, điều kiện ABAC, Entra role, độ trễ lan truyền, định nghĩa role rút gọn.

CHO PHÉP  cuong · ctrl · Microsoft.Web/sites/read @ app-labflow-dev
          ← Reader (gán cho grp-labflow-readers tại mg)
TỪ CHỐI   cuong · ctrl · Microsoft.Web/sites/write @ app-labflow-dev
          ← không có gán quyền nào cho phép
CHO PHÉP  an · ctrl · Microsoft.Web/sites/write @ app-labflow-dev
          ← Contributor (gán cho grp-labflow-dev tại rgDev)
TỪ CHỐI   an · ctrl · Microsoft.Web/sites/write @ app-labflow-prod
          ← không có gán quyền nào cho phép
TỪ CHỐI   an · ctrl · Microsoft.Authorization/roleAssignments/write @ rg-labflow-dev
          ← không có gán quyền nào cho phép
TỪ CHỐI   an · data · Microsoft.KeyVault/vaults/secrets/getSecret/action @ kv-labflow-dev
          ← không có gán quyền nào cho phép
CHO PHÉP  sp-pipeline · data · Microsoft.KeyVault/vaults/secrets/getSecret/action @ kv-labflow-dev
          ← Key Vault Secrets User (gán cho sp-pipeline tại kvDev)
TỪ CHỐI   sp-pipeline · data · Microsoft.KeyVault/vaults/secrets/getSecret/action @ kv-labflow-prod
          ← không có gán quyền nào cho phép
CHO PHÉP  sp-pipeline · ctrl · Microsoft.Web/sites/restart/Action @ app-labflow-prod
          ← LabFlow Web Restarter (custom) (gán cho sp-pipeline tại rgProd)
TỪ CHỐI   sp-pipeline · ctrl · Microsoft.Web/sites/delete @ app-labflow-prod
          ← không có gán quyền nào cho phép</div>
<p>Line by line: cuong can read the dev web app through Reader inherited from the management group, but cannot change it. an can change the dev web app through Contributor at the dev resource group, not prod. an also cannot assign roles because Contributor excludes <code>Microsoft.Authorization/*/Write</code>, and cannot read secret values because Contributor has no DataActions. The pipeline reads secrets on the dev vault, not the prod vault; on prod it can restart but not delete. That is least privilege, visible.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Each request is (who, action, resource)</div><div class="lz-nsub">Azure expands "who" into the person plus that person's groups.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Collect assignments on the resource and every parent scope</div><div class="lz-nsub">Management group, subscription, resource group — inherited downward.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">For each: does Actions − NotActions match?</div><div class="lz-nsub">The <code>*</code> matches any string; data-plane actions use DataActions.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">At least one match ⇒ allowed; none ⇒ denied</div><div class="lz-nsub">Roles hold no "Deny"; only a deny assignment created by Azure (if any) can block.</div></div></div>
</div>
<p>This order matches the steps in "How Azure RBAC determines if a user has access" on the overview page; the simulation does only steps 3–4 for ordinary assignments.</p>

<h3>Step-by-step run 3 — adding up, no Deny, and two planes</h3>
<p>The program prints three parts: (1) a "Contributor minus web delete" role plus a normal Contributor at a higher scope; (2) the same rules read the AWS way (Deny wins) and the Azure way; (3) whether an Owner can read a secret. Still a simulation.</p>
<pre><code class="language-javascript">import { evaluate, matchAny } from './lib.mjs';
console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/role-definitions&#92;n');
const act = 'Microsoft.Web/sites/delete';
console.log('Phần 1 — NotActions KHÔNG phải deny: hai gán quyền cho cùng một người, kết quả là phần HỢP');
const one = [{ principal: 'minh', role: 'Contributor-no-web-delete (custom)', scopeKey: 'rgProd' }];
const two = [...one, { principal: 'minh', role: 'Contributor', scopeKey: 'sub' }];
console.log('  chỉ role "trừ xoá web" @ rg-prod        → xoá app prod:', evaluate('minh', act, 'appProd', 'control', one).length ? 'CHO PHÉP' : 'TỪ CHỐI');
console.log('  thêm Contributor thường @ subscription  → xoá app prod:', evaluate('minh', act, 'appProd', 'control', two).length ? 'CHO PHÉP' : 'TỪ CHỐI');
console.log('&#92;nPhần 2 — cùng bộ câu lệnh, hai ngữ nghĩa (AWS: Deny thắng; Azure RBAC: chỉ cộng dồn)');
const stmts = [{ effect: 'Allow', action: '*' }, { effect: 'Deny', action: 'Microsoft.Web/sites/delete' }];
const awsStyle = !stmts.some((s) =&gt; s.effect === 'Deny' &amp;&amp; matchAny([s.action], act)) &amp;&amp; stmts.some((s) =&gt; s.effect === 'Allow' &amp;&amp; matchAny([s.action], act));
console.log('  kiểu AWS IAM (Deny tường minh thắng)    → xoá:', awsStyle ? 'CHO PHÉP' : 'TỪ CHỐI');
// Azure RBAC: role chỉ có Actions/NotActions; dòng "Deny" không có chỗ để đặt, nên chỉ còn role "Allow *" được tính
const azureAllow = evaluate('minh', act, 'appProd', 'control', [{ principal: 'minh', role: 'Allow-all (demo)', scopeKey: 'rgProd' }]);
console.log('  Azure RBAC (role "Allow *", bỏ qua dòng Deny) → xoá:', azureAllow.length ? 'CHO PHÉP' : 'TỪ CHỐI');
console.log('  (muốn chặn: bỏ quyền, Azure Policy hoặc lock — bài 1.5; deny assignment do Azure tạo, bạn không tự viết được)');
console.log('&#92;nPhần 3 — control plane và data plane là hai mặt phẳng khác nhau');
const g = 'Microsoft.KeyVault/vaults/secrets/getSecret/action';
const own = [{ principal: 'lan', role: 'Owner', scopeKey: 'sub' }];
const kvu = [{ principal: 'lan', role: 'Key Vault Secrets User', scopeKey: 'kvDev' }];
console.log('  Owner @ subscription  → đọc giá trị secret (dataAction):', evaluate('lan', g, 'kvDev', 'data', own).length ? 'CHO PHÉP' : 'TỪ CHỐI');
console.log('  Secrets User @ kv-dev → đọc giá trị secret (dataAction):', evaluate('lan', g, 'kvDev', 'data', kvu).length ? 'CHO PHÉP' : 'TỪ CHỐI');
console.log('  Secrets User @ kv-dev → xoá chính vault (control)      :', evaluate('lan', 'Microsoft.KeyVault/vaults/delete', 'kvDev', 'control', kvu).length ? 'CHO PHÉP' : 'TỪ CHỐI');</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/role-definitions

Phần 1 — NotActions KHÔNG phải deny: hai gán quyền cho cùng một người, kết quả là phần HỢP
  chỉ role "trừ xoá web" @ rg-prod        → xoá app prod: TỪ CHỐI
  thêm Contributor thường @ subscription  → xoá app prod: CHO PHÉP

Phần 2 — cùng bộ câu lệnh, hai ngữ nghĩa (AWS: Deny thắng; Azure RBAC: chỉ cộng dồn)
  kiểu AWS IAM (Deny tường minh thắng)    → xoá: TỪ CHỐI
  Azure RBAC (role "Allow *", bỏ qua dòng Deny) → xoá: CHO PHÉP
  (muốn chặn: bỏ quyền, Azure Policy hoặc lock — bài 1.5; deny assignment do Azure tạo, bạn không tự viết được)

Phần 3 — control plane và data plane là hai mặt phẳng khác nhau
  Owner @ subscription  → đọc giá trị secret (dataAction): TỪ CHỐI
  Secrets User @ kv-dev → đọc giá trị secret (dataAction): CHO PHÉP
  Secrets User @ kv-dev → xoá chính vault (control)      : TỪ CHỐI</div>
<p>Part 1 is the trap above, with evidence: the "minus web delete" role alone blocks deletion; add a normal Contributor at the subscription and deletion works, because Azure takes the <em>union</em> of permissions. Part 2 shows what differs from AWS: the Azure line is genuinely computed by <code>evaluate</code> on an "Allow *" role (a role has no place to write a Deny, so the Deny line is ignored). Part 3: an Owner at the subscription cannot read the secret value (on an RBAC vault), while Secrets User can read it but cannot delete the vault.</p>

<h3>Step-by-step run 4 — audit a messy assignment list</h3>
<p>Last part of the simulation: the program reads <code>audit.json</code> (a hypothetical assignment list from a rushed team project) and compares it with Microsoft's best-practices page: at most 3 subscription owners, assign to groups not individuals, and do not give service principals broad rights at broad scope.</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — kiểm danh sách gán quyền theo khuyến nghị trang role-based-access-control/best-practices

Tổng gán quyền: 9
1. Owner ở subscription/management group: 4 người (khuyến nghị tối đa 3): user:cuong, user:an, user:binh, user:chi
2. gán thẳng cho người: user:cuong — Owner @ sub → nên gán cho group
3. gán thẳng cho người: user:an — Owner @ sub → nên gán cho group
4. gán thẳng cho người: user:binh — Owner @ sub → nên gán cho group
5. gán thẳng cho người: user:chi — Owner @ sub → nên gán cho group
6. gán thẳng cho người: user:dung — Contributor @ rgDev → nên gán cho group
7. service principal quyền rộng ở phạm vi rộng: sp-pipeline — Contributor @ mg → thu hẹp xuống resource group/tài nguyên cần dùng
8. service principal quyền rộng ở phạm vi rộng: sp-pipeline-prod — User Access Administrator @ sub → thu hẹp xuống resource group/tài nguyên cần dùng
Số phát hiện: 8</div>
<p>Four Owners is very common in team projects because "just add everyone". The fix: create group <code>labflow-owners</code> (2–3 people), <code>labflow-dev</code> (Contributor at the dev resource group), <code>labflow-readers</code> (Reader), assign once to the group; a new member only needs adding to the group.</p>

<h3>Least privilege for a team project (SWP391)</h3>
<table>
<thead><tr><th>Who</th><th>Role</th><th>Scope</th></tr></thead>
<tbody>
<tr><td>Team leads (2 people)</td><td>Owner (via group)</td><td>The project's resource group, not the subscription</td></tr>
<tr><td>Dev members</td><td>Contributor (via group)</td><td>rg-labflow-dev</td></tr>
<tr><td>Lecturer / viewers</td><td>Reader (via group)</td><td>The project's resource group</td></tr>
<tr><td>Deployment pipeline</td><td>Contributor or Website Contributor</td><td>rg-labflow-dev; a narrower role for prod</td></tr>
<tr><td>App reading secrets</td><td>Key Vault Secrets User</td><td>That vault only (lesson 2.3 will use managed identity)</td></tr>
</tbody></table>
<p>The AWS 1.3 method still holds: start at Reader, on a 403 read the action name in the message, add the narrowest role containing it. Two Azure differences: a freshly added permission may not be effective immediately (there is propagation delay — see RBAC's troubleshooting page; if you were just granted yet still denied, wait a few minutes and retry), and the error names the scope that was denied, so read it closely.</p>

<h3>Practice on your own account (command sequence)</h3>
<p>Needs the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (budget and alerts first, <code>az login</code> done). Resource names carry a suffix you choose so you collide with nobody.</p>
<div class="callout warn"><p><strong>The lab needs Owner</strong> (or User Access Administrator) on your own personal subscription: <code>az role assignment create</code> and <code>az role definition create</code> need <code>Microsoft.Authorization/roleAssignments/write</code> and <code>roleDefinitions/write</code>. If you are only a Contributor, these two commands fail with <code>AuthorizationFailed</code>, and that is itself the lesson (Contributor subtracts <code>Microsoft.Authorization/*/Write</code>): do not panic, read the action name in the error.</p></div>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 2.2 — gán quyền thật trên tài khoản của bạn. Chạy: ./lab.sh &lt;hậu-tố-ngắn&gt;
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab.sh &lt;hậu-tố-ngắn, ví dụ cuong01&gt;}"
rg="rg-labflow-rbac-$suffix"
sub=$(az account show --query id -o tsv)

az group create --name "$rg" --location southeastasia --tags owner=cuong env=lab cost=labflow-lab
rg_id=$(az group show --name "$rg" --query id -o tsv)

gid=$(az ad group create --display-name "labflow-rbac-readers-$suffix" &#92;
  --mail-nickname "labflow-rbac-readers-$suffix" --query id -o tsv)

# 1) Reader cho NHÓM, ở phạm vi resource group
az role assignment create --assignee-object-id "$gid" --assignee-principal-type Group &#92;
  --role Reader --scope "$rg_id"

# 2) xem: gán quyền nằm ở đâu, kế thừa gì
az role assignment list --scope "$rg_id" --include-inherited &#92;
  --query "[].{role:roleDefinitionName, principalType:principalType, scope:scope}" -o table

# 3) role tuỳ chỉnh: thay SUBSCRIPTION_ID trong tệp mẫu rồi tạo
sed "s|SUBSCRIPTION_ID|$sub|" role-restarter.json &gt; "role-restarter-$suffix.json"
az role definition create --role-definition "role-restarter-$suffix.json"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the first command creates a resource group with three tags; <code>az ad group create</code> prints a GUID, the group's object id; the assignment command returns a JSON object whose <code>roleDefinitionName</code> is Reader and whose <code>scope</code> is the resource group path; the <code>list</code> table has a Reader row with <code>principalType</code> Group (and, depending on the tenant, extra rows inherited from parent scopes, for example your own Owner at the subscription — normal); the role-creation command returns JSON named "LabFlow Web Restarter". <strong>Done when:</strong> the table has one Reader row with <code>principalType</code> Group and your resource group as scope (other inherited rows are normal), and <code>az role definition list --name "LabFlow Web Restarter" --custom-role-only true</code> returns the role you just made. If your account may not create groups in Entra ID, <code>az ad group create</code> reports missing permission — a real lesson about company tenants: you use a group that already exists.</p></div>
<p>The custom role used in the lab is this small file; read <code>AssignableScopes</code> closely — the role can only be assigned at the scopes listed there:</p>
<pre><code class="language-json">{
  "Name": "LabFlow Web Restarter",
  "IsCustom": true,
  "Description": "Xem và khởi động lại App Service của LabFlow, không làm gì khác.",
  "Actions": [
    "Microsoft.Web/sites/read",
    "Microsoft.Web/sites/restart/Action"
  ],
  "NotActions": [],
  "DataActions": [],
  "NotDataActions": [],
  "AssignableScopes": ["/subscriptions/SUBSCRIPTION_ID"]
}</code></pre>
<p>Cleanup. Note that deleting the resource group does <em>not</em> delete the custom role (it lives at the subscription) nor the Entra ID group (it lives in the tenant):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 2.2: resource group (kéo theo các gán quyền nằm trong nó) + role tuỳ chỉnh + nhóm Entra
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-don.sh &lt;hậu-tố-ngắn&gt;}"
az group delete --name "rg-labflow-rbac-$suffix" --yes --no-wait
az role definition delete --name "LabFlow Web Restarter" --custom-role-only true
az ad group delete --group "labflow-rbac-readers-$suffix"
rm -f "role-restarter-$suffix.json"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az group delete --no-wait</code> returns at once; minutes later <code>az group exists --name rg-labflow-rbac-&lt;suffix&gt;</code> prints <code>false</code>; the other two commands print no error. <strong>Done when:</strong> <code>az role definition list --name "LabFlow Web Restarter" --custom-role-only true</code> returns an empty list.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — one resource-group delete is enough cleanup.</strong> Custom roles and Entra ID groups live outside the resource group, so after several labs you can leave a pile of orphan roles and groups in the tenant. Custom roles cost nothing, but a company tenant has a limit on custom roles and someone else will have to read yours.</p></div>

<h3>What if… and the attacker's corner</h3>
<ul>
<li><strong>What if the whole team is Owner?</strong> One compromised account lets an attacker grant itself more access, create a backup account, delete logs. Contributor cannot do that because it excludes <code>Microsoft.Authorization/*/Write</code> — that gap is the difference between Owner and Contributor. Microsoft recommends at most 3 subscription owners.</li>
<li><strong>What if someone is Contributor on a Key Vault?</strong> With an RBAC-model vault, Contributor has no DataActions so cannot read secrets. But a vault in the older access-policy mode lets Contributor edit the access policy itself, i.e. grant itself read access (Key Vault rbac-guide page, read 09/12/2026: a Contributor on the control plane "can grant themselves access to the data plane by setting a Key Vault access policy"); so choose the RBAC model when creating a vault (covered properly in the Key Vault lesson).</li>
<li><strong>What if an Entra ID Global Administrator must manage every subscription?</strong> (Global Administrator is an Entra role; see "Entra role ≠ Azure role".) An "elevate access" operation lifts that person to User Access Administrator at the root scope; Microsoft's elevate-access page describes it. Treat it as a fire door: remove it after use.</li>
<li><strong>What if you assign to individuals and one leaves?</strong> The permission stays until someone remembers. With a group, removing them from the group is enough. Microsoft also lists a maximum number of role assignments per subscription as a real limit (5,000, per the limits page read on 09 Dec 2026) — assigning per person hits the ceiling sooner.</li>
</ul>
<p><strong>A real incident, linked to AWS.</strong> AWS learners already know the story of leaked access keys. The Codecov case (Codecov's official security-update page, updated 15/04/2021): the Bash Uploader script was modified to send CI environment variables — where secrets live — out, and customers had to rotate every CI secret. That page says nothing about Azure; the Azure part is reasoning to show where RBAC comes in. If the stolen secret belonged to a pipeline service principal holding Contributor at a management group, whoever holds it can do everything Contributor can across the whole tree of subscriptions below: leaked means the whole tree lost. The same secret, if the service principal only had Contributor on one dev resource group, has a blast radius of just that resource group. Prevention: the narrowest scope that works, no User Access Administrator for pipelines, prefer identities without long-lived secrets (lesson 2.3 and chapter 9), and rotate secrets at once when you suspect a leak.</p>
<p>Identity incidents at Microsoft itself (Storm-0558, Midnight Blizzard) come in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">lesson 2.4</a>; there you see that correct authorization is not enough if a token-signing key is stolen or a test account has no MFA.</p>

<h3>cuongthai.com: does one VPS + scripts need RBAC?</h3>
<p>At cuongthai.com "permission" today means: who holds an SSH key to the VPS and who can read the <code>.env</code> file on it — two levels, everything or nothing. For one operator that is enough and very simple. RBAC pays off with <em>many people and many environments</em>: dev edits only dev, the pipeline deploys only to the right place, an intern only views. If cuongthai.com gained collaborators, the question "may this person touch prod?" is when the role + scope model earns its keep.</p>

<h3>How it works at a company</h3>
<ul>
<li>Permissions go to <strong>groups</strong>, not individuals; people join or leave via groups (often managed by the identity team — you request membership).</li>
<li>Narrow scope: a resource group per environment (<code>rg-…-dev</code>, <code>rg-…-prod</code>); interns usually get only Reader on prod.</li>
<li>Pipelines use a service principal or managed identity with a narrow role, never a person's account; lesson 2.3 and chapter 9 show how to drop secrets entirely.</li>
<li>Owner is rare, usually through PIM (Privileged Identity Management — time-limited, approved elevation), not standing.</li>
<li>Azure Policy blocks bad configuration (lesson 1.5), tags carry owner/environment/cost (lesson 1.2), and the Activity log records who assigned what when (lesson 1.3).</li>
<li>Intern's first week: given Reader or Contributor on one resource group; the first thing to do is run <code>az role assignment list --assignee &lt;your-email&gt; --all --include-groups --include-inherited -o table</code> to learn what you have (through groups and inherited), before clicking anything.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1 (intern). What is Azure RBAC? What does a role assignment contain?</strong> Sample: RBAC grants permissions by role; an assignment has a principal (who), a role definition (what) and a scope (where). Follow-up: "Which scope levels exist?" — management group, subscription, resource group, resource; inherited downward. Common mistake: saying "RBAC is Entra ID" — Entra authenticates, RBAC authorizes.</p>
<p><strong>2 (intern/fresher). How do Owner, Contributor and Reader differ?</strong> Sample: Owner does everything and can grant access; Contributor creates/changes/deletes resources but cannot grant access; Reader only reads. Follow-up: "Why can't Contributor grant access?" — its notActions contains <code>Microsoft.Authorization/*/Write</code>. Mistake: "Contributor is nearly Owner" — missing the privilege-escalation gap.</p>
<p><strong>3 (1–2 years). How does Azure RBAC differ from AWS IAM?</strong> Sample: IAM writes Allow/Deny rules in JSON policies, Deny wins, SCPs in Organizations; RBAC assigns named roles at a scope, only adds up, has no Deny in roles, and inherits along the scope tree. Follow-up: "How do you block an action?" — remove the permission, Azure Policy or a lock (a lock only stops delete/modify; it is not authorization); deny assignments exist but Azure creates them (for example deployment stacks) and they are read-only to users, so you cannot write your own. Mistake: calling NotActions a Deny.</p>
<p><strong>4 (1–2 years). Is a Global Administrator an Owner?</strong> Sample: No. Global Administrator is an Entra role (manages users, groups, apps, tenant settings); Owner is an Azure role (manages resources and access at a scope). A Global Administrator has no access to subscriptions by default; only after "elevate access" does it become User Access Administrator at the root scope (and it should be removed afterwards); a subscription Owner likewise cannot create users in Entra. Follow-up: "So who creates the group for the dev team?" — someone with a suitable Entra role, or an ordinary user if the tenant allows it. Mistake: treating the two kinds of role as one.</p>
<p><strong>5 (3+ years). A pipeline must deploy to App Service and read a Key Vault secret; design the permissions.</strong> Sample: a managed identity or a federated service principal, Website Contributor (or Contributor) on the app's resource group, Key Vault Secrets User on that vault only; separate dev/prod identities; groups for people, PIM for Owner. Follow-up: "Why not Contributor at the subscription?" — blast radius if the identity leaks. Mistake: granting Owner "to be safe".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/azd-2-2-rbac/02-rbac-eval.mjs</code> (if you have a working folder like the lesson's; otherwise read the output above) and find the line explaining why an cannot assign roles.</li>
<li>Edit <code>audit.json</code>: turn four Owners into two, move <code>user:dung</code> into a group; re-run <code>04-kiem-quyen.mjs</code> and count how many findings disappear.</li>
<li>On your own account, run <code>lab.sh</code> then <code>lab-don.sh</code>; write down in your notebook the scope path of the Reader assignment.</li>
<li>Write three lines: for your team project, who is Owner, who is Contributor, who is Reader, at which scope.</li>
</ol><p><strong>Done when:</strong> you can answer "why can an change the dev web app but not the prod one" in one sentence containing all three pieces (who, role, scope), and <code>az role definition list --name "LabFlow Web Restarter" --custom-role-only true</code> returns an empty list after cleanup.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">RBAC (role-based access control)</span><span class="v">Granting permissions by assigning a role to a principal at a scope.</span></div>
<div class="kv"><span class="k">Role definition</span><span class="v">A JSON file listing allowed and subtracted actions.</span></div>
<div class="kv"><span class="k">Role assignment</span><span class="v">The record joining principal + role + scope.</span></div>
<div class="kv"><span class="k">Scope</span><span class="v">A path saying where a permission applies; inherited downward.</span></div>
<div class="kv"><span class="k">NotActions</span><span class="v">What is subtracted from a role's Actions; not a Deny.</span></div>
<div class="kv"><span class="k">DataActions</span><span class="v">Permissions to read/write data inside a resource, separate from Actions.</span></div>
<div class="kv"><span class="k">Deny assignment</span><span class="v">A separate blocking mechanism, created and managed by Azure (for example deployment stacks); users cannot create their own.</span></div>
<div class="kv"><span class="k">PIM (Privileged Identity Management)</span><span class="v">Time-limited, approved roles instead of standing access.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A role assignment = principal + role + scope; missing any piece means no permission.</li>
<li>Permissions granted high flow down to every level below, never up; assign at the lowest level that works.</li>
<li>Owner does everything; Contributor cannot grant access; Reader only reads; prefer narrow service roles.</li>
<li>Azure RBAC adds up with no Deny in roles; NotActions only subtracts, it does not block.</li>
<li>Actions (management) and DataActions (data) are separate: managing a vault does not mean reading its secrets.</li>
<li>Assign to groups, keep few Owners, use PIM, and clean up orphan roles/groups after labs.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure RBAC overview</span><span class="lc-sub">Role assignment, scope, and the steps Azure takes to check access.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/role-definitions" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Understand role definitions</span><span class="lc-sub">Actions, NotActions, DataActions, AssignableScopes — and why NotActions is not a Deny.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/built-in-roles" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Azure built-in roles</span><span class="lc-sub">The full list of ready-made roles so you can pick the narrowest one.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/elevate-access-global-admin" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Elevate access for a Global Administrator</span><span class="lc-sub">The fire door for when you must manage every subscription in the tenant.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">Official page on the modified Bash Uploader script that exposed CI secrets — to picture the blast radius of a pipeline identity.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/security-identity" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals — security and identity</span><span class="lc-sub">Microsoft's official comparison of AWS IAM with Azure's identity services.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Phân quyền</span>
<h2>Azure RBAC là ba mảnh ghép — AI, được làm GÌ, Ở ĐÂU — và quyền chảy từ trên xuống</h2>
<div class="callout warn"><p>⚠️ <strong>Đính chính video.</strong> Video chưa được dựng lại. Phần chữ của bài đã đúng; chỗ nào hai bên khác nhau thì tin phần chữ.</p><ul><li><strong>Phút 4:37 · 9:57</strong>, video nói: xem quyền của mình bằng <code>assignee</code>, <code>include-groups</code>, <code>include-inherited</code>.<br><strong>Đúng là:</strong> phải thêm <code>--all</code>. Thiếu nó, lệnh bỏ sót quyền gán ở resource group, đúng trường hợp của thực tập sinh.</li></ul></div>
<p class="lead">Bài 2.1 cho bạn biết ai đang đứng sau một yêu cầu (Entra ID xác thực). Bài này trả lời câu tiếp theo: người đó được làm gì với tài nguyên nào? Học xong bạn đọc được một gán quyền (role assignment), biết quyền gán ở management group chảy xuống tận từng tài nguyên, phân biệt Owner/Contributor/Reader với role của từng dịch vụ, hiểu vì sao Azure không có "Deny" như IAM của AWS, và gán được quyền tối thiểu cho đồ án nhóm.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-2-2-rbac/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-2-2-rbac/</code> rồi gõ.</p></div>

<h3>Một ngày thứ Năm trong tuần OJT (tình huống giả định)</h3>
<p>Anh lead nhắn: "Em được thêm vào group <code>labflow-dev</code> rồi, vào portal restart con web dev giúp anh." Bạn vào portal, mở App Service dev, bấm Restart — được. Bạn sang con web <code>prod</code> bấm thử — hiện "không có quyền thực hiện hành động này". Bạn không hỏng gì: đó chính là Azure RBAC làm đúng việc. Anh lead giải thích: group của bạn có quyền ở resource group dev, không có gì ở resource group prod. Bài này giúp bạn tự nhìn ra điều đó, không cần hỏi.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-2-doc-policy">AWS 1.2 — Đọc và viết policy IAM bằng JSON</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-3-toi-thieu">AWS 1.3 — Quyền tối thiểu trong thực tế</a>: AWS cấp quyền bằng policy JSON (Effect, Action, Resource), mặc định từ chối, Deny tường minh luôn thắng, và phương pháp "bắt đầu từ 0, đọc lỗi, thêm một dòng". Bài này không dạy lại các ý đó — chỉ chỉ ra Azure làm khác ở đâu.</p></div>
<p>Còn "ai" là ai (user, group, service principal) thì xem <a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">bài 2.1</a>.</p>

<h3>Bảng đối chiếu AWS ↔ Azure cho phân quyền</h3>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS IAM</th><th>Azure RBAC</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Một "bộ quyền" đặt tên sẵn</td><td>Policy (managed hoặc inline)</td><td>Role definition (role): Owner, Contributor, Reader…</td><td>Azure: role là bộ quyền dùng lại được, gán ở đâu cũng được.</td></tr>
<tr><td>Gắn quyền cho ai, ở đâu</td><td>Attach policy vào user/group/role; policy theo tài nguyên có Principal</td><td>Role assignment = ai + role + scope</td><td>Azure: "ở đâu" (scope) là một phần của gán quyền, không nằm trong nội dung policy.</td></tr>
<tr><td>Chặn dứt khoát</td><td>Deny tường minh thắng mọi Allow; SCP ở Organizations</td><td>Role không có Deny; chỉ cộng dồn. Có deny assignment nhưng do Azure tạo, bạn không tự viết được. Công cụ chặn của đội bạn: bỏ quyền, Azure Policy, lock (lock chặn xoá/sửa tài nguyên, không phải phân quyền)</td><td>Đây là chỗ người học AWS hay vấp nhất (xem Chạy thử 3).</td></tr>
<tr><td>Phạm vi</td><td>Tài khoản là ranh giới cứng; ARN trong policy</td><td>Management group → subscription → resource group → tài nguyên; quyền kế thừa xuống</td><td>Azure: gán một lần ở tầng trên, phủ cả cây bên dưới.</td></tr>
<tr><td>Quyền dữ liệu</td><td>Cùng một policy, ví dụ <code>s3:GetObject</code></td><td>Tách: Actions (quản lý) và DataActions (đọc ghi dữ liệu)</td><td>Owner của vault vẫn có thể không đọc được secret (xem Chạy thử 3).</td></tr>
</tbody></table>
<p>Trang chính thức của Microsoft đối chiếu hai bên ở mục bảo mật và danh tính (link ở cuối bài). Điều cần nhớ: IAM của AWS là một <em>ngôn ngữ viết luật</em>; Azure RBAC là <em>bảng gán</em> ghép sẵn các luật đã đặt tên vào vị trí.</p>

<h3>Liên tưởng: thẻ từ mở cửa toà nhà</h3>
<p>Entra ID là phòng nhân sự cấp thẻ nhân viên (bài 2.1). RBAC là việc bảo vệ <em>cài thẻ nào mở được cửa nào</em>. Mỗi lần cài gồm ba thông tin: <strong>thẻ của ai</strong> (principal — người, group, service principal, managed identity), <strong>thẻ đó mở được loại việc gì</strong> (role — ví dụ "chỉ xem", "xem và sửa"), và <strong>mở ở đâu</strong> (scope — cả toà, một tầng, hay một phòng). Cài ở tầng trên thì mở được mọi phòng của tầng dưới. Không có thông tin nào trong ba thì không có quyền.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Mảnh 1</span><span class="lz-t">Principal (ai)</span><span class="lz-d">User, group, service principal hoặc managed identity — nên là group.</span></div>
<div class="lz-step"><span class="lz-k">Mảnh 2</span><span class="lz-t">Role definition (làm gì)</span><span class="lz-d">Danh sách hành động được phép: Actions, NotActions, DataActions.</span></div>
<div class="lz-step"><span class="lz-k">Mảnh 3</span><span class="lz-t">Scope (ở đâu)</span><span class="lz-d">Management group, subscription, resource group hoặc một tài nguyên.</span></div>
<div class="lz-step"><span class="lz-k">Ghép</span><span class="lz-t">Role assignment</span><span class="lz-d">Ba mảnh ghép lại thành một bản ghi; Azure chỉ kiểm bản ghi này khi bạn gọi API.</span></div>
</div>
<p><strong>Scope</strong> là chữ khó nhất với người mới, nhưng đơn giản: nó chỉ là một đường dẫn dạng chuỗi (đã gặp ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">bài 1.2</a>). Đường dẫn dài hơn = phạm vi hẹp hơn.</p>

<h3>Phạm vi và kế thừa: quyền chảy xuống như nước</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Management group</span><span class="lz-v">/providers/Microsoft.Management/managementGroups/mg-labflow — gán ở đây phủ mọi subscription con. Tài khoản cá nhân thường chưa có management group; ở công ty bạn sẽ gặp. Lab của bài chỉ dùng resource group.</span></div>
<div class="lz-layer"><span class="lz-k">Subscription</span><span class="lz-v">/subscriptions/&lt;id&gt; — gán ở đây phủ mọi resource group trong subscription.</span></div>
<div class="lz-layer"><span class="lz-k">Resource group</span><span class="lz-v">…/resourceGroups/rg-labflow-dev — vị trí hợp lý nhất cho nhóm dev của một môi trường.</span></div>
<div class="lz-layer"><span class="lz-k">Tài nguyên</span><span class="lz-v">…/providers/Microsoft.Web/sites/app-labflow-dev — hẹp nhất, dùng cho nhu cầu riêng như một Key Vault.</span></div>
</div>
<p>Quy tắc kế thừa chỉ có một chiều: <strong>từ trên xuống</strong>. Gán Reader ở management group thì xem được mọi thứ phía dưới; gán Contributor ở một resource group thì không ảnh hưởng gì tới resource group bên cạnh, cũng không đi ngược lên subscription. Đây là lý do nên gán ở tầng thấp nhất còn đủ dùng: gán ở tầng cao là "đưa chìa khoá tổng" cho cả cây.</p>
<div class="callout ok"><p>Với intern: Azure thường cho Reader hoặc Contributor ở <em>một resource group</em> của tenant khách hàng — đúng ví dụ ở đầu bài. Muốn biết mình có gì, chạy <code>az role assignment list --assignee &lt;email-hoặc-objectId của bạn&gt; --all --include-groups --include-inherited -o table</code>. Thiếu <code>--assignee</code>, lệnh liệt kê mọi gán quyền trong subscription (không phải của riêng bạn). Có <code>--assignee</code> mà thiếu <code>--include-groups</code>, lệnh chỉ trả các gán quyền gán thẳng cho tên bạn; quyền của intern đến qua group <code>labflow-dev</code> nên sẽ không hiện, và bạn dễ kết luận nhầm là mình chẳng có quyền gì. <code>--include-inherited</code> thêm các gán quyền ở scope cha. Thiếu <code>--all</code>, lệnh chỉ xét mức subscription (và cao hơn) nên bỏ sót quyền gán ở resource group — đúng chỗ intern được cấp quyền.</p></div>

<h3>Owner, Contributor, Reader — và role của từng dịch vụ</h3>
<p>Ba role "nền" gần như dự án nào cũng gặp. Số liệu dưới đây lấy từ trang built-in roles của Microsoft (đọc 09/12/2026):</p>
<table>
<thead><tr><th>Role</th><th>Làm được</th><th>Điểm cần nhớ</th></tr></thead>
<tbody>
<tr><td>Owner (chủ)</td><td>Mọi thứ, kể cả gán quyền cho người khác</td><td>Actions là <code>*</code>, không có NotActions. Càng ít người giữ càng tốt.</td></tr>
<tr><td>Contributor (người đóng góp)</td><td>Tạo, sửa, xoá tài nguyên — nhưng KHÔNG gán quyền</td><td>Actions <code>*</code> trừ <code>Microsoft.Authorization/*/Write</code>, <code>…/Delete</code> và một số hành động khác.</td></tr>
<tr><td>Reader (người xem)</td><td>Chỉ đọc</td><td>Actions là <code>*/read</code>. Không đọc được giá trị secret của Key Vault.</td></tr>
<tr><td>User Access Administrator</td><td>Chỉ quản lý gán quyền</td><td>Có <code>*/read</code> và <code>Microsoft.Authorization/*</code>: không tạo/sửa tài nguyên, nhưng đọc được mọi thứ và gán quyền được. Đây là role nâng quyền (tự gán Owner cho mình được), nên service principal của pipeline không nên giữ (khớp phát hiện 8 ở Chạy thử 4).</td></tr>
</tbody></table>
<p>Bên cạnh đó có hàng trăm role theo dịch vụ, hẹp hơn nhiều: ví dụ <code>Key Vault Secrets User</code> (đọc giá trị secret), <code>Storage Blob Data Reader</code> (đọc dữ liệu blob), <code>AcrPull</code> / <code>AcrPush</code> (kéo / đẩy ảnh container), <code>Website Contributor</code> (quản lý web app nhưng không quản lý App Service plan — mô tả "Manage websites, but not web plans" trên trang built-in roles, đọc 09/12/2026). Quy tắc chọn: <strong>role dịch vụ hẹp trước, Contributor sau, Owner cuối cùng</strong>. Danh sách đầy đủ ở trang built-in roles.</p>
<p>Một role chỉ là một tệp JSON. Đây là phần quan trọng nhất của Contributor:</p>
<pre><code class="language-json">{
  "roleName": "Contributor",
  "id": "b24988ac-6180-42a0-ab88-20f7382dd24c",
  "permissions": [{
    "actions": ["*"],
    "notActions": ["Microsoft.Authorization/*/Delete", "Microsoft.Authorization/*/Write", "Microsoft.Authorization/elevateAccess/Action", "…"],
    "dataActions": [],
    "notDataActions": []
  }]
}</code></pre>
<p>Hãy đọc: <code>actions</code> là danh sách được phép (dấu <code>*</code> khớp mọi thứ), <code>notActions</code> bị <em>trừ</em> khỏi danh sách đó. Hiệu lực = Actions − NotActions. Tệp thật còn thêm vài mục nữa (bản Microsoft đọc ngày 09/12/2026 liệt kê 11 mục notActions); ở trên mình rút gọn bằng dấu <code>…</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng NotActions là Deny.</strong> NotActions chỉ là "trừ ra khỏi role này". Nếu cùng người đó còn một gán quyền khác (ở scope khác, qua group khác) cho phép hành động đó thì hành động vẫn được phép. Trang role definitions của Microsoft ghi rõ: NotActions không phải quy tắc từ chối. Chạy thử 3 chứng minh điều này.</p></div>

<h3>Control plane và data plane: hai mặt phẳng</h3>
<p><strong>Control plane</strong> (mặt phẳng điều khiển) là việc quản lý tài nguyên: tạo vault, xoá web app, đổi cấu hình — đi qua Azure Resource Manager (bài 1.3), kiểm bằng <code>Actions</code>. <strong>Data plane</strong> (mặt phẳng dữ liệu) là việc đọc ghi dữ liệu bên trong: đọc giá trị secret, tải một blob — kiểm bằng <code>DataActions</code>. Hai thứ này tách nhau. Owner của một Key Vault dùng mô hình RBAC có toàn quyền quản lý vault nhưng <em>không có DataActions</em> nào, nên chưa đọc được secret. (Owner gán được role cho chính mình, nên "chưa đọc được" chỉ là một bước thêm — và để lại dấu vết trong log, xem bài 1.3.)</p>
<p>Mô hình như thế là có chủ ý: người quản trị hạ tầng không nhất thiết được xem dữ liệu. AWS cho điều tương tự bằng cách viết rõ <code>kms:Decrypt</code> hay <code>secretsmanager:GetSecretValue</code>; Azure đưa nó thành một trường riêng của role.</p>

<h3>Entra role ≠ Azure role</h3>
<p>Hai hệ phân quyền có tên gần giống nhau, và người mới (cả người phỏng vấn) rất hay nhầm. <strong>Azure role</strong> (Owner, Contributor, Reader…) là RBAC của bài này, quản lý <em>tài nguyên Azure</em>. <strong>Entra role</strong> (User Administrator, Global Administrator…) quản lý <em>chính thư mục Entra ID</em>: tạo user, group, đăng ký ứng dụng.</p>
<table>
<thead><tr><th>Loại role</th><th>Quản lý cái gì</th><th>Gán ở đâu</th></tr></thead>
<tbody>
<tr><td>Azure role (Owner, Contributor, Reader)</td><td>Tài nguyên Azure: VM, web app, vault, resource group</td><td>Tại một scope (management group → tài nguyên), qua Access control (IAM) hoặc <code>az role assignment</code></td></tr>
<tr><td>Entra role (User Administrator, Global Administrator)</td><td>Đối tượng trong thư mục: user, group, app registration, cấu hình tenant</td><td>Ở cấp tenant, trong Microsoft Entra admin center (Roles and administrators)</td></tr>
</tbody></table>
<p>Hậu quả thật: <strong>Global Administrator không tự có quyền trên subscription</strong> — chỉ sau thao tác "elevate access" mới được User Access Administrator ở scope gốc. Ngược lại, <strong>Owner của subscription không tạo được user trong Entra ID</strong>, vì đó là việc của Entra role. Ví dụ với intern: bạn xin vào group <code>labflow-dev</code> là chuyện của người có Entra role quản group; còn việc group đó sửa được web dev là chuyện của Azure role gán ở resource group.</p>

<h3>Chạy thử từng bước 1 — để CLI nói cú pháp thật</h3>
<p>Trước khi gõ lệnh lên tài khoản thật, ta cho Azure CLI 2.93.0 (máy soạn bài) in tham số thật của ba lệnh sẽ dùng. Chương trình này chỉ gọi <code>--help</code>, không chạm tài khoản nào.</p>
<div class="out">azure-cli 2.93.0

$ az role assignment create --help
    --role             [Required] : Role name or id.
    --assignee-object-id          : The assignee's object ID (also known as principal ID). Use this
                                    argument instead of '--assignee' to bypass Microsoft Graph query
                                    in case the logged-in account has no permission or the machine
                                    has no network access to query Microsoft Graph.
    --assignee-principal-type     : Use with --assignee-object-id to avoid errors caused by
                                    propagation latency in Microsoft Graph.  Allowed values:
                                    ForeignGroup, Group, ServicePrincipal, User.
    --scope            [Required] : Scope at which the role assignment or definition applies to,
                                    e.g., /subscriptions/0b1f6471-1bf0-4dda-aec3-111122223333,
                                    /subscriptions/0b1f6471-1bf0-4dda-
                                    aec3-111122223333/resourceGroups/myGroup, or

$ az role assignment list --help
    --all                       : Show all assignments under the current subscription.
    --include-inherited         : Include assignments applied on parent scopes.
    --include-groups            : Include extra assignments to the groups of which the user is a
                                  member (transitively).

$ az role definition create --help
    --role-definition [Required] : Description of a role as JSON, or a path to a file containing a
                                   JSON description.
</div>
<p>Hai điểm đáng nhớ: <code>--assignee-object-id</code> kèm <code>--assignee-principal-type</code> giúp tránh lỗi khi Microsoft Graph chưa kịp đồng bộ đối tượng vừa tạo; và <code>--include-inherited</code> cho thấy cả quyền thừa hưởng từ scope cha — đúng thứ intern cần khi hỏi "tại sao tôi sửa được cái này?". Cờ thứ ba, <code>--include-groups</code>, thêm các gán quyền của những group bạn là thành viên (kể cả group lồng nhau); thiếu nó thì quyền đến qua group không hiện ra.</p>

<h3>Chạy thử từng bước 2 — đọc một cây gán quyền</h3>
<p>Không có tài khoản Azure ở máy soạn, nên ta dùng <strong>mô phỏng</strong>: chương trình đọc chính các tệp <code>roles.json</code>, <code>tree.json</code>, <code>assignments.json</code> của bài, rồi áp quy tắc của tài liệu RBAC (cộng dồn, kế thừa xuống, Actions trừ NotActions, tách DataActions). Nó <em>bỏ qua</em> deny assignment, điều kiện ABAC và độ trễ lan truyền; định nghĩa role cũng đã rút gọn. Đây không phải output của Azure thật. Cây ở đây: group <code>grp-labflow-readers</code> (có cuong và an) là Reader ở management group; group <code>grp-labflow-dev</code> (có an) là Contributor ở resource group dev; <code>sp-pipeline</code> có Contributor ở dev, Key Vault Secrets User chỉ ở vault dev, và một role tuỳ chỉnh "Web Restarter" ở resource group prod.</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/overview và /role-definitions
Giữ: cộng dồn các gán quyền, kế thừa xuống scope con, Actions trừ NotActions, tách Actions / DataActions, nhóm.
Bỏ qua: deny assignment, điều kiện ABAC, Entra role, độ trễ lan truyền, định nghĩa role rút gọn.

CHO PHÉP  cuong · ctrl · Microsoft.Web/sites/read @ app-labflow-dev
          ← Reader (gán cho grp-labflow-readers tại mg)
TỪ CHỐI   cuong · ctrl · Microsoft.Web/sites/write @ app-labflow-dev
          ← không có gán quyền nào cho phép
CHO PHÉP  an · ctrl · Microsoft.Web/sites/write @ app-labflow-dev
          ← Contributor (gán cho grp-labflow-dev tại rgDev)
TỪ CHỐI   an · ctrl · Microsoft.Web/sites/write @ app-labflow-prod
          ← không có gán quyền nào cho phép
TỪ CHỐI   an · ctrl · Microsoft.Authorization/roleAssignments/write @ rg-labflow-dev
          ← không có gán quyền nào cho phép
TỪ CHỐI   an · data · Microsoft.KeyVault/vaults/secrets/getSecret/action @ kv-labflow-dev
          ← không có gán quyền nào cho phép
CHO PHÉP  sp-pipeline · data · Microsoft.KeyVault/vaults/secrets/getSecret/action @ kv-labflow-dev
          ← Key Vault Secrets User (gán cho sp-pipeline tại kvDev)
TỪ CHỐI   sp-pipeline · data · Microsoft.KeyVault/vaults/secrets/getSecret/action @ kv-labflow-prod
          ← không có gán quyền nào cho phép
CHO PHÉP  sp-pipeline · ctrl · Microsoft.Web/sites/restart/Action @ app-labflow-prod
          ← LabFlow Web Restarter (custom) (gán cho sp-pipeline tại rgProd)
TỪ CHỐI   sp-pipeline · ctrl · Microsoft.Web/sites/delete @ app-labflow-prod
          ← không có gán quyền nào cho phép</div>
<p>Đọc từng dòng: cuong đọc được web dev nhờ Reader thừa hưởng từ management group, nhưng không sửa được. an sửa được web dev nhờ Contributor ở resource group dev, sang prod thì không. an cũng không gán quyền được vì Contributor trừ <code>Microsoft.Authorization/*/Write</code>, và không đọc được giá trị secret vì Contributor không có DataActions. Pipeline đọc secret ở vault dev nhưng không đọc ở vault prod; ở prod nó chỉ restart được, không xoá được. Đó chính là quyền tối thiểu nhìn bằng mắt.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi request có (ai, hành động, tài nguyên)</div><div class="lz-nsub">Azure mở rộng "ai" thành người cộng các group của người đó.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lấy mọi gán quyền ở tài nguyên và các scope cha</div><div class="lz-nsub">Management group, subscription, resource group — thừa hưởng xuống.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Với mỗi gán: Actions − NotActions có khớp không?</div><div class="lz-nsub">Dấu <code>*</code> khớp mọi chuỗi; hành động data plane dùng DataActions.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Có ít nhất một gán khớp ⇒ được; không có ⇒ từ chối</div><div class="lz-nsub">Không có "Deny" trong role; deny assignment do Azure tạo (nếu có) mới chặn được.</div></div></div>
</div>
<p>Trình tự này tương ứng các bước trong phần "How Azure RBAC determines if a user has access" của trang overview; mô phỏng chỉ làm các bước 3–4 cho gán quyền thường.</p>

<h3>Chạy thử từng bước 3 — cộng dồn, không có Deny, và hai mặt phẳng</h3>
<p>Chương trình dưới in ba phần: (1) một role "Contributor trừ xoá web" kèm một Contributor thường ở scope cao hơn; (2) cùng bộ luật đọc theo kiểu AWS (Deny thắng) và kiểu Azure; (3) Owner có đọc được secret không. Vẫn là mô phỏng.</p>
<pre><code class="language-javascript">import { evaluate, matchAny } from './lib.mjs';
console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/role-definitions&#92;n');
const act = 'Microsoft.Web/sites/delete';
console.log('Phần 1 — NotActions KHÔNG phải deny: hai gán quyền cho cùng một người, kết quả là phần HỢP');
const one = [{ principal: 'minh', role: 'Contributor-no-web-delete (custom)', scopeKey: 'rgProd' }];
const two = [...one, { principal: 'minh', role: 'Contributor', scopeKey: 'sub' }];
console.log('  chỉ role "trừ xoá web" @ rg-prod        → xoá app prod:', evaluate('minh', act, 'appProd', 'control', one).length ? 'CHO PHÉP' : 'TỪ CHỐI');
console.log('  thêm Contributor thường @ subscription  → xoá app prod:', evaluate('minh', act, 'appProd', 'control', two).length ? 'CHO PHÉP' : 'TỪ CHỐI');
console.log('&#92;nPhần 2 — cùng bộ câu lệnh, hai ngữ nghĩa (AWS: Deny thắng; Azure RBAC: chỉ cộng dồn)');
const stmts = [{ effect: 'Allow', action: '*' }, { effect: 'Deny', action: 'Microsoft.Web/sites/delete' }];
const awsStyle = !stmts.some((s) =&gt; s.effect === 'Deny' &amp;&amp; matchAny([s.action], act)) &amp;&amp; stmts.some((s) =&gt; s.effect === 'Allow' &amp;&amp; matchAny([s.action], act));
console.log('  kiểu AWS IAM (Deny tường minh thắng)    → xoá:', awsStyle ? 'CHO PHÉP' : 'TỪ CHỐI');
// Azure RBAC: role chỉ có Actions/NotActions; dòng "Deny" không có chỗ để đặt, nên chỉ còn role "Allow *" được tính
const azureAllow = evaluate('minh', act, 'appProd', 'control', [{ principal: 'minh', role: 'Allow-all (demo)', scopeKey: 'rgProd' }]);
console.log('  Azure RBAC (role "Allow *", bỏ qua dòng Deny) → xoá:', azureAllow.length ? 'CHO PHÉP' : 'TỪ CHỐI');
console.log('  (muốn chặn: bỏ quyền, Azure Policy hoặc lock — bài 1.5; deny assignment do Azure tạo, bạn không tự viết được)');
console.log('&#92;nPhần 3 — control plane và data plane là hai mặt phẳng khác nhau');
const g = 'Microsoft.KeyVault/vaults/secrets/getSecret/action';
const own = [{ principal: 'lan', role: 'Owner', scopeKey: 'sub' }];
const kvu = [{ principal: 'lan', role: 'Key Vault Secrets User', scopeKey: 'kvDev' }];
console.log('  Owner @ subscription  → đọc giá trị secret (dataAction):', evaluate('lan', g, 'kvDev', 'data', own).length ? 'CHO PHÉP' : 'TỪ CHỐI');
console.log('  Secrets User @ kv-dev → đọc giá trị secret (dataAction):', evaluate('lan', g, 'kvDev', 'data', kvu).length ? 'CHO PHÉP' : 'TỪ CHỐI');
console.log('  Secrets User @ kv-dev → xoá chính vault (control)      :', evaluate('lan', 'Microsoft.KeyVault/vaults/delete', 'kvDev', 'control', kvu).length ? 'CHO PHÉP' : 'TỪ CHỐI');</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/role-based-access-control/role-definitions

Phần 1 — NotActions KHÔNG phải deny: hai gán quyền cho cùng một người, kết quả là phần HỢP
  chỉ role "trừ xoá web" @ rg-prod        → xoá app prod: TỪ CHỐI
  thêm Contributor thường @ subscription  → xoá app prod: CHO PHÉP

Phần 2 — cùng bộ câu lệnh, hai ngữ nghĩa (AWS: Deny thắng; Azure RBAC: chỉ cộng dồn)
  kiểu AWS IAM (Deny tường minh thắng)    → xoá: TỪ CHỐI
  Azure RBAC (role "Allow *", bỏ qua dòng Deny) → xoá: CHO PHÉP
  (muốn chặn: bỏ quyền, Azure Policy hoặc lock — bài 1.5; deny assignment do Azure tạo, bạn không tự viết được)

Phần 3 — control plane và data plane là hai mặt phẳng khác nhau
  Owner @ subscription  → đọc giá trị secret (dataAction): TỪ CHỐI
  Secrets User @ kv-dev → đọc giá trị secret (dataAction): CHO PHÉP
  Secrets User @ kv-dev → xoá chính vault (control)      : TỪ CHỐI</div>
<p>Phần 1 là cái bẫy ở trên bằng chứng cứ: role "trừ xoá web" một mình thì chặn xoá; thêm Contributor thường ở subscription thì xoá được, vì Azure lấy <em>hợp</em> các quyền. Phần 2 đưa ra điều khác với AWS: dòng Azure được <code>evaluate</code> tính thật trên một role "Allow *" (role không có chỗ để viết Deny, nên dòng Deny bị bỏ qua). Phần 3: Owner ở subscription không đọc được giá trị secret (với vault dùng RBAC), còn Secrets User thì đọc được nhưng không xoá được vault.</p>

<h3>Chạy thử từng bước 4 — kiểm một danh sách gán quyền bẩn</h3>
<p>Phần cuối của mô phỏng: chương trình đọc <code>audit.json</code> (một danh sách gán quyền giả định của một đồ án nhóm làm vội) và đối chiếu với khuyến nghị trong trang best practices của Microsoft: tối đa 3 owner ở subscription, gán cho group chứ không cho từng người, và đừng cấp quyền rộng ở phạm vi rộng cho service principal.</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — kiểm danh sách gán quyền theo khuyến nghị trang role-based-access-control/best-practices

Tổng gán quyền: 9
1. Owner ở subscription/management group: 4 người (khuyến nghị tối đa 3): user:cuong, user:an, user:binh, user:chi
2. gán thẳng cho người: user:cuong — Owner @ sub → nên gán cho group
3. gán thẳng cho người: user:an — Owner @ sub → nên gán cho group
4. gán thẳng cho người: user:binh — Owner @ sub → nên gán cho group
5. gán thẳng cho người: user:chi — Owner @ sub → nên gán cho group
6. gán thẳng cho người: user:dung — Contributor @ rgDev → nên gán cho group
7. service principal quyền rộng ở phạm vi rộng: sp-pipeline — Contributor @ mg → thu hẹp xuống resource group/tài nguyên cần dùng
8. service principal quyền rộng ở phạm vi rộng: sp-pipeline-prod — User Access Administrator @ sub → thu hẹp xuống resource group/tài nguyên cần dùng
Số phát hiện: 8</div>
<p>Bốn người cùng là Owner là điều rất hay thấy ở đồ án nhóm, vì "thêm hết cho nhanh". Cách sửa: tạo group <code>labflow-owners</code> (2–3 người), group <code>labflow-dev</code> (Contributor ở resource group dev), group <code>labflow-readers</code> (Reader), gán một lần cho group; người mới vào nhóm chỉ cần được thêm vào group.</p>

<h3>Quyền tối thiểu cho đồ án (SWP391)</h3>
<table>
<thead><tr><th>Ai</th><th>Role</th><th>Scope</th></tr></thead>
<tbody>
<tr><td>Nhóm trưởng (2 người)</td><td>Owner (qua group)</td><td>Resource group của đồ án, không phải subscription</td></tr>
<tr><td>Thành viên dev</td><td>Contributor (qua group)</td><td>rg-labflow-dev</td></tr>
<tr><td>Giảng viên / người xem</td><td>Reader (qua group)</td><td>Resource group của đồ án</td></tr>
<tr><td>Pipeline triển khai</td><td>Contributor hoặc Website Contributor</td><td>rg-labflow-dev; môi trường prod một role hẹp hơn</td></tr>
<tr><td>Ứng dụng đọc secret</td><td>Key Vault Secrets User</td><td>Chính vault đó (bài 2.3 sẽ dùng managed identity)</td></tr>
</tbody></table>
<p>Phương pháp ở AWS 1.3 vẫn đúng: bắt đầu từ Reader, gặp lỗi 403 thì đọc tên hành động trong thông báo, thêm role hẹp nhất chứa nó. Hai chỗ khác Azure: quyền vừa thêm có thể chưa có hiệu lực ngay (có độ trễ lan truyền — xem trang troubleshooting của RBAC; nếu vừa gán mà vẫn bị từ chối, chờ vài phút rồi thử lại) và thông báo lỗi nêu rõ scope bị từ chối, nên đọc kỹ.</p>

<h3>Thực hành trên tài khoản của bạn (chuỗi lệnh)</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (ngân sách và cảnh báo trước, đã đăng nhập <code>az login</code>). Tên tài nguyên đều có hậu tố bạn tự chọn để không đụng ai.</p>
<div class="callout warn"><p><strong>Lab cần Owner</strong> (hoặc User Access Administrator) trên subscription cá nhân của bạn: <code>az role assignment create</code> và <code>az role definition create</code> cần quyền <code>Microsoft.Authorization/roleAssignments/write</code> và <code>roleDefinitions/write</code>. Nếu bạn chỉ là Contributor, hai lệnh này báo <code>AuthorizationFailed</code>, và đó chính là minh hoạ bài học (Contributor bị trừ <code>Microsoft.Authorization/*/Write</code>): đừng hoảng, hãy đọc tên hành động trong thông báo lỗi.</p></div>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 2.2 — gán quyền thật trên tài khoản của bạn. Chạy: ./lab.sh &lt;hậu-tố-ngắn&gt;
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab.sh &lt;hậu-tố-ngắn, ví dụ cuong01&gt;}"
rg="rg-labflow-rbac-$suffix"
sub=$(az account show --query id -o tsv)

az group create --name "$rg" --location southeastasia --tags owner=cuong env=lab cost=labflow-lab
rg_id=$(az group show --name "$rg" --query id -o tsv)

gid=$(az ad group create --display-name "labflow-rbac-readers-$suffix" &#92;
  --mail-nickname "labflow-rbac-readers-$suffix" --query id -o tsv)

# 1) Reader cho NHÓM, ở phạm vi resource group
az role assignment create --assignee-object-id "$gid" --assignee-principal-type Group &#92;
  --role Reader --scope "$rg_id"

# 2) xem: gán quyền nằm ở đâu, kế thừa gì
az role assignment list --scope "$rg_id" --include-inherited &#92;
  --query "[].{role:roleDefinitionName, principalType:principalType, scope:scope}" -o table

# 3) role tuỳ chỉnh: thay SUBSCRIPTION_ID trong tệp mẫu rồi tạo
sed "s|SUBSCRIPTION_ID|$sub|" role-restarter.json &gt; "role-restarter-$suffix.json"
az role definition create --role-definition "role-restarter-$suffix.json"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh đầu tạo resource group có ba tag; lệnh <code>az ad group create</code> in ra một GUID là object id của nhóm; lệnh gán quyền trả về một đối tượng JSON có <code>roleDefinitionName</code> là Reader và <code>scope</code> là đường dẫn resource group; bảng <code>list</code> có một dòng Reader với <code>principalType</code> là Group (và, tuỳ tenant, thêm các dòng thừa hưởng từ scope cha, ví dụ Owner của chính bạn ở subscription — bình thường); lệnh tạo role trả JSON có tên "LabFlow Web Restarter". <strong>Đạt khi:</strong> bảng có một dòng Reader, <code>principalType</code> là Group, scope là resource group của bạn (các dòng thừa hưởng khác là bình thường), và <code>az role definition list --name "LabFlow Web Restarter" --custom-role-only true</code> trả về role vừa tạo. Nếu tài khoản không có quyền tạo group trong Entra ID, bước <code>az ad group create</code> sẽ báo thiếu quyền — đó là bài học thật của tenant công ty: bạn dùng group đã có sẵn.</p></div>
<p>Role tuỳ chỉnh đã dùng trong lab là tệp nhỏ này; đọc kỹ <code>AssignableScopes</code> — role chỉ gán được ở những scope liệt kê ở đây:</p>
<pre><code class="language-json">{
  "Name": "LabFlow Web Restarter",
  "IsCustom": true,
  "Description": "Xem và khởi động lại App Service của LabFlow, không làm gì khác.",
  "Actions": [
    "Microsoft.Web/sites/read",
    "Microsoft.Web/sites/restart/Action"
  ],
  "NotActions": [],
  "DataActions": [],
  "NotDataActions": [],
  "AssignableScopes": ["/subscriptions/SUBSCRIPTION_ID"]
}</code></pre>
<p>Dọn lab. Chú ý: xoá resource group <em>không</em> xoá role tuỳ chỉnh (nó nằm ở subscription) và không xoá nhóm Entra ID (nằm ở tenant):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 2.2: resource group (kéo theo các gán quyền nằm trong nó) + role tuỳ chỉnh + nhóm Entra
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-don.sh &lt;hậu-tố-ngắn&gt;}"
az group delete --name "rg-labflow-rbac-$suffix" --yes --no-wait
az role definition delete --name "LabFlow Web Restarter" --custom-role-only true
az ad group delete --group "labflow-rbac-readers-$suffix"
rm -f "role-restarter-$suffix.json"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az group delete --no-wait</code> trả về ngay; vài phút sau <code>az group exists --name rg-labflow-rbac-&lt;hậu-tố&gt;</code> in <code>false</code>; hai lệnh còn lại không in lỗi. <strong>Đạt khi:</strong> <code>az role definition list --name "LabFlow Web Restarter" --custom-role-only true</code> trả danh sách rỗng.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dọn bằng một lệnh xoá resource group là đủ.</strong> Role tuỳ chỉnh và nhóm Entra ID sống ngoài resource group, nên sau vài buổi lab bạn có thể để lại một đống role và nhóm mồ côi trong tenant. Role tuỳ chỉnh không tốn tiền, nhưng tenant công ty bị giới hạn số role tuỳ chỉnh và người khác sẽ phải đọc nó.</p></div>

<h3>Nếu… thì sao — và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu giao Owner cho cả nhóm?</strong> Một tài khoản bị chiếm = kẻ xấu gán thêm quyền cho chính nó, tạo tài khoản dự phòng, xoá log. Contributor không làm được điều đó vì bị trừ <code>Microsoft.Authorization/*/Write</code> — chênh lệch giữa Owner và Contributor chính là chỗ này. Microsoft khuyến nghị tối đa 3 owner ở subscription.</li>
<li><strong>Nếu Contributor trên Key Vault?</strong> Với vault dùng mô hình RBAC, Contributor không có DataActions nên không đọc secret. Nhưng vault ở chế độ access policy cũ cho Contributor sửa chính access policy, tức tự cấp quyền đọc cho mình (trang rbac-guide của Key Vault, đọc 09/12/2026: Contributor ở control plane "can grant themselves access to the data plane by setting a Key Vault access policy"); vì vậy hãy chọn mô hình RBAC khi tạo vault (sẽ học kỹ ở bài về Key Vault).</li>
<li><strong>Nếu Global Administrator của Entra ID cần quản lý mọi subscription?</strong> (Global Administrator là Entra role, xem mục "Entra role ≠ Azure role".) Có một thao tác "elevate access" nâng người đó lên User Access Administrator ở scope gốc; trang elevate-access của Microsoft mô tả. Hãy xem nó như một cửa chống cháy: dùng xong phải gỡ.</li>
<li><strong>Nếu gán quyền cho từng người rồi người đó nghỉ?</strong> Quyền ở lại cho tới khi ai đó nhớ ra. Gán cho group thì rút khỏi group là xong. Microsoft còn ghi số gán quyền tối đa mỗi subscription là một giới hạn thật (5.000, theo trang giới hạn đọc 09/12/2026) — gán cho từng người sẽ chạm trần sớm.</li>
</ul>
<p><strong>Một sự cố thật, nối với AWS.</strong> Người học AWS đã quen câu chuyện khoá truy cập bị lộ. Vụ Codecov (trang security-update chính thức của Codecov, cập nhật 15/04/2021): script Bash Uploader bị sửa để gửi biến môi trường của CI — nơi chứa bí mật — ra ngoài, và khách hàng phải xoay toàn bộ bí mật CI. Trang đó không nói về Azure; phần Azure là suy luận để bạn thấy RBAC vào việc ở đâu. Nếu bí mật bị lấy là của một service principal pipeline có Contributor ở management group, kẻ cầm nó làm được mọi thứ Contributor làm trên cả cây subscription bên dưới: lộ là mất cả cây. Cùng bí mật đó, nếu service principal chỉ có Contributor trên một resource group dev, bán kính vụ nổ chỉ là resource group ấy. Cách phòng: scope hẹp nhất còn đủ dùng, không giữ User Access Administrator cho pipeline, ưu tiên danh tính không có bí mật sống lâu (bài 2.3 và chương 9), và xoay bí mật ngay khi nghi lộ.</p>
<p>Sự cố danh tính của chính Microsoft (Storm-0558, Midnight Blizzard) sẽ học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">bài 2.4</a>; ở đó bạn thấy phân quyền đúng chưa đủ nếu chìa khoá ký token bị lấy hay tài khoản thử nghiệm không có MFA.</p>

<h3>cuongthai.com: một VPS + script có cần RBAC không?</h3>
<p>Ở cuongthai.com, "quyền" hiện là: ai có khoá SSH vào VPS và ai đọc được tệp <code>.env</code> trên VPS — hai mức, tất cả hoặc không gì cả. Với một người vận hành, thế là đủ và rất đơn giản. RBAC có giá trị khi có <em>nhiều người và nhiều môi trường</em>: dev chỉ sửa dev, pipeline chỉ deploy đúng chỗ, intern chỉ xem. Nếu cuongthai.com có thêm cộng tác viên, câu hỏi "người này được động vào prod không?" sẽ là lúc mô hình role + scope xứng đáng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Quyền gán cho <strong>group</strong>, không gán cho từng người; thêm/rút người bằng group (thường do đội danh tính quản lý, bạn xin vào group).</li>
<li>Scope hẹp: resource group theo môi trường (<code>rg-…-dev</code>, <code>rg-…-prod</code>); tài khoản prod thường chỉ cấp Reader cho intern.</li>
<li>Pipeline dùng service principal hoặc managed identity với role hẹp, không dùng tài khoản người; bài 2.3 và chương 9 dạy cách bỏ hẳn bí mật.</li>
<li>Owner hiếm, thường qua PIM (Privileged Identity Management — cấp quyền tạm thời có duyệt), không thường trực.</li>
<li>Azure Policy chặn cấu hình sai (bài 1.5), tag có chủ sở hữu/môi trường/chi phí (bài 1.2), và Activity log ghi ai gán quyền khi nào (bài 1.3).</li>
<li>Intern tuần đầu: được Reader hoặc Contributor ở một resource group; việc đầu tiên nên làm là chạy <code>az role assignment list --assignee &lt;email của bạn&gt; --all --include-groups --include-inherited -o table</code> để biết mình có gì (cả quyền qua group lẫn quyền thừa hưởng), trước khi bấm bất cứ thứ gì.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). Azure RBAC là gì? Role assignment gồm những gì?</strong> Mẫu: RBAC cấp quyền theo vai trò; một gán quyền gồm principal (ai), role definition (làm gì) và scope (ở đâu). Đào sâu: "Scope có những tầng nào?" — management group, subscription, resource group, tài nguyên; kế thừa từ trên xuống. Lỗi hay gặp: nói "RBAC là Entra ID" — Entra xác thực, RBAC phân quyền.</p>
<p><strong>2 (intern/fresher). Owner, Contributor, Reader khác nhau thế nào?</strong> Mẫu: Owner làm mọi thứ và gán quyền được; Contributor tạo/sửa/xoá tài nguyên nhưng không gán quyền; Reader chỉ đọc. Đào sâu: "Vì sao Contributor không gán quyền được?" — notActions có <code>Microsoft.Authorization/*/Write</code>. Lỗi: "Contributor cũng gần như Owner" — thiếu mất khả năng nâng quyền.</p>
<p><strong>3 (1–2 năm). Azure RBAC khác IAM của AWS thế nào?</strong> Mẫu: IAM viết luật Allow/Deny trong policy JSON, Deny thắng, SCP ở Organizations; RBAC gán role có tên vào scope, chỉ cộng dồn, không có Deny trong role, quyền thừa kế theo cây scope. Đào sâu: "Muốn chặn một hành động thì làm gì?" — bỏ quyền, Azure Policy hoặc lock (lock chỉ chặn xoá/sửa, không phải phân quyền); deny assignment có tồn tại nhưng do Azure tạo (ví dụ deployment stacks) và chỉ đọc với người dùng, bạn không tự tạo được. Lỗi: nói NotActions là Deny.</p>
<p><strong>4 (1–2 năm). Global Administrator có phải Owner không?</strong> Mẫu: Không. Global Administrator là Entra role (quản lý user, group, app, cấu hình tenant); Owner là Azure role (quản lý tài nguyên và gán quyền ở một scope). Global Administrator không tự có quyền trên subscription, chỉ sau "elevate access" mới được User Access Administrator ở scope gốc (và nên gỡ sau khi dùng); Owner của subscription cũng không tạo được user trong Entra. Đào sâu: "Vậy ai tạo được group cho đội dev?" — người có Entra role phù hợp, hoặc người dùng thường nếu tenant cho phép. Lỗi: coi hai loại role là một.</p>
<p><strong>5 (3+ năm). Pipeline cần deploy lên App Service và đọc secret ở Key Vault; thiết kế quyền thế nào?</strong> Mẫu: một managed identity hoặc service principal với federation, Website Contributor (hoặc Contributor) ở resource group của app, Key Vault Secrets User ở chính vault; tách danh tính dev/prod; group cho người, PIM cho Owner. Đào sâu: "Vì sao không Contributor ở subscription?" — bán kính vụ nổ khi danh tính bị lộ. Lỗi: cấp Owner "cho chắc".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/azd-2-2-rbac/02-rbac-eval.mjs</code> (nếu bạn có thư mục làm việc giống bài; không thì đọc output ở trên) và tìm dòng nói vì sao an không gán quyền được.</li>
<li>Sửa <code>audit.json</code>: đổi bốn Owner thành hai, chuyển <code>user:dung</code> sang group; chạy lại <code>04-kiem-quyen.mjs</code> và đếm số phát hiện giảm bao nhiêu.</li>
<li>Trên tài khoản của bạn, chạy <code>lab.sh</code> rồi <code>lab-don.sh</code>; ghi lại trong sổ tay đường dẫn scope của gán quyền Reader.</li>
<li>Viết ba dòng: với đồ án nhóm của bạn, ai là Owner, ai là Contributor, ai là Reader, ở scope nào.</li>
</ol><p><strong>Đạt khi:</strong> bạn trả lời được "tại sao an sửa được web dev mà không sửa được web prod" bằng một câu có đủ ba mảnh (ai, role, scope), và <code>az role definition list --name "LabFlow Web Restarter" --custom-role-only true</code> trả danh sách rỗng sau khi dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">RBAC (kiểm soát truy cập theo vai trò)</span><span class="v">Cấp quyền bằng cách gán role cho một principal tại một scope.</span></div>
<div class="kv"><span class="k">Role definition (định nghĩa vai trò)</span><span class="v">Tệp JSON liệt kê hành động được phép và bị trừ.</span></div>
<div class="kv"><span class="k">Role assignment (gán quyền)</span><span class="v">Bản ghi ghép principal + role + scope.</span></div>
<div class="kv"><span class="k">Scope (phạm vi)</span><span class="v">Đường dẫn chỉ nơi quyền có hiệu lực; kế thừa xuống phía dưới.</span></div>
<div class="kv"><span class="k">NotActions (hành động bị trừ)</span><span class="v">Phần trừ khỏi Actions của role; không phải Deny.</span></div>
<div class="kv"><span class="k">DataActions (hành động dữ liệu)</span><span class="v">Quyền đọc ghi dữ liệu bên trong tài nguyên, tách khỏi Actions.</span></div>
<div class="kv"><span class="k">Deny assignment (gán từ chối)</span><span class="v">Cơ chế chặn riêng, do Azure tạo và quản lý (ví dụ deployment stacks); người dùng không tự tạo được.</span></div>
<div class="kv"><span class="k">PIM (quản lý đặc quyền tạm thời)</span><span class="v">Cấp role có thời hạn và có duyệt thay cho quyền thường trực.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một gán quyền = principal + role + scope; thiếu một mảnh là không có quyền.</li>
<li>Quyền gán ở tầng trên chảy xuống mọi tầng dưới, không chảy ngược; gán ở tầng thấp nhất còn đủ dùng.</li>
<li>Owner làm mọi thứ; Contributor không gán quyền; Reader chỉ đọc; role dịch vụ hẹp nên được ưu tiên.</li>
<li>Azure RBAC cộng dồn, không có Deny trong role; NotActions chỉ là "trừ ra", không phải chặn.</li>
<li>Actions (quản lý) và DataActions (dữ liệu) tách nhau: quản lý vault không có nghĩa đọc được secret.</li>
<li>Gán cho group, giữ ít Owner, dùng PIM, và dọn role/nhóm mồ côi sau lab.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure RBAC overview</span><span class="lc-sub">Role assignment, scope, và các bước Azure kiểm quyền.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/role-definitions" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Understand role definitions</span><span class="lc-sub">Actions, NotActions, DataActions, AssignableScopes — và vì sao NotActions không phải Deny.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/built-in-roles" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Azure built-in roles</span><span class="lc-sub">Danh sách đầy đủ role dựng sẵn để chọn role hẹp nhất.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/elevate-access-global-admin" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Elevate access for a Global Administrator</span><span class="lc-sub">Cửa chống cháy khi cần quản lý mọi subscription của tenant.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">Trang chính thức về vụ script Bash Uploader bị sửa làm lộ bí mật CI — để hình dung bán kính vụ nổ của một danh tính pipeline.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/security-identity" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Azure for AWS professionals — security and identity</span><span class="lc-sub">Bảng đối chiếu chính thức của Microsoft giữa IAM của AWS và các dịch vụ danh tính của Azure.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — Managed identities: no keys in your app|||2.3 — Managed identity: ứng dụng không cầm khoá",
      slug: "azd-2-3-managed-identity",
      type: "LESSON",
      isFreePreview: true,
      description: "Managed identity cho ứng dụng danh tính do Azure giữ: system-assigned và user-assigned, cách app xin token để đọc Key Vault/Storage, đối chiếu IAM role cho EC2, và dò lỗi 401/403 thường gặp.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Identity for applications</span>
<h2>Applications hold no keys: Azure attaches an identity to the machine, and the app just asks for a token</h2>
<p class="lead">Lesson 2.1 told you who stands behind a request (Entra ID); lesson 2.2 told you what that identity may do (RBAC). This lesson answers the last question a working engineer meets: where does <em>your own application</em> get its "badge" to read Key Vault or Storage without storing any password in configuration? By the end you can tell system-assigned from user-assigned managed identities, read how an app requests a token, compare it with an IAM role for EC2, and diagnose the typical 401/403 errors.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-2-3-managed-identity/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-2-3-managed-identity/</code>. The program text is in Vietnamese.</p></div>

<h3>An afternoon in your second OJT week (hypothetical situation)</h3>
<p>Your lead writes: "Open the app settings of <code>app-labflow-dev</code>. The database connection string sits right there; anyone who can read the configuration sees the password. Let's drop it and let the app sign in to Key Vault by itself." You stare at the screen and three questions appear: what does the app sign in with if there is no password? Where does that thing live? And if it breaks, how does the failure look? This lesson answers all three, with code you can run again.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">AWS 1.5 — Roles and temporary credentials (STS)</a>: on AWS an application does not keep long-lived keys; it "borrows" a role, and STS hands out a temporary set of keys with an expiry. A role needs both a trust policy (who may borrow it) and a permissions policy (what it may do once borrowed). This lesson does not re-teach that; it shows how Azure builds the same idea from different pieces.</p></div>
<p>If you forgot what kind of Entra ID object a machine's identity is, revisit <a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">lesson 2.1</a> (service principals) and <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a> (roles, scopes, assignments). Storing and managing secrets in the vault is taught in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>; here Key Vault is only "the safe the app must open".</p>

<h3>Analogy: a badge welded to the machine</h3>
<p>A person gets a staff badge from HR — but it sits in a pocket and can be dropped or copied. A <strong>managed identity</strong> is like a badge <em>welded into the machine itself</em>: wherever the machine stands, the badge is there; nobody carries a key in a pocket, nobody has to remember a renewal date. To open a door the machine tells an internal guard desk "I am this machine" (an address only the machine itself can call), receives a short-lived entry slip called a <strong>token</strong>, and carries that slip to the safe. The safe's guard reads the slip: is it issued for this safe? Does the identity on it hold the right role? If yes, the door opens.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The app asks the "token endpoint"</span><span class="lz-d">A local address on the host (App Service, a VM…). It cannot be called from the internet.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Azure checks with Entra ID</span><span class="lz-d">Which identity is attached to this machine? Entra ID issues a token for exactly that identity.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The app receives a token (with an expiry)</span><span class="lz-d">The token states which service it is for (the audience) — for example Key Vault; it cannot be used at Storage.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The app takes the token to Key Vault</span><span class="lz-d">Sent in the header <code>Authorization: Bearer …</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Key Vault checks RBAC</span><span class="lz-d">Does this identity hold a data role (e.g. Key Vault Secrets User) at this scope? Yes ⇒ 200; no ⇒ 403.</span></div>
</div>
<p>The key point: in all five steps <strong>no secret string is written, stored or rotated by you</strong>. Secrets still exist — but Azure holds and rotates them, and the app never sees them.</p>

<h3>AWS ↔ Azure comparison</h3>
<table>
<thead><tr><th>Need</th><th>AWS</th><th>Azure</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>An identity for an application running on a machine/service</td><td>An IAM role attached to EC2 through an instance profile (also ECS task role, Lambda execution role)</td><td>A managed identity enabled on a VM, App Service, Functions, AKS…</td><td>AWS: a role is an independent object you write, then attach. Azure: the identity is a special service principal in Entra ID, created when you enable it on a resource (or created separately as user-assigned).</td></tr>
<tr><td>"Who may borrow this identity?"</td><td>The role's trust policy + the <code>iam:PassRole</code> permission when attaching</td><td>No trust policy. System-assigned: only that very resource can use it. User-assigned: whoever holds the <code>assign</code> permission on the identity (role Managed Identity Operator) can attach it (approximately: <code>iam:PassRole</code> lets you attach a role to a service; Managed Identity Operator lets you attach a user-assigned identity to a resource — not fully equivalent). System-assigned needs no such step.</td><td>Azure has no "trust policy" piece to write; control lives in who may attach it and who may create resources.</td></tr>
<tr><td>"What may it do?"</td><td>The permissions policy on the role</td><td>Azure RBAC: assign a role to the identity at a scope (lesson 2.2)</td><td>One assignment table serves people and machines alike.</td></tr>
<tr><td>Getting credentials</td><td>The EC2 metadata address returns a temporary key set (AccessKeyId, SecretAccessKey, SessionToken) usable for every AWS service</td><td>The metadata/identity endpoint returns <strong>one access token per service</strong> (the <code>resource</code> parameter)</td><td>Azure: a token carries one audience; a Key Vault token does not work at Storage.</td></tr>
<tr><td>A pod on Kubernetes</td><td>IRSA or EKS Pod Identity</td><td>Microsoft Entra Workload ID on AKS</td><td>Mentioned only for the name; taught in the AKS chapter (lessons 5.2, 5.3).</td></tr>
</tbody></table>
<p>Microsoft's official comparison page is linked at the end. In an interview remember one short sentence: <em>AWS gives the app a temporary key set usable anywhere; Azure gives it a token per service, and there is no trust policy to write.</em></p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Entra ID (lesson 2.1)</span><span class="lz-v">Answers "WHO?": manages users, groups, service principals — including a machine's identity.</span></div>
<div class="lz-layer"><span class="lz-k">Managed identity (this lesson)</span><span class="lz-v">Answers "WHO is THIS MACHINE?": a special service principal tied to the resource, with no secret to hold.</span></div>
<div class="lz-layer"><span class="lz-k">Azure RBAC (lesson 2.2)</span><span class="lz-v">Answers "what may it do, where?": a role assigned to that identity at a scope.</span></div>
<div class="lz-layer"><span class="lz-k">Target service (Key Vault, Storage)</span><span class="lz-v">Receives the token, reads the audience and identity, then checks RBAC before letting it in.</span></div>
</div>
<h3>Two kinds: system-assigned and user-assigned</h3>
<p><strong>System-assigned</strong>: you flip a switch on one resource — Azure creates an identity bound tightly to that resource. Delete the resource and the identity disappears with it, and <em>only</em> that resource can use it. <strong>User-assigned</strong>: you create the identity as a resource of its own (<code>az identity create</code>), then attach it to one or more resources. Its life is independent: deleting the app does not delete the identity.</p>
<table>
<thead><tr><th>Criterion</th><th>System-assigned</th><th>User-assigned</th></tr></thead>
<tbody>
<tr><td>Creation</td><td>Enabled on the resource</td><td>Created separately as a resource (needs Microsoft.ManagedIdentity/userAssignedIdentities/write on the resource group)</td></tr>
<tr><td>Lifecycle</td><td>Shared with the resource: delete the resource ⇒ the identity is deleted</td><td>Independent; must be deleted explicitly</td></tr>
<tr><td>Sharing</td><td>No: one resource, this one identity</td><td>Yes: one identity attached to many resources (e.g. the prod app and a staging slot)</td></tr>
<tr><td>A resource may have</td><td>One</td><td>Several</td></tr>
<tr><td>Fits when</td><td>Each resource needs its own identity and permission set; you want the identity to die with the resource</td><td>Several resources share permissions; resources are often recreated (IaC, temporary environments); you want to grant permissions BEFORE the resource exists</td></tr>
</tbody></table>
<p>Microsoft's best-practice page leans toward user-assigned for many situations: permissions can be granted ahead of the app, so deployments do not stumble; whoever creates the resource only needs permission to <em>attach</em> the identity, not to create role assignments; and creating many system-assigned identities in a short time can hit Entra's object-creation rate limit. One nice phrase from that page: a user-assigned identity can be used "like a group", because one identity can be attached to many resources.</p>
<p>One more detail: an app can have <strong>both</strong> kinds at once. When you request a token without naming an identity, the App Service documentation says the system-assigned identity is used; to use a user-assigned one you must pass <code>client_id</code> (or <code>mi_res_id</code> — selecting the identity by resource ID instead of <code>client_id</code>). You will see that in Run 2.</p>
<p>Why does one identity have <strong>three kinds of ID</strong>? Because three different systems know it in three ways: Entra ID knows it as a <em>principal</em> (something that can be granted permissions), the token request knows it as a <em>client</em>, and Azure Resource Manager knows it as a <em>resource</em> with an address. Using the wrong ID is where interns most often assign the wrong identity:</p>
<table>
<thead><tr><th>ID</th><th>Used where</th><th>Get it with</th></tr></thead>
<tbody>
<tr><td><code>principalId</code> (= objectId, = <code>oid</code> in the token)</td><td>Role assignment: <code>az role assignment create --assignee-object-id</code>, Terraform <code>principal_id</code></td><td><code>az webapp identity show --query principalId</code> or <code>az identity show --query principalId</code></td></tr>
<tr><td><code>clientId</code> (= appId)</td><td>Requesting a token for a user-assigned identity: the <code>client_id</code> parameter, <code>managedIdentityClientId</code>, the <code>AZURE_CLIENT_ID</code> variable</td><td><code>az identity show --query clientId</code></td></tr>
<tr><td>Resource ID (<code>/subscriptions/…/userAssignedIdentities/…</code>)</td><td>Attaching the identity to a resource: <code>--identities</code>, <code>keyVaultReferenceIdentity</code>, Terraform <code>identity_ids</code>, <code>mi_res_id</code></td><td><code>az identity show --query id</code></td></tr>
</tbody></table>
<p>Memory aid: <strong>grant permissions ⇒ principalId; request a token ⇒ clientId; attach to a resource ⇒ resource ID.</strong></p>

<h3>How an application requests a token (looking inside)</h3>
<p>There are two "doors" depending on where the code runs, and both can only be called from that host itself:</p>
<ul>
<li><strong>VM</strong>: the fixed address <code>http://169.254.169.254/metadata/identity/oauth2/token?api-version=2018-02-01&amp;resource=…</code> with the header <code>Metadata: true</code>.</li>
<li><strong>App Service / Functions</strong>: two environment variables set by the platform, <code>IDENTITY_ENDPOINT</code> and <code>IDENTITY_HEADER</code>. The app calls <code>IDENTITY_ENDPOINT?resource=…&amp;api-version=2019-08-01</code> with a header <code>X-IDENTITY-HEADER</code> whose value is the content of <code>IDENTITY_HEADER</code>.</li>
</ul>
<p>The <code>resource</code> parameter is "which door the slip is for": Key Vault is <code>https://vault.azure.net</code>, Storage is <code>https://storage.azure.com/</code>, Azure Resource Manager is <code>https://management.azure.com/</code>. The response is JSON with <code>access_token</code>, <code>expires_on</code> (seconds since 1970), <code>resource</code>, <code>token_type</code>, <code>client_id</code>. The documentation explains that this required header mitigates SSRF (server-side request forgery — tricking a server into calling an internal address): a plain GET that an attacker forces the server to send will not carry the right header.</p>
<p>When you decode the token body (demo in Run 2) you will meet these fields: <code>aud</code> (audience — the service the token is for), <code>oid</code> (the identity's object id, i.e. its <code>principalId</code>), <code>tid</code> (tenant id — your Entra tenant), <code>appid</code> (the identity's client id). <code>mi_res_id</code> is a token-request parameter: select the identity by resource ID instead of <code>client_id</code>.</p>
<p>In practice you rarely write the HTTP yourself. You use the SDK: <code>DefaultAzureCredential</code> in the <code>@azure/identity</code> package tries several identity sources in turn and uses the first that works. On Azure it uses the managed identity; on your laptop it uses your own <code>az login</code> session (the list of sources it tries is on the DefaultAzureCredential documentation page). The same line of code works in both places — only who stands behind it differs.</p>
<pre><code class="language-typescript">import { DefaultAzureCredential } from '@azure/identity';
import { SecretClient } from '@azure/keyvault-secrets';

// No key in the code: the credential finds an identity itself (managed identity on Azure, az login on your machine)
const credential = new DefaultAzureCredential();
const client = new SecretClient(process.env.VAULT_URL!, credential);
const secret = await client.getSecret('db-password');
console.log('secret length:', secret.value?.length); // never log the secret value</code></pre>
<p>(This snippet does not run in the lesson — it needs the Azure npm packages and a real Key Vault; the mechanism underneath ran in "Run 2" with plain HTTP. The user-assigned part just below is the line you need most.)</p>
<p>If the app uses a <strong>user-assigned</strong> identity you must tell the credential which one, using its <code>clientId</code> (see the 3-IDs table above). Two equivalent ways (option name <code>managedIdentityClientId</code> and variable <code>AZURE_CLIENT_ID</code> per the current <code>@azure/identity</code> source/readme — recheck when you upgrade):</p>
<pre><code class="language-typescript">// Way 1: pass it in code
const credential = new DefaultAzureCredential({ managedIdentityClientId: process.env.AZURE_CLIENT_ID });
// Way 2: no code change, just set the environment variable AZURE_CLIENT_ID=&lt;clientId of the user-assigned identity&gt; in app settings</code></pre>
<p>Set nothing ⇒ on Azure the SDK uses the system-assigned identity (and errors if the app has none).</p>

<h3>Step-by-step run 1 — let the CLI state the real syntax</h3>
<p>Before typing commands on your own account, ask Azure CLI itself. The command below <strong>really ran on the authoring machine</strong> (Azure CLI 2.93.0, not signed in, <code>--help</code> only); your version may differ.</p>
<pre><code class="language-bash">node chay/azd-2-3-managed-identity/01-az-help.mjs</code></pre>
<div class="out">azure-cli 2.93.0

$ az identity create --help
    --name --resource-name -n [Required] : The name of the identity resource.
    --resource-group -g       [Required] : Name of resource group. You can configure the default
                                           group using &#96;az configure --defaults group=&lt;name&gt;&#96;.

$ az webapp identity assign --help
    --identities           : Space-separated identities to assign. Use '[system]' to refer to the
                             system assigned identity. Default: '[system]'.
    --role                 : Role name or id the managed identity will be assigned.  Default:
                             Contributor.
    --scope                : The scope the managed identity has access to.

$ az role assignment create --help
    --assignee-object-id          : The assignee's object ID (also known as principal ID). Use this
                                    argument instead of '--assignee' to bypass Microsoft Graph query
                                    in case the logged-in account has no permission or the machine
    --assignee-principal-type     : Use with --assignee-object-id to avoid errors caused by
                                    propagation latency in Microsoft Graph.  Allowed values:
                                    ForeignGroup, Group, ServicePrincipal, User.

$ az identity federated-credential create --help
    --identity-name                                   [Required] : The name of the identity
                                                                   resource.
</div>
<p>Three things to read from the output. (1) <code>az identity create</code> needs only a name and a resource group: that is how a user-assigned identity is made. (2) <code>az webapp identity assign</code> assigns <code>[system]</code> by default; for a user-assigned identity pass its resource ID to <code>--identities</code>. (3) Watch the line <code>--role … Default: Contributor</code>: the command's own help states a default of Contributor. Do not guess what the command does when you omit it — always split role assignment into <code>az role assignment create</code> with an explicit <code>--role</code> and <code>--scope</code>, as the lab below does.</p>

<h3>Step-by-step run 2 — the app faces a fake token endpoint and a fake Key Vault</h3>
<p>This is the lab's real app code (no packages, Node 22+). It requests a token exactly as in the section above and then calls Key Vault, and it <em>never prints the secret value</em>, only its length:</p>
<pre><code class="language-javascript">// app.mjs — LabFlow demo: đọc một bí mật Key Vault bằng managed identity.
// Không có khoá/mật khẩu nào trong mã hay trong cấu hình; chỉ cần Node 22+ (fetch có sẵn).
import http from 'node:http';
import { pathToFileURL } from 'node:url';

// Bước 1: hỏi "bộ phát token" gắn sẵn trong máy chủ App Service.
export async function layToken(env, resource) {
  if (!env.IDENTITY_ENDPOINT) throw new Error('không có IDENTITY_ENDPOINT — app đang chạy ngoài Azure?');
  const u = new URL(env.IDENTITY_ENDPOINT);
  u.searchParams.set('api-version', '2019-08-01');
  u.searchParams.set('resource', resource);
  if (env.MI_CLIENT_ID) u.searchParams.set('client_id', env.MI_CLIENT_ID); // chọn managed identity user-assigned
  const r = await fetch(u, { headers: { 'X-IDENTITY-HEADER': env.IDENTITY_HEADER ?? '' } });
  if (!r.ok) throw new Error(&#96;xin token thất bại: HTTP &#36;{r.status}&#96;);
  return (await r.json()).access_token;
}

// Bước 2: mang token đó tới Key Vault (không bao giờ in giá trị bí mật ra ngoài).
export async function docBiMat(env) {
  const token = await layToken(env, 'https://vault.azure.net');
  const r = await fetch(&#96;&#36;{env.VAULT_URL}/secrets/&#36;{env.SECRET_NAME}?api-version=7.4&#96;, {
    headers: { authorization: &#96;Bearer &#36;{token}&#96; },
  });
  const body = await r.json();
  return { httpStatus: r.status, doDaiBiMat: body.value?.length ?? null, maLoi: body.error?.code ?? null };
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  http.createServer(async (_req, res) =&gt; {
    let out;
    try { out = await docBiMat(process.env); } catch (e) { out = { loi: e.message }; }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(out));
  }).listen(Number(process.env.PORT ?? 8080));
}</code></pre>
<p>The authoring machine has no Azure account, so this demo is a <strong>simulation</strong>: two Node servers on <code>127.0.0.1:20450</code> and <code>:20451</code> play the token endpoint and Key Vault, and the very <code>app.mjs</code> above runs against them. The simulation keeps: the required header, the <code>resource</code> parameter, the token's audience, and "a role must carry the <code>getSecret</code> data action". It <em>ignores</em>: JWT signatures, real issuer/tenant, token caching, role-propagation delay and the real service's error codes.</p>
<pre><code class="language-bash">node chay/azd-2-3-managed-identity/02-imds-keyvault.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo https://learn.microsoft.com/en-us/azure/app-service/overview-managed-identity
Giữ: header bí mật, tham số resource, audience của token, quyền dữ liệu (dataActions) của role.
Bỏ qua: chữ ký JWT, issuer/tenant thật, cache token, độ trễ lan truyền role, mã lỗi thật của dịch vụ.

[0] chạy ngoài Azure (không có IDENTITY_ENDPOINT):
    lỗi: không có IDENTITY_ENDPOINT — app đang chạy ngoài Azure?
[1] xin token nhưng quên header:
    lỗi: xin token thất bại: HTTP 400
[2] xin token đúng, giải mã phần thân (payload):
    aud=https://vault.azure.net  oid=oid-system-0001  tid=tenant-gia-0001  appid=client-system-0001
[3] đọc bí mật khi CHƯA gán role:
    {"httpStatus":403,"doDaiBiMat":null,"maLoi":"Forbidden"}
[4] gán "Key Vault Reader" (chỉ xem metadata) rồi đọc lại:
    {"httpStatus":403,"doDaiBiMat":null,"maLoi":"Forbidden"}
[5] gán thêm "Key Vault Secrets User" ở phạm vi vault rồi đọc lại:
    {"httpStatus":200,"doDaiBiMat":23,"maLoi":null}
[6] mang token của Storage (sai audience) tới Key Vault:
    HTTP 401 {"code":"Unauthorized","message":"token dành cho https://storage.azure.com/, không phải Key Vault"}
[7] app có thêm identity user-assigned; role mới chỉ gán cho nó:
    không client_id (identity system) -&gt; {"httpStatus":403,"doDaiBiMat":null,"maLoi":"Forbidden"}
    client_id của user-assigned       -&gt; {"httpStatus":200,"doDaiBiMat":23,"maLoi":null}</div>
<p>Reading it step by step: <strong>[0]</strong> run on your own machine (no <code>IDENTITY_ENDPOINT</code>) and the app fails at once — a managed identity exists only on an Azure resource; on a laptop you use the SDK with <code>az login</code>. <strong>[1]</strong> forgetting the header: rejected. <strong>[2]</strong> a correct token: decoding the body shows <code>aud</code> is Key Vault and <code>oid</code> is the identity's ID — the "badge" carries the holder's name. <strong>[3]</strong> no role yet: <strong>403</strong> — authentication done (they know who you are) but you are not allowed. <strong>[4]</strong> assigning "Key Vault Reader": still 403, because that role only lets you see the vault's metadata, not secret contents. <strong>[5]</strong> assigning "Key Vault Secrets User": <strong>200</strong>. <strong>[6]</strong> taking a Storage token to Key Vault: <strong>401</strong> — wrong audience, and the cure is to request a new token with the right <code>resource</code>, not to assign more roles. <strong>[7]</strong> the app has two identities and the role went only to the user-assigned one: without <code>client_id</code> you get 403, with <code>client_id</code> you get 200 — exactly the bug "I granted permission to this identity but the app requested its token as that other one".</p>
<div class="callout ok"><p><strong>Remembering 401 vs 403:</strong> 401 means "your slip is not valid for this door" (wrong audience, expired, missing token) — fix it at the token-request step. 403 means "your slip is valid, but your name is not on the list" — fix it at the role/scope step.</p></div>

<h3>Step-by-step run 3 — lifecycle: delete and recreate the app</h3>
<p>Why do many teams move to user-assigned? Look at two scenarios. This is also a <strong>simulation</strong> (fake, increasing IDs) that keeps the lifecycle rules from the managed-identity overview: a system-assigned identity dies with its resource, a user-assigned one does not; it ignores propagation delay and every other detail.</p>
<pre><code class="language-bash">node chay/azd-2-3-managed-identity/03-vong-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — id là id giả tăng dần; chỉ giữ quy tắc vòng đời, bỏ qua độ trễ lan truyền.

— Kịch bản A: system-assigned —
1. tạo app (bật system-assigned) principalId=pid-sys-0001, gán Storage Blob Data Reader  -&gt; đọc blob: ĐƯỢC 
2. xoá app: danh tính biến mất; gán quyền mồ côi (không còn chủ): ["pid-sys-0001"]
3. tạo lại app CÙNG TÊN: principalId mới=pid-sys-0002  -&gt; đọc blob: BỊ TỪ CHỐI
4. gán quyền lại cho id mới                           -&gt; đọc blob: ĐƯỢC 

— Kịch bản B: user-assigned —
1. tạo identity riêng principalId=pid-uai-0003, gán Storage Blob Data Reader, gắn vào app-labflow-b -&gt; đọc blob: ĐƯỢC 
2. xoá app rồi tạo lại, gắn lại identity cũ            -&gt; đọc blob: ĐƯỢC  (principalId vẫn pid-uai-0003)
3. gắn cùng identity vào app staging, không gán thêm gì -&gt; đọc blob: ĐƯỢC 
4. xoá chính identity: cả hai app mất quyền             -&gt; app-b: BỊ TỪ CHỐI, staging: BỊ TỪ CHỐI
   gán quyền mồ côi còn lại: ["pid-sys-0001","pid-uai-0003"]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I just recreated the app with the same name, so why 403?"</strong> With system-assigned, recreating the resource (delete then create, or IaC forcing a replacement) produces a <em>new</em> principalId. The old role is still there but tied to a dead identity — the portal shows something like "Identity not found" — and the new app has no permission at all. How to avoid it: use user-assigned (grant once), or let IaC assign the role in the same deployment, and clean up orphaned assignments.</p></div>
<p>One related place: deployment slots (you will learn them in lesson 4.3). According to the App Service documentation, managed identity configuration is <em>specific to each slot</em>, so enabling system-assigned gives the staging slot its own identity that needs its own permissions; a user-assigned identity shared by prod and staging avoids granting twice.</p>

<h3>Step-by-step run 4 — take inventory of an application's secrets</h3>
<p>Back to your lead's question: in the app's configuration, what can go entirely, and what must stay? This is <strong>not an Azure simulation</strong>; it is a lookup table the author made from the documentation, reading the file <code>bi-mat-mau.json</code> (key names and where they are used only — no secret value) so you can practise the inventory mindset:</p>
<pre><code class="language-bash">node chay/azd-2-3-managed-identity/04-kiem-ke-bi-mat.mjs</code></pre>
<div class="out">Kiểm kê bí mật của LabFlow (mẫu) — cái nào managed identity thay được?

BỎ ĐƯỢC          STORAGE_ACCOUNT_KEY      Azure Blob Storage                 -&gt; managed identity + role Storage Blob Data Contributor
BỎ ĐƯỢC          ACR_PASSWORD             Azure Container Registry           -&gt; managed identity + role AcrPull
BỎ ĐƯỢC          KEYVAULT_CLIENT_SECRET   Azure Key Vault                    -&gt; chỉ tồn tại khi app ở ngoài Azure/đăng nhập bằng service principal; app đã ở trên Azure thì bỏ: managed identity + role Key Vault Secrets User
KIỂM TÀI LIỆU    DATABASE_URL             PostgreSQL flexible server         -&gt; có xác thực Microsoft Entra — đọc bài 6.3 rồi quyết
KIỂM TÀI LIỆU    REDIS_URL                Redis                              -&gt; tuỳ dịch vụ Redis bạn dùng — đọc tài liệu của chính dịch vụ đó
GIỮ + KEY VAULT  JWT_SIGNING_KEY          chính ứng dụng                     -&gt; bí mật của riêng app: cất trong Key Vault, đọc bằng managed identity
GIỮ + KEY VAULT  SMTP_PASSWORD            dịch vụ email bên ngoài            -&gt; ngoài Azure nên không có managed identity: cất trong Key Vault
GIỮ + KEY VAULT  R2_ACCESS_KEY            Cloudflare R2 (không phải Azure)   -&gt; ngoài Azure nên không có managed identity: cất trong Key Vault

Tổng 8: bỏ được 3, cần kiểm tài liệu 2, vẫn phải giữ (cất Key Vault) 3.
Nhận xét: managed identity không xoá hết bí mật — nó xoá cái bí mật dùng để MỞ các két khác.</div>
<p>The lesson of the table: a managed identity can only replace secrets used to <em>enter Azure services that support Entra ID sign-in</em>. Keys of services outside Azure (email, another vendor's image storage) or the app's own token-signing key still have to exist — the difference is that they live in Key Vault and the app fetches them with its managed identity. The <code>KEYVAULT_CLIENT_SECRET</code> row: this secret <em>only exists</em> when the app runs outside Azure or signs in to Key Vault with a service principal that has a password. If the app already runs on Azure it can go — replaced by a managed identity + the Key Vault Secrets User role, exactly as in the lab below. The "KIỂM TÀI LIỆU" label means: do not trust the author — open the documentation page of that very service to see whether it supports Entra ID authentication.</p>

<h3>The same idea as code (Terraform azurerm)</h3>
<p>Real teams do not click in the portal; they declare in IaC (Infrastructure as Code — infrastructure declared in code, chapter 10). Below is the file <code>tf/main.tf</code>: a user-assigned identity, a role assignment for it on a storage account, and a web app that attaches that identity. The file passes a real <code>terraform fmt -check</code> on the authoring machine (Terraform 1.5.7 — an old version; check the registry for a newer version and provider release when you use it for real). Note: azurerm provider 4.x <strong>requires</strong> <code>subscription_id</code> (via <code>var.subscription_id</code> as in the file, or the <code>ARM_SUBSCRIPTION_ID</code> environment variable); without it <code>init</code>/<code>plan</code> will not work even though <code>fmt</code> passes, because <code>fmt</code> only checks formatting. The file is an illustrative skeleton: resource names, <code>service_plan_id</code> and the subscription must be replaced with your own before real use. It is <strong>not applied</strong>: <code>init</code> must download the azurerm provider from the network, and the authoring machine has no Azure account.</p>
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
  description = "Azure subscription ID (required by azurerm 4.x)"
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

data "azurerm_storage_account" "labflow" {
  name                = "stlabflowdev"
  resource_group_name = "rg-labflow-dev"
}

resource "azurerm_user_assigned_identity" "app" {
  name                = "uai-labflow-app"
  resource_group_name = "rg-labflow-dev"
  location            = "southeastasia"
}

resource "azurerm_role_assignment" "app_blob_reader" {
  scope                = data.azurerm_storage_account.labflow.id
  role_definition_name = "Storage Blob Data Reader"
  principal_id         = azurerm_user_assigned_identity.app.principal_id
}

resource "azurerm_linux_web_app" "api" {
  name                = "app-labflow-dev"
  resource_group_name = "rg-labflow-dev"
  location            = "southeastasia"
  service_plan_id     = "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-dev/providers/Microsoft.Web/serverFarms/plan-labflow-dev"

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  site_config {}
}</code></pre>
<pre><code class="language-bash">node chay/azd-2-3-managed-identity/05-fmt.mjs</code></pre>
<div class="out">$ terraform version | head -1
Terraform v1.5.7
$ terraform fmt -check -diff -no-color tf/
(không in gì — mọi tệp đã đúng định dạng)
mã thoát: 0</div>
<p>Notice the order of dependencies: the identity is created first, the role assignment points at its <code>principal_id</code>, the web app points at its <code>id</code>. That is exactly the advantage of user-assigned stated above: permissions are ready before the app appears.</p>

<h3>Practice on your own account (command sequence)</h3>
<p>This is the lab: one Key Vault and one Node app on App Service reading a secret with a managed identity — 403 before the role is assigned, 200 after. Work in a dedicated resource group so one command removes everything. You need Azure CLI already signed in with <code>az login</code>, a budget already set (lesson 1.4), and your own account must be allowed to create role assignments on the resource group (Owner, or User Access Administrator/RBAC Administrator — Contributor is <em>not</em> enough, lesson 2.2). For App Service plan prices see the official pricing page; no figure is copied here.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 2.3 — app đọc bí mật Key Vault bằng managed identity. Chạy: ./lab.sh &lt;hậu-tố-ngắn, 3-8 ký tự thường/số&gt;
# Cần: đã az login, đã đặt ngân sách (bài 1.4), thư mục này có app.mjs + package.json, lệnh zip (macOS/Linux).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab.sh &lt;hậu-tố-ngắn, ví dụ cuong01&gt;}"
rg="rg-labflow-mi-$suffix"
kv="kv-lf-$suffix"
plan="plan-lf-mi-$suffix"
app="app-lf-mi-$suffix"
loc=southeastasia
runtime="&#36;{RUNTIME:-NODE:22-lts}" # chạy 'az webapp list-runtimes --os-type linux' để xem chuỗi đúng ở thời điểm bạn học

az group create --name "$rg" --location "$loc" --tags owner=cuong env=lab cost=labflow-lab

# 1) Key Vault dùng RBAC; chính BẠN cũng cần role dữ liệu mới ghi được bí mật (Owner của vault chưa đủ — xem bài 2.2)
# (chạy lại script lần hai: vault đã có thì bỏ qua, vì az keyvault create báo lỗi "already exists")
if ! az keyvault show --name "$kv" --resource-group "$rg" --output none 2>/dev/null; then
  az keyvault create --name "$kv" --resource-group "$rg" --location "$loc" --enable-rbac-authorization true
fi
kv_id=$(az keyvault show --name "$kv" --resource-group "$rg" --query id -o tsv)
me=$(az ad signed-in-user show --query id -o tsv)
az role assignment create --assignee-object-id "$me" --assignee-principal-type User &#92;
  --role "Key Vault Secrets Officer" --scope "$kv_id"
echo "Ghi bí mật; quyền vừa gán có thể mất vài phút mới có hiệu lực nên thử lại tối đa khoảng 10 phút..."
for i in $(seq 1 20); do
  if out=$(az keyvault secret set --vault-name "$kv" --name db-password --value "mat-khau-demo-khong-that" --query name -o tsv 2>&1); then
    echo "đã ghi bí mật: $out"; break
  fi
  if [ "$i" -eq 20 ]; then echo "vẫn chưa ghi được, đọc lỗi rồi chạy lại script:"; echo "$out"; exit 1; fi
  echo "lần $i: chưa được, đợi 30 giây"; sleep 30
done

# 2) App Service + managed identity loại system-assigned
az appservice plan create --name "$plan" --resource-group "$rg" --location "$loc" --sku B1 --is-linux
az webapp create --name "$app" --resource-group "$rg" --plan "$plan" --runtime "$runtime"
az webapp config appsettings set --name "$app" --resource-group "$rg" --settings &#92;
  "VAULT_URL=https://$kv.vault.azure.net" SECRET_NAME=db-password
az webapp identity assign --name "$app" --resource-group "$rg"
zip -q -j app.zip app.mjs package.json
az webapp deploy --name "$app" --resource-group "$rg" --src-path app.zip --type zip

echo "== Thử 1: CHƯA gán role — mong đợi httpStatus 403"
curl -s "https://$app.azurewebsites.net/"; echo

# 3) Gán role dữ liệu CHỈ cho identity của app, CHỈ ở phạm vi vault
pid=$(az webapp identity show --name "$app" --resource-group "$rg" --query principalId -o tsv)
az role assignment create --assignee-object-id "$pid" --assignee-principal-type ServicePrincipal &#92;
  --role "Key Vault Secrets User" --scope "$kv_id"
echo "Đợi 1-2 phút cho quyền lan ra rồi gọi lại (có thể phải thử vài lần)..."; sleep 90
echo "== Thử 2: ĐÃ gán role — mong đợi httpStatus 200 và doDaiBiMat 24"
curl -s "https://$app.azurewebsites.net/"; echo</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> (1) the commands creating the vault, plan and web app all return JSON without errors; (2) "Thử 1" prints a JSON line with <code>"httpStatus":403</code> and <code>"maLoi":"Forbidden"</code> — the app got a token but has no role yet; (3) after you assign <code>Key Vault Secrets User</code> and wait, "Thử 2" prints <code>"httpStatus":200</code> and <code>"doDaiBiMat":24</code> (the length of the demo string, not its value). A new role can take a few minutes to spread — if it is still 403, call again a little later. If you see an <code>"loi"</code> field mentioning <code>IDENTITY_ENDPOINT</code>, you are calling from the wrong place (the app must run on App Service). <strong>Done when:</strong> you saw both the 403 and the 200 states while <em>no password at all</em> appears in <code>az webapp config appsettings list</code> (only <code>VAULT_URL</code> and <code>SECRET_NAME</code>).</p></div>
<p>The zip holds just two files: <code>app.mjs</code> (above) and <code>package.json</code>. App Service on Linux starts a Node app with <code>npm start</code>, so <code>package.json</code> must contain <code>"scripts": {"start": "node app.mjs"}</code>, and <code>"type": "module"</code> because <code>app.mjs</code> uses <code>import</code>:</p>
<pre><code class="language-json">{
  "name": "labflow-mi-demo",
  "version": "1.0.0",
  "type": "module",
  "scripts": { "start": "node app.mjs" }
}</code></pre>
<p><strong>Not verified on real Azure.</strong> If the app does not come up, read the log with <code>az webapp log tail --name app-lf-mi-&lt;suffix&gt; --resource-group rg-labflow-mi-&lt;suffix&gt;</code> (you may need to enable app logging first).</p>
<p>Clean up right after (deleting the resource group removes everything inside):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 2.3: xoá resource group (kéo theo app, plan, vault, các gán quyền nằm trong nó).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-don.sh &lt;hậu-tố-ngắn&gt;}"
az group delete --name "rg-labflow-mi-$suffix" --yes --no-wait
rm -f app.zip
# Key Vault bị xoá mềm: tên vault còn giữ chỗ theo thời gian lưu giữ. Muốn dùng lại đúng tên, xem bài 6.4 (purge).</code></pre>

<h3>Common errors</h3>
<p>When you meet a 403, do not poke around at random; trace it in this order:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Which identity is the app using?</div><div class="lz-nsub">Get the principalId with <code>az webapp identity show</code>; check whether <code>client_id</code> is passed (system or user-assigned).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Which roles does that identity hold?</div><div class="lz-nsub">List assignments by principalId; you need a DATA role (e.g. Key Vault Secrets User), not Reader/Contributor.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">At which scope does the role sit?</div><div class="lz-nsub">It must be this vault or a level above it; a grant on a different resource group is useless.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Does the vault use RBAC or access policy?</div><div class="lz-nsub">If the vault is still in access-policy mode, an RBAC role has no effect.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Network and timing</div><div class="lz-nsub">Does the vault's firewall/private endpoint let the app in? A freshly assigned role may need a few minutes to spread.</div></div></div>
</div>
<table>
<thead><tr><th>Symptom</th><th>Frequent cause</th><th>How to trace / fix</th></tr></thead>
<tbody>
<tr><td>403 reading a secret even though a role was assigned</td><td>Granted to the wrong identity (system vs user-assigned); wrong scope; a role with management rights but no data rights (Owner/Contributor/Reader cannot read secret contents when the vault uses RBAC); the vault still uses "access policy" instead of RBAC; the vault firewall blocks the calling network; the grant has simply not spread yet</td><td><code>az webapp identity show</code> for the principalId; <code>az role assignment list --assignee &lt;principalId&gt; --all</code>; check whether the vault has RBAC enabled; retry in a few minutes</td></tr>
<tr><td>401 with a token that looks right</td><td>Token requested for the wrong <code>resource</code> (audience); expired token; no token sent (or a malformed one). Note: forgetting the header when <em>requesting</em> the token gives <strong>HTTP 400 right at the token step</strong> (demo [1]) — it never reaches Key Vault, so it is not a 401</td><td>Decode the token body and read <code>aud</code>; request again with the right <code>resource</code></td></tr>
<tr><td>On a laptop: no managed identity found</td><td>A managed identity exists only on an Azure resource</td><td>Use the SDK (<code>DefaultAzureCredential</code>) and <code>az login</code> during development; grant data permissions to your own account in dev</td></tr>
<tr><td>Recreating the app loses access</td><td>System-assigned changes its principalId when the resource is recreated</td><td>Use user-assigned, or assign the role in the same IaC run; clean up orphaned assignments</td></tr>
<tr><td>A Key Vault reference in app settings does not resolve</td><td>References use the system-assigned identity by default; your app only has a user-assigned one</td><td>Set the app's <code>keyVaultReferenceIdentity</code> property to the identity's resource ID (see the block below)</td></tr>
<tr><td>Permissions changed but it still fails for hours</td><td>Permissions via Entra groups/app roles: managed-identity tokens are cached per resource for about 24 hours, so group changes can take hours to take effect</td><td>Assign Azure roles directly to the identity; the documentation also suggests using a user-assigned identity "like a group" instead of adding/removing identities from an Entra group</td></tr>
<tr><td>Wanting a managed identity for a service outside Azure</td><td>That service does not know your Entra ID</td><td>Keep its key in Key Vault and read it with the managed identity (the conclusion of Run 4)</td></tr>
</tbody></table>
<pre><code class="language-bash">identityResourceId=$(az identity show --resource-group rg-labflow-dev --name uai-labflow-app --query id -o tsv)
az webapp update --resource-group rg-labflow-dev --name app-labflow-dev --set keyVaultReferenceIdentity=$identityResourceId</code></pre>
<p>(The two commands above follow the App Service "Key Vault references" page; they do not run in the lesson because they need an Azure account. Change the names to match your resources.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Give the app Contributor on the whole subscription, it's faster."</strong> When the app is compromised (a code bug, SSRF…), its managed identity's token opens everything that role allows. Overly broad permission turns a small bug into a large incident. Use a narrow data role (Key Vault Secrets User, Storage Blob Data Reader) at the narrowest scope you can — the "least privilege" spirit of lesson 2.2. For instance <code>az webapp identity assign</code> has a <code>--role</code> parameter whose help states a default of Contributor: that is exactly why the lab above splits role assignment into its own command with the role and scope spelled out.</p></div>

<h3>What if… and the attacker's corner</h3>
<ul>
<li><strong>What if an attacker reads the app's source code?</strong> They find no key, because the repo contains none. That is the whole reason this lesson exists: a key that is not in the repo/configuration cannot leak through the repo/configuration. (In AWS lesson 1.5 you saw the same idea: avoid long-lived keys, because long-lived keys are what gets stolen most.)</li>
<li><strong>What if the app has an SSRF flaw?</strong> An attacker can force the server to call an internal address and request a token for the app's own identity. The required header (<code>Metadata: true</code> on a VM, <code>X-IDENTITY-HEADER</code> on App Service) blocks simple SSRF that can only send a bare GET; but if the attacker controls the headers too, that layer no longer helps. The remaining defence is the <strong>blast radius</strong>: a narrow role at a narrow scope, so a stolen token can read only a few secrets. A real incident shows exactly the chain "SSRF → metadata → credential" on the AWS side (see the item right below).</li>
<li><strong>What if you delete a user-assigned identity by mistake?</strong> Every resource attached to it loses permission at once (see Run 3, step 4). Name it clearly (<code>uai-&lt;app&gt;-&lt;env&gt;</code>), add an owner tag, and use the resource lock from lesson 1.5 on important identities.</li>
<li><strong>A real incident: Capital One, 2019 (SSRF → metadata → credential).</strong> According to Capital One's own notice (capitalone.com/digital/facts2019), on 19 July 2019 it determined that an outside individual had gained unauthorized access (the activity occurred on 22–23 March 2019), affecting about 100 million people in the US and about 6 million in Canada; it described the cause as a "configuration vulnerability". The technical mechanism — SSRF against a misconfigured web application firewall, obtaining the temporary keys of the IAM role attached to the EC2 instance from the metadata service, then using them to read data — is as widely retold from the US DOJ charging documents; <em>this lesson did not read the indictment directly, so open the primary source before quoting it</em>. <strong>Defence on AWS:</strong> enable IMDSv2 (metadata v2 requires a session token obtained with a PUT request carrying a header, so a GET-only SSRF cannot fetch the keys) and narrow the role's permissions. <strong>Compared with Azure:</strong> the same thinking — a required header (<code>Metadata: true</code>, <code>X-IDENTITY-HEADER</code>) stops GET-only SSRF, and a narrow role at a narrow scope limits the damage if a token is stolen anyway; but no single layer is enough, so do both (fix the SSRF hole and shrink the role). (Storm-0558, 07/2023, and Midnight Blizzard, 01/2024, in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">lesson 2.4</a> are signing-key and test-account incidents, <em>not</em> about managed identity or SSRF — do not confuse the two kinds.)</li>
</ul>

<h3>cuongthai.com: does one VPS + scripts need a managed identity?</h3>
<p>Today cuongthai.com keeps its secrets in <code>/opt/…/.env</code> on the VPS, and the <code>deploy-nha.sh</code> script pulls the image and swaps the container. With one operator, one server and one <code>.env</code> readable only by the people who must read it, that is acceptable. And because the VPS lives outside Azure, a managed identity <strong>does not apply</strong> there: this identity is tied to a resource running on Azure (machines outside Azure have a separate route through Azure Arc, outside this course). The mechanism of this lesson is worth using when: the app already runs on Azure; several people/environments touch the secrets; you must rotate keys without editing every place; or the customer demands an audit trail of "who read which secret, when". For you: the mental model "the app holds no key, it asks for a token" travels to any cloud (an AWS role, a GCP service account).</p>

<h3>How it works at a company</h3>
<ul>
<li>Apps on Azure have <strong>no</strong> connection string/password in app settings or the repo: a managed identity is used to enter Key Vault, Storage, ACR (AcrPull) and databases that support Entra.</li>
<li>Narrow roles, narrow scopes. For a <em>managed identity</em>, prefer assigning roles directly (or use a user-assigned identity as a group), because when access comes through an Entra group the token is cached for about 24 hours; for <em>people</em>, companies still use Entra groups as usual. Every identity and resource carries owner/environment/cost tags.</li>
<li>User-assigned identities follow a naming convention and are created with Bicep/Terraform in the same run as their role assignments; environments that are created and deleted often tend to use user-assigned.</li>
<li>In the first week an intern usually has only Reader or Contributor on one resource group of the customer. Contributor <em>cannot</em> create role assignments, so when the app needs a new permission you send a request stating: which identity (principalId), which role, which scope, and why — to someone who can (Owner, User Access Administrator or RBAC Administrator). Do not ask for Owner "for convenience".</li>
<li>The vault has diagnostic logs enabled so there is a "who-opened-the-safe ledger" for audits (details in the Key Vault and Monitor chapters).</li>
<li>The deployment pipeline also uses an identity without secrets (workload identity federation) — see lesson 9.4.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1 (intern). What is a managed identity, and why use it instead of a connection string in configuration?</strong> Sample: an identity Azure creates and manages for a resource; the app requests a token from a local endpoint, takes it to the target service, and never stores or rotates a password. Follow-up: "Which service is that token for?" — every token carries one audience (<code>resource</code>). Common mistake: saying "a managed identity is a self-rotating password" — wrong, the app holds no secret at all.</p>
<p><strong>2 (fresher). How do system-assigned and user-assigned differ, and when do you choose each?</strong> Sample: system-assigned shares the resource's lifecycle, one-to-one; user-assigned is a separate resource, attachable to many, living independently. Choose user-assigned when several resources share permissions or resources are often recreated; system-assigned when each resource should have its own identity that dies with it. Follow-up: "Delete and recreate the app with Terraform — what happens to the permissions?" — system-assigned changes its principalId, so the access is lost. Common mistake: calling user-assigned "more secure" — it is not; the difference is lifecycle and sharing.</p>
<p><strong>3 (1–2 years). How does a managed identity differ from an IAM role attached to EC2?</strong> Sample: AWS has an independent role with a trust policy and a permissions policy, and the app receives a temporary key set usable for every service; Azure has no trust policy, the identity is a service principal tied to the resource, permissions are RBAC, and the app receives a token per service; the permission to attach a user-assigned identity to a resource is checked through the role Managed Identity Operator (only approximately like <code>iam:PassRole</code> on AWS; system-assigned needs no such step). Follow-up: "How do an Azure token and AWS temporary keys differ?" — the audience. Common mistake: saying Azure "does not check who may use the identity".</p>
<p><strong>4 (3+ years). The app was just given Key Vault Secrets User yet still gets 403 — how do you trace it?</strong> Sample: confirm which identity the app really uses (principalId, system or user-assigned, whether <code>client_id</code> is passed); check at which scope the role assignment sits; whether the vault uses RBAC or access policy; the vault's firewall/private endpoint; propagation delay; last, groups and token caching. Follow-up: "Why can the vault's owner still not read the secret?" — management permission (control plane) is not data permission (data plane). Common mistake: granting Owner/Contributor "to be sure".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/azd-2-3-managed-identity/02-imds-keyvault.mjs</code> and compare each step [0]–[7] with the explanation above; for every step write one line: is the fault in the TOKEN or in the ROLE?</li>
<li>Run <code>03-vong-doi.mjs</code>; write two sentences: why does scenario A need the role granted twice while scenario B does not?</li>
<li>Open <code>bi-mat-mau.json</code>, add one fake key for a service you use (name only, NO real value), set <code>cach</code> to <code>mi</code>, <code>kiem</code> or <code>giu</code>, and run <code>04-kiem-ke-bi-mat.mjs</code> again.</li>
<li>If you have an Azure account: follow <code>lab.sh</code> in a dedicated resource group, see 403 then 200, then run <code>lab-don.sh</code>.</li>
</ol><p><strong>Done when:</strong> you can say aloud, without looking at the lesson, why assigning another role would not rescue step [6]; and (if you did the lab) you saw exactly the 403 → 200 pair with <code>doDaiBiMat</code> equal to 24, and <code>az group delete</code> has been run.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Managed identity</span><span class="v">The identity of an Azure resource, created by Azure, which also keeps its secret; the app requests tokens instead of holding keys.</span></div>
<div class="kv"><span class="k">System-assigned</span><span class="v">The kind created with the resource and deleted with it; one-to-one.</span></div>
<div class="kv"><span class="k">User-assigned</span><span class="v">The kind created separately as a resource, attachable to many resources, living independently.</span></div>
<div class="kv"><span class="k">Access token</span><span class="v">A time-limited entry slip issued by Entra ID; it states who holds it (oid) and which service it is for (aud).</span></div>
<div class="kv"><span class="k">Audience / resource</span><span class="v">The service a token is for, such as Key Vault or Storage; a token with the wrong audience is rejected (401).</span></div>
<div class="kv"><span class="k">Data plane</span><span class="v">Permission to read/write contents (secrets, blobs), separate from permission to manage the resource.</span></div>
<div class="kv"><span class="k">SSRF (server-side request forgery)</span><span class="v">Tricking a server into calling an internal address — including the token-request address.</span></div>
<div class="kv"><span class="k">Blast radius</span><span class="v">The maximum damage if an identity leaks; narrowed by narrow roles and scopes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A managed identity gives the app an identity that Azure holds, so there is no password to leak or rotate.</li>
<li>The app requests a token at a local endpoint (<code>IDENTITY_ENDPOINT</code> on App Service, the metadata address on a VM) for exactly the <code>resource</code> it needs.</li>
<li>System-assigned lives and dies with its resource; user-assigned is independent, attachable to many, and grantable in advance — so it suits IaC and often-recreated environments.</li>
<li>Unlike AWS: there is no trust policy; permissions are RBAC; tokens are per service instead of a temporary key set usable everywhere.</li>
<li>401 is fixed at the token-request step (audience, expiry); 403 is fixed at the role, scope and which-identity-is-in-use step.</li>
<li>Narrow roles and scopes decide the damage when a token is stolen; for a managed identity assign roles directly rather than via Entra groups (token caching); people still use groups as usual.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Managed identities for Azure resources — overview</span><span class="lc-sub">The official definition, the system-assigned vs user-assigned comparison, and the list of supporting services.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/overview-managed-identity" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Managed identity on App Service</span><span class="lc-sub">IDENTITY_ENDPOINT, IDENTITY_HEADER, the client_id parameter, and the permissions needed to attach an identity to an app and slot.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/managed-identity-best-practice-recommendations" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Recommendations: system- or user-assigned</span><span class="lc-sub">Why many situations favour user-assigned, and the warning about token caching when permissions come through groups.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/how-to-use-vm-token" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">Get a token from a managed identity on a VM</span><span class="lc-sub">The metadata address, the Metadata: true header, and the fields of the response.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Key Vault references for App Service</span><span class="lc-sub">Put secrets into app settings without copying values; how to name a user-assigned identity.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/javascript/api/overview/azure/identity-readme" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">The @azure/identity library for JavaScript</span><span class="lc-sub">DefaultAzureCredential, ManagedIdentityCredential and examples for Node.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/security-identity" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure comparison: security and identity</span><span class="lc-sub">Microsoft's official page comparing the identity services on both sides.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Danh tính cho ứng dụng</span>
<h2>Ứng dụng không cầm khoá: Azure gắn sẵn danh tính vào máy, app chỉ việc xin token</h2>
<p class="lead">Bài 2.1 cho bạn biết ai đứng sau một request (Entra ID), bài 2.2 cho biết danh tính đó được làm gì (RBAC). Bài này giải quyết câu hỏi còn lại của người đi làm: <em>chính ứng dụng của mình</em> lấy "thẻ" ở đâu để đọc Key Vault hay Storage mà không phải cất mật khẩu nào trong cấu hình? Học xong bạn phân biệt được managed identity (danh tính được quản lý) loại system-assigned và user-assigned, đọc được cách app xin token, đối chiếu với IAM role cho EC2, và dò được lỗi 401/403 điển hình.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-2-3-managed-identity/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-2-3-managed-identity/</code> rồi gõ.</p></div>

<h3>Một buổi chiều tuần OJT thứ hai (tình huống giả định)</h3>
<p>Anh lead nhắn: "Em mở app settings của <code>app-labflow-dev</code> xem. Chuỗi kết nối CSDL nằm thẳng trong đó, ai có quyền đọc cấu hình là thấy mật khẩu. Mình bỏ nó đi, cho app tự đăng nhập vào Key Vault." Bạn nhìn màn hình và nảy ra ba câu hỏi: app "đăng nhập" bằng cái gì nếu không có mật khẩu? Cái đó nằm ở đâu? Nếu nó hỏng thì báo lỗi ra sao? Bài này trả lời cả ba, bằng mã bạn chạy lại được.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">AWS 1.5 — Role và thông tin xác thực tạm (STS)</a>: trên AWS, ứng dụng không giữ khoá dài hạn mà "mượn" một role; STS đưa ra bộ khoá tạm có hạn, role cần cả trust policy (ai được mượn) lẫn policy quyền (mượn xong được làm gì). Bài này không dạy lại ý đó; nó chỉ ra Azure làm cùng ý tưởng bằng những mảnh ghép khác nhau.</p></div>
<p>Nếu bạn quên "danh tính của máy" thuộc loại nào trong Entra ID, xem lại <a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">bài 2.1</a> (service principal) và <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a> (role, scope, gán quyền). Chuyện lưu và quản bí mật trong két được dạy ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>; bài này chỉ dùng Key Vault làm "cái két để app mở".</p>

<h3>Liên tưởng: thẻ ra vào gắn liền với chiếc máy</h3>
<p>Nhân viên (người) có thẻ nhân viên do phòng nhân sự cấp — nhưng thẻ nằm trong túi, có thể rơi, bị copy. Còn <strong>managed identity</strong> (danh tính được quản lý) giống chiếc thẻ được <em>hàn vào chính cái máy</em>: máy đứng ở đâu, thẻ ở đó; không ai cầm chìa trong túi, không ai phải nhớ ngày thay thẻ. Muốn mở cửa, máy chỉ việc nói "tôi là máy này" với bộ phận gác cửa nội bộ (một địa chỉ chỉ máy tự gọi được), nhận về một giấy vào cửa ngắn hạn gọi là <strong>token</strong> (mã truy cập có hạn dùng), rồi mang giấy đó tới két sắt. Bảo vệ két đọc giấy: giấy cấp cho két sắt này không? Danh tính trên giấy có role đúng không? Có thì mở.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">App hỏi "bộ phát token"</span><span class="lz-d">Một địa chỉ cục bộ trên máy chủ (App Service, VM…). Từ ngoài internet không gọi tới được.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Azure đối chiếu với Entra ID</span><span class="lz-d">Máy này gắn với danh tính nào? Entra ID cấp token cho đúng danh tính đó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">App nhận token (có hạn)</span><span class="lz-d">Token ghi rõ "dành cho dịch vụ nào" (audience) — vd Key Vault, không dùng được cho Storage.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">App mang token tới Key Vault</span><span class="lz-d">Gửi trong header <code>Authorization: Bearer …</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Key Vault kiểm RBAC</span><span class="lz-d">Danh tính này có role dữ liệu (vd Key Vault Secrets User) ở phạm vi này không? Có ⇒ 200; không ⇒ 403.</span></div>
</div>
<p>Điểm mấu chốt: trong cả năm bước, <strong>không có chuỗi bí mật nào do bạn viết ra, lưu, hay phải xoay vòng</strong>. Bí mật vẫn tồn tại — nhưng do Azure giữ và tự xoay, app không bao giờ thấy.</p>

<h3>Bảng đối chiếu AWS ↔ Azure</h3>
<table>
<thead><tr><th>Việc cần</th><th>AWS</th><th>Azure</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Danh tính cho ứng dụng chạy trên máy/dịch vụ</td><td>IAM role gắn vào EC2 qua instance profile (cũng có ECS task role, Lambda execution role)</td><td>Managed identity bật trên VM, App Service, Functions, AKS…</td><td>AWS: role là thực thể độc lập, bạn viết rồi gắn. Azure: danh tính là một service principal đặc biệt trong Entra ID, sinh ra khi bật trên tài nguyên (hoặc tạo riêng loại user-assigned).</td></tr>
<tr><td>"Ai được mượn danh tính này?"</td><td>Trust policy của role + quyền <code>iam:PassRole</code> khi gắn role</td><td>Không có trust policy. Với system-assigned: chỉ đúng tài nguyên đó dùng được. Với user-assigned: ai có quyền <code>assign</code> trên identity (role Managed Identity Operator) mới gắn được (gần đúng: <code>iam:PassRole</code> cho phép gắn role vào dịch vụ; Managed Identity Operator cho phép gắn user-assigned identity vào tài nguyên — không tương đương hoàn toàn). System-assigned không cần bước này.</td><td>Azure không có mảnh ghép "trust policy" để viết; kiểm soát nằm ở việc ai được gắn và ai được tạo tài nguyên.</td></tr>
<tr><td>"Được làm gì?"</td><td>Policy quyền gắn vào role</td><td>Azure RBAC: gán role cho danh tính ở một phạm vi (bài 2.2)</td><td>Cùng một bảng gán quyền mà người và máy đều dùng.</td></tr>
<tr><td>Lấy thông tin xác thực</td><td>Địa chỉ metadata của EC2 trả về bộ khoá tạm (AccessKeyId, SecretAccessKey, SessionToken) dùng cho mọi dịch vụ AWS</td><td>Địa chỉ metadata/identity endpoint trả về <strong>một access token cho từng dịch vụ</strong> (tham số <code>resource</code>)</td><td>Azure: token gắn một audience; token Key Vault không dùng được ở Storage.</td></tr>
<tr><td>Pod trên Kubernetes</td><td>IRSA hoặc EKS Pod Identity</td><td>Microsoft Entra Workload ID trên AKS</td><td>Chỉ nhắc để biết tên; dạy ở chương AKS (bài 5.2, 5.3).</td></tr>
</tbody></table>
<p>Trang đối chiếu chính thức của Microsoft nằm ở mục link cuối bài. Khi phỏng vấn, hãy nhớ một câu ngắn: <em>AWS đưa cho app bộ khoá tạm dùng mọi nơi; Azure đưa cho app token từng-dịch-vụ, và không có trust policy để viết.</em></p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Entra ID (bài 2.1)</span><span class="lz-v">Trả lời "AI?": quản lý user, group, service principal — trong đó có danh tính của máy.</span></div>
<div class="lz-layer"><span class="lz-k">Managed identity (bài này)</span><span class="lz-v">Trả lời "MÁY NÀY là ai?": một service principal đặc biệt gắn với tài nguyên, không có bí mật để cầm.</span></div>
<div class="lz-layer"><span class="lz-k">Azure RBAC (bài 2.2)</span><span class="lz-v">Trả lời "được làm gì, ở đâu?": gán role cho danh tính đó ở một phạm vi.</span></div>
<div class="lz-layer"><span class="lz-k">Dịch vụ đích (Key Vault, Storage)</span><span class="lz-v">Nhận token, đọc audience và danh tính, rồi kiểm RBAC mới cho vào.</span></div>
</div>
<h3>Hai loại: system-assigned và user-assigned</h3>
<p><strong>System-assigned</strong> (gắn theo hệ thống): bạn bật công tắc trên một tài nguyên — Azure tạo danh tính, gắn chặt vào tài nguyên đó. Xoá tài nguyên thì danh tính biến mất theo, và <em>chỉ</em> tài nguyên đó dùng được nó. <strong>User-assigned</strong> (gắn theo người dùng): bạn tạo danh tính như một tài nguyên riêng (<code>az identity create</code>), rồi gắn vào một hoặc nhiều tài nguyên. Vòng đời của nó độc lập: xoá app không làm mất danh tính.</p>
<table>
<thead><tr><th>Tiêu chí</th><th>System-assigned</th><th>User-assigned</th></tr></thead>
<tbody>
<tr><td>Tạo</td><td>Bật trên tài nguyên</td><td>Tạo riêng như một tài nguyên (cần Microsoft.ManagedIdentity/userAssignedIdentities/write ở resource group)</td></tr>
<tr><td>Vòng đời</td><td>Cùng tài nguyên: xoá tài nguyên ⇒ xoá danh tính</td><td>Độc lập, phải xoá tường minh</td></tr>
<tr><td>Chia sẻ</td><td>Không: một tài nguyên, một danh tính này</td><td>Có: một identity gắn nhiều tài nguyên (vd app prod và slot staging)</td></tr>
<tr><td>Một tài nguyên có thể có</td><td>Một</td><td>Nhiều</td></tr>
<tr><td>Hợp khi</td><td>Mỗi tài nguyên cần danh tính và bộ quyền riêng; muốn danh tính chết theo tài nguyên</td><td>Nhiều tài nguyên dùng chung quyền; tài nguyên hay bị tạo lại (IaC, môi trường tạm); muốn gán quyền TRƯỚC khi tạo tài nguyên</td></tr>
</tbody></table>
<p>Tài liệu "best practice" của Microsoft nghiêng về user-assigned cho nhiều tình huống: quyền gán sẵn trước khi tạo app nên khi triển khai không vướng; người tạo tài nguyên chỉ cần quyền <em>gắn</em> identity, không cần quyền tạo role assignment; và tạo hàng loạt danh tính system-assigned trong thời gian ngắn có thể chạm giới hạn tạo đối tượng của Entra. Một câu hay: tài liệu nói user-assigned identity "dùng được như một nhóm" vì một identity có thể gắn cho nhiều tài nguyên.</p>
<p>Còn một chi tiết: một app có thể có <strong>cả hai</strong> loại cùng lúc. Khi xin token mà không nói rõ identity nào, tài liệu App Service nêu rằng dùng identity system-assigned; muốn dùng user-assigned thì phải kèm <code>client_id</code> (hoặc <code>mi_res_id</code> — chọn identity bằng resource ID thay cho <code>client_id</code>). Bạn sẽ thấy điều đó ở Chạy thử 2.</p>
<p>Vì sao một danh tính có tới <strong>ba loại ID</strong>? Vì ba hệ thống khác nhau gọi nó bằng ba cách: Entra ID biết nó như một <em>principal</em> (đối tượng được cấp quyền), quy trình xin token biết nó như một <em>client</em>, còn Azure Resource Manager biết nó như một <em>tài nguyên</em> có địa chỉ. Dùng nhầm ID là chỗ intern gán sai danh tính nhiều nhất:</p>
<table>
<thead><tr><th>ID</th><th>Dùng ở đâu</th><th>Lấy bằng</th></tr></thead>
<tbody>
<tr><td><code>principalId</code> (= objectId, = <code>oid</code> trong token)</td><td>Gán role: <code>az role assignment create --assignee-object-id</code>, Terraform <code>principal_id</code></td><td><code>az webapp identity show --query principalId</code> hoặc <code>az identity show --query principalId</code></td></tr>
<tr><td><code>clientId</code> (= appId)</td><td>Xin token cho user-assigned: tham số <code>client_id</code>, <code>managedIdentityClientId</code>, biến <code>AZURE_CLIENT_ID</code></td><td><code>az identity show --query clientId</code></td></tr>
<tr><td>Resource ID (<code>/subscriptions/…/userAssignedIdentities/…</code>)</td><td>Gắn identity vào tài nguyên: <code>--identities</code>, <code>keyVaultReferenceIdentity</code>, Terraform <code>identity_ids</code>, <code>mi_res_id</code></td><td><code>az identity show --query id</code></td></tr>
</tbody></table>
<p>Cách nhớ: <strong>cấp quyền ⇒ principalId; xin token ⇒ clientId; gắn vào tài nguyên ⇒ resource ID.</strong></p>

<h3>Ứng dụng xin token như thế nào (nhìn vào bên trong)</h3>
<p>Có hai "cửa" tuỳ nơi chạy, và cả hai đều chỉ gọi được từ chính máy chủ đó:</p>
<ul>
<li><strong>VM</strong>: địa chỉ cố định <code>http://169.254.169.254/metadata/identity/oauth2/token?api-version=2018-02-01&amp;resource=…</code> kèm header <code>Metadata: true</code>.</li>
<li><strong>App Service / Functions</strong>: hai biến môi trường do nền tảng đặt sẵn là <code>IDENTITY_ENDPOINT</code> và <code>IDENTITY_HEADER</code>. App gọi <code>IDENTITY_ENDPOINT?resource=…&amp;api-version=2019-08-01</code> kèm header <code>X-IDENTITY-HEADER</code> có giá trị của <code>IDENTITY_HEADER</code>.</li>
</ul>
<p>Tham số <code>resource</code> chính là "xin giấy vào cửa nào": Key Vault là <code>https://vault.azure.net</code>, Storage là <code>https://storage.azure.com/</code>, Azure Resource Manager là <code>https://management.azure.com/</code>. Phản hồi là JSON có <code>access_token</code>, <code>expires_on</code> (giây kể từ 1970), <code>resource</code>, <code>token_type</code>, <code>client_id</code>. Tài liệu giải thích header bắt buộc này là biện pháp giảm rủi ro SSRF (server side request forgery — lừa máy chủ tự gọi một địa chỉ nội bộ): một request GET trơn do kẻ xấu ép máy chủ gửi đi sẽ không mang đúng header.</p>
<p>Khi giải mã phần thân của token (demo ở Chạy thử 2), bạn sẽ gặp các trường: <code>aud</code> (audience — dịch vụ mà token dành cho), <code>oid</code> (object id của danh tính, chính là <code>principalId</code>), <code>tid</code> (tenant id — Entra tenant của bạn), <code>appid</code> (client id của danh tính). Còn <code>mi_res_id</code> là tham số khi xin token: chọn identity bằng resource ID thay cho <code>client_id</code>.</p>
<p>Thực tế bạn hiếm khi tự gọi HTTP. Bạn dùng SDK: <code>DefaultAzureCredential</code> trong gói <code>@azure/identity</code> thử lần lượt nhiều nguồn danh tính và dùng cái đầu tiên chạy được. Chạy trên Azure nó dùng managed identity; chạy trên laptop nó dùng phiên <code>az login</code> của chính bạn (danh sách các nguồn nó thử nằm ở trang tài liệu về DefaultAzureCredential). Cùng một dòng mã chạy được cả hai nơi — chỉ khác ai đứng sau.</p>
<pre><code class="language-typescript">import { DefaultAzureCredential } from '@azure/identity';
import { SecretClient } from '@azure/keyvault-secrets';

// Không có khoá nào trong mã: credential tự tìm danh tính (managed identity trên Azure, az login trên máy bạn)
const credential = new DefaultAzureCredential();
const client = new SecretClient(process.env.VAULT_URL!, credential);
const secret = await client.getSecret('db-password');
console.log('độ dài bí mật:', secret.value?.length); // đừng in giá trị bí mật ra log</code></pre>
<p>(Đoạn này không chạy trong bài — cần gói npm của Azure và một Key Vault thật; cơ chế bên dưới đã chạy ở "Chạy thử 2" bằng HTTP thuần. Phần user-assigned bên dưới là dòng bạn cần nhất.)</p>
<p>Nếu app dùng <strong>user-assigned</strong>, phải nói cho credential biết identity nào, bằng <code>clientId</code> của nó (xem bảng 3 loại ID ở trên). Hai cách tương đương (tên tuỳ chọn <code>managedIdentityClientId</code> và biến <code>AZURE_CLIENT_ID</code> theo mã nguồn/readme <code>@azure/identity</code> bản hiện hành — kiểm lại khi bạn nâng phiên bản):</p>
<pre><code class="language-typescript">// Cách 1: truyền trong mã
const credential = new DefaultAzureCredential({ managedIdentityClientId: process.env.AZURE_CLIENT_ID });
// Cách 2: không sửa mã, chỉ đặt biến môi trường AZURE_CLIENT_ID=&lt;clientId của user-assigned&gt; trong app settings</code></pre>
<p>Không đặt gì ⇒ trên Azure SDK dùng identity system-assigned (nếu app không có, sẽ lỗi).</p>

<h3>Chạy thử từng bước 1 — để CLI nói cú pháp thật</h3>
<p>Trước khi gõ lệnh trên tài khoản của mình, hãy hỏi chính Azure CLI. Lệnh dưới <strong>chạy thật ở máy soạn</strong> (Azure CLI 2.93.0, không đăng nhập, chỉ <code>--help</code>); máy bạn có thể khác bản.</p>
<pre><code class="language-bash">node chay/azd-2-3-managed-identity/01-az-help.mjs</code></pre>
<div class="out">azure-cli 2.93.0

$ az identity create --help
    --name --resource-name -n [Required] : The name of the identity resource.
    --resource-group -g       [Required] : Name of resource group. You can configure the default
                                           group using &#96;az configure --defaults group=&lt;name&gt;&#96;.

$ az webapp identity assign --help
    --identities           : Space-separated identities to assign. Use '[system]' to refer to the
                             system assigned identity. Default: '[system]'.
    --role                 : Role name or id the managed identity will be assigned.  Default:
                             Contributor.
    --scope                : The scope the managed identity has access to.

$ az role assignment create --help
    --assignee-object-id          : The assignee's object ID (also known as principal ID). Use this
                                    argument instead of '--assignee' to bypass Microsoft Graph query
                                    in case the logged-in account has no permission or the machine
    --assignee-principal-type     : Use with --assignee-object-id to avoid errors caused by
                                    propagation latency in Microsoft Graph.  Allowed values:
                                    ForeignGroup, Group, ServicePrincipal, User.

$ az identity federated-credential create --help
    --identity-name                                   [Required] : The name of the identity
                                                                   resource.
</div>
<p>Ba điều đọc ra từ output. (1) <code>az identity create</code> chỉ cần tên và resource group: đó là cách tạo user-assigned. (2) <code>az webapp identity assign</code> mặc định gán <code>[system]</code>; muốn user-assigned thì truyền ID tài nguyên của identity vào <code>--identities</code>. (3) Cẩn thận dòng <code>--role … Default: Contributor</code>: trợ giúp của lệnh ghi mặc định là Contributor. Đừng đoán lệnh làm gì khi bạn không ghi rõ — hãy luôn tách việc gán role ra bằng <code>az role assignment create</code> với <code>--role</code> và <code>--scope</code> tường minh, như lab dưới đây.</p>

<h3>Chạy thử từng bước 2 — app đối diện "bộ phát token" và Key Vault giả</h3>
<p>Đây là mã app thật của lab (không phụ thuộc gói nào, Node 22+). Nó xin token đúng như mục trên rồi gọi Key Vault, và <em>không bao giờ in giá trị bí mật</em>, chỉ trả độ dài:</p>
<pre><code class="language-javascript">// app.mjs — LabFlow demo: đọc một bí mật Key Vault bằng managed identity.
// Không có khoá/mật khẩu nào trong mã hay trong cấu hình; chỉ cần Node 22+ (fetch có sẵn).
import http from 'node:http';
import { pathToFileURL } from 'node:url';

// Bước 1: hỏi "bộ phát token" gắn sẵn trong máy chủ App Service.
export async function layToken(env, resource) {
  if (!env.IDENTITY_ENDPOINT) throw new Error('không có IDENTITY_ENDPOINT — app đang chạy ngoài Azure?');
  const u = new URL(env.IDENTITY_ENDPOINT);
  u.searchParams.set('api-version', '2019-08-01');
  u.searchParams.set('resource', resource);
  if (env.MI_CLIENT_ID) u.searchParams.set('client_id', env.MI_CLIENT_ID); // chọn managed identity user-assigned
  const r = await fetch(u, { headers: { 'X-IDENTITY-HEADER': env.IDENTITY_HEADER ?? '' } });
  if (!r.ok) throw new Error(&#96;xin token thất bại: HTTP &#36;{r.status}&#96;);
  return (await r.json()).access_token;
}

// Bước 2: mang token đó tới Key Vault (không bao giờ in giá trị bí mật ra ngoài).
export async function docBiMat(env) {
  const token = await layToken(env, 'https://vault.azure.net');
  const r = await fetch(&#96;&#36;{env.VAULT_URL}/secrets/&#36;{env.SECRET_NAME}?api-version=7.4&#96;, {
    headers: { authorization: &#96;Bearer &#36;{token}&#96; },
  });
  const body = await r.json();
  return { httpStatus: r.status, doDaiBiMat: body.value?.length ?? null, maLoi: body.error?.code ?? null };
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  http.createServer(async (_req, res) =&gt; {
    let out;
    try { out = await docBiMat(process.env); } catch (e) { out = { loi: e.message }; }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(out));
  }).listen(Number(process.env.PORT ?? 8080));
}</code></pre>
<p>Máy soạn không có tài khoản Azure, nên demo này là <strong>mô phỏng</strong>: hai máy chủ Node ở <code>127.0.0.1:20450</code> và <code>:20451</code> đóng vai bộ phát token và Key Vault, rồi chạy chính <code>app.mjs</code> ở trên đối diện chúng. Mô phỏng giữ đúng: header bắt buộc, tham số <code>resource</code>, audience của token, và "role phải có quyền dữ liệu <code>getSecret</code>". Mô phỏng <em>bỏ qua</em>: chữ ký JWT, issuer/tenant thật, cache token, độ trễ lan truyền role và mã lỗi thật của dịch vụ.</p>
<pre><code class="language-bash">node chay/azd-2-3-managed-identity/02-imds-keyvault.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo https://learn.microsoft.com/en-us/azure/app-service/overview-managed-identity
Giữ: header bí mật, tham số resource, audience của token, quyền dữ liệu (dataActions) của role.
Bỏ qua: chữ ký JWT, issuer/tenant thật, cache token, độ trễ lan truyền role, mã lỗi thật của dịch vụ.

[0] chạy ngoài Azure (không có IDENTITY_ENDPOINT):
    lỗi: không có IDENTITY_ENDPOINT — app đang chạy ngoài Azure?
[1] xin token nhưng quên header:
    lỗi: xin token thất bại: HTTP 400
[2] xin token đúng, giải mã phần thân (payload):
    aud=https://vault.azure.net  oid=oid-system-0001  tid=tenant-gia-0001  appid=client-system-0001
[3] đọc bí mật khi CHƯA gán role:
    {"httpStatus":403,"doDaiBiMat":null,"maLoi":"Forbidden"}
[4] gán "Key Vault Reader" (chỉ xem metadata) rồi đọc lại:
    {"httpStatus":403,"doDaiBiMat":null,"maLoi":"Forbidden"}
[5] gán thêm "Key Vault Secrets User" ở phạm vi vault rồi đọc lại:
    {"httpStatus":200,"doDaiBiMat":23,"maLoi":null}
[6] mang token của Storage (sai audience) tới Key Vault:
    HTTP 401 {"code":"Unauthorized","message":"token dành cho https://storage.azure.com/, không phải Key Vault"}
[7] app có thêm identity user-assigned; role mới chỉ gán cho nó:
    không client_id (identity system) -&gt; {"httpStatus":403,"doDaiBiMat":null,"maLoi":"Forbidden"}
    client_id của user-assigned       -&gt; {"httpStatus":200,"doDaiBiMat":23,"maLoi":null}</div>
<p>Đọc từng bước: <strong>[0]</strong> chạy ở máy bạn (không có <code>IDENTITY_ENDPOINT</code>) thì app báo lỗi ngay — managed identity chỉ tồn tại trên tài nguyên Azure; ở laptop bạn dùng SDK với <code>az login</code>. <strong>[1]</strong> quên header: bị từ chối. <strong>[2]</strong> token đúng: giải mã phần thân thấy <code>aud</code> là Key Vault và <code>oid</code> là mã danh tính — tức "thẻ" ghi tên người cầm. <strong>[3]</strong> chưa gán role: <strong>403</strong> — đã xác thực xong (biết bạn là ai) nhưng chưa được phép. <strong>[4]</strong> gán role "Key Vault Reader": vẫn 403, vì role này chỉ cho xem metadata của vault, không đọc được nội dung bí mật. <strong>[5]</strong> gán "Key Vault Secrets User": <strong>200</strong>. <strong>[6]</strong> mang token Storage tới Key Vault: <strong>401</strong> — sai audience, và chữa bằng cách xin token mới với đúng <code>resource</code>, không phải bằng cách gán thêm role. <strong>[7]</strong> app có hai danh tính, role chỉ gán cho user-assigned: không kèm <code>client_id</code> thì ra 403, kèm <code>client_id</code> thì 200 — đây chính là lỗi "gán quyền cho identity này nhưng app lại xin token bằng identity kia".</p>
<div class="callout ok"><p><strong>Cách nhớ 401 và 403:</strong> 401 là "giấy của anh không hợp lệ cho cửa này" (sai audience, hết hạn, thiếu token) — sửa ở khâu xin token. 403 là "giấy hợp lệ, anh không có tên trong danh sách" — sửa ở khâu role/phạm vi.</p></div>

<h3>Chạy thử từng bước 3 — vòng đời: xoá và tạo lại app</h3>
<p>Vì sao nhiều đội chuyển sang user-assigned? Hãy xem hai kịch bản. Đây cũng là <strong>mô phỏng</strong> (id giả tăng dần), giữ đúng quy tắc vòng đời trong tài liệu tổng quan managed identity: system-assigned chết cùng tài nguyên, user-assigned thì không; nó bỏ qua độ trễ lan truyền và mọi chi tiết khác.</p>
<pre><code class="language-bash">node chay/azd-2-3-managed-identity/03-vong-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — id là id giả tăng dần; chỉ giữ quy tắc vòng đời, bỏ qua độ trễ lan truyền.

— Kịch bản A: system-assigned —
1. tạo app (bật system-assigned) principalId=pid-sys-0001, gán Storage Blob Data Reader  -&gt; đọc blob: ĐƯỢC 
2. xoá app: danh tính biến mất; gán quyền mồ côi (không còn chủ): ["pid-sys-0001"]
3. tạo lại app CÙNG TÊN: principalId mới=pid-sys-0002  -&gt; đọc blob: BỊ TỪ CHỐI
4. gán quyền lại cho id mới                           -&gt; đọc blob: ĐƯỢC 

— Kịch bản B: user-assigned —
1. tạo identity riêng principalId=pid-uai-0003, gán Storage Blob Data Reader, gắn vào app-labflow-b -&gt; đọc blob: ĐƯỢC 
2. xoá app rồi tạo lại, gắn lại identity cũ            -&gt; đọc blob: ĐƯỢC  (principalId vẫn pid-uai-0003)
3. gắn cùng identity vào app staging, không gán thêm gì -&gt; đọc blob: ĐƯỢC 
4. xoá chính identity: cả hai app mất quyền             -&gt; app-b: BỊ TỪ CHỐI, staging: BỊ TỪ CHỐI
   gán quyền mồ côi còn lại: ["pid-sys-0001","pid-uai-0003"]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi vừa tạo lại app cùng tên mà sao bị 403?"</strong> Với system-assigned, tạo lại tài nguyên (xoá rồi tạo, hoặc IaC buộc phải thay thế) sinh ra một principalId <em>mới</em>. Role cũ vẫn nằm đó nhưng gắn với danh tính đã chết — portal hiện kiểu "Identity not found" (không tìm thấy danh tính) — và app mới chưa có quyền gì. Cách tránh: dùng user-assigned (gán quyền một lần), hoặc để IaC gán role ngay trong cùng đợt triển khai, và dọn các gán quyền mồ côi.</p></div>
<p>Còn một chỗ liên quan: deployment slot (bạn sẽ học ở bài 4.3). Theo tài liệu App Service, cấu hình managed identity là <em>riêng cho từng slot</em>, nên khi bật system-assigned thì slot staging có danh tính riêng cần được cấp quyền riêng; một user-assigned identity dùng chung cho prod và staging tránh được việc phải gán hai lần.</p>

<h3>Chạy thử từng bước 4 — kiểm kê bí mật của một ứng dụng</h3>
<p>Quay lại câu hỏi của anh lead: trong cấu hình của app, thứ nào bỏ được hẳn, thứ nào vẫn phải giữ? Đây <strong>không phải mô phỏng Azure</strong>; nó là một bảng tra do mình lập theo tài liệu, đọc tệp <code>bi-mat-mau.json</code> (chỉ có tên khoá và nơi dùng, không có giá trị bí mật nào) để bạn tập tư duy kiểm kê:</p>
<pre><code class="language-bash">node chay/azd-2-3-managed-identity/04-kiem-ke-bi-mat.mjs</code></pre>
<div class="out">Kiểm kê bí mật của LabFlow (mẫu) — cái nào managed identity thay được?

BỎ ĐƯỢC          STORAGE_ACCOUNT_KEY      Azure Blob Storage                 -&gt; managed identity + role Storage Blob Data Contributor
BỎ ĐƯỢC          ACR_PASSWORD             Azure Container Registry           -&gt; managed identity + role AcrPull
BỎ ĐƯỢC          KEYVAULT_CLIENT_SECRET   Azure Key Vault                    -&gt; chỉ tồn tại khi app ở ngoài Azure/đăng nhập bằng service principal; app đã ở trên Azure thì bỏ: managed identity + role Key Vault Secrets User
KIỂM TÀI LIỆU    DATABASE_URL             PostgreSQL flexible server         -&gt; có xác thực Microsoft Entra — đọc bài 6.3 rồi quyết
KIỂM TÀI LIỆU    REDIS_URL                Redis                              -&gt; tuỳ dịch vụ Redis bạn dùng — đọc tài liệu của chính dịch vụ đó
GIỮ + KEY VAULT  JWT_SIGNING_KEY          chính ứng dụng                     -&gt; bí mật của riêng app: cất trong Key Vault, đọc bằng managed identity
GIỮ + KEY VAULT  SMTP_PASSWORD            dịch vụ email bên ngoài            -&gt; ngoài Azure nên không có managed identity: cất trong Key Vault
GIỮ + KEY VAULT  R2_ACCESS_KEY            Cloudflare R2 (không phải Azure)   -&gt; ngoài Azure nên không có managed identity: cất trong Key Vault

Tổng 8: bỏ được 3, cần kiểm tài liệu 2, vẫn phải giữ (cất Key Vault) 3.
Nhận xét: managed identity không xoá hết bí mật — nó xoá cái bí mật dùng để MỞ các két khác.</div>
<p>Bài học của bảng: managed identity chỉ thay được bí mật dùng để <em>vào các dịch vụ của Azure hỗ trợ đăng nhập bằng Entra ID</em>. Khoá của dịch vụ ngoài Azure (email, nơi lưu ảnh của hãng khác), hay khoá ký token của chính app, vẫn phải tồn tại — chỉ khác là chúng nằm trong Key Vault và app lấy ra bằng managed identity. Riêng hàng <code>KEYVAULT_CLIENT_SECRET</code>: bí mật này <em>chỉ tồn tại</em> khi app chạy ngoài Azure hoặc đăng nhập Key Vault bằng một service principal có mật khẩu. Nếu app đã nằm trên Azure thì bỏ được — thay bằng managed identity + role Key Vault Secrets User, đúng như lab bên dưới. Mục "KIỂM TÀI LIỆU" nghĩa là: đừng tin người viết bài — mở trang tài liệu của đúng dịch vụ để xem có hỗ trợ xác thực bằng Entra ID không.</p>

<h3>Cùng ý tưởng, viết thành mã (Terraform azurerm)</h3>
<p>Đội thật không bấm portal; họ khai báo bằng IaC (Infrastructure as Code — hạ tầng khai báo bằng mã, chương 10). Dưới đây là tệp <code>tf/main.tf</code>: một user-assigned identity, một role assignment cho nó trên storage account, và một web app gắn identity đó. Tệp qua <code>terraform fmt -check</code> thật ở máy soạn (Terraform 1.5.7 — bản cũ; kiểm bản mới và bản provider ở trang registry khi dùng thật). Lưu ý: provider azurerm 4.x <strong>bắt buộc</strong> khai <code>subscription_id</code> (qua biến <code>var.subscription_id</code> như trong tệp, hoặc biến môi trường <code>ARM_SUBSCRIPTION_ID</code>); thiếu nó thì <code>init</code>/<code>plan</code> không chạy được dù <code>fmt</code> vẫn qua, vì <code>fmt</code> chỉ kiểm định dạng. Tệp là khung minh hoạ: tên tài nguyên, <code>service_plan_id</code> và subscription phải thay bằng của bạn trước khi dùng. Nó <strong>chưa được apply</strong>: <code>init</code> cần tải provider azurerm từ mạng, và máy soạn không có tài khoản Azure.</p>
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
  description = "Azure subscription ID (required by azurerm 4.x)"
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

data "azurerm_storage_account" "labflow" {
  name                = "stlabflowdev"
  resource_group_name = "rg-labflow-dev"
}

resource "azurerm_user_assigned_identity" "app" {
  name                = "uai-labflow-app"
  resource_group_name = "rg-labflow-dev"
  location            = "southeastasia"
}

resource "azurerm_role_assignment" "app_blob_reader" {
  scope                = data.azurerm_storage_account.labflow.id
  role_definition_name = "Storage Blob Data Reader"
  principal_id         = azurerm_user_assigned_identity.app.principal_id
}

resource "azurerm_linux_web_app" "api" {
  name                = "app-labflow-dev"
  resource_group_name = "rg-labflow-dev"
  location            = "southeastasia"
  service_plan_id     = "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-dev/providers/Microsoft.Web/serverFarms/plan-labflow-dev"

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  site_config {}
}</code></pre>
<pre><code class="language-bash">node chay/azd-2-3-managed-identity/05-fmt.mjs</code></pre>
<div class="out">$ terraform version | head -1
Terraform v1.5.7
$ terraform fmt -check -diff -no-color tf/
(không in gì — mọi tệp đã đúng định dạng)
mã thoát: 0</div>
<p>Để ý thứ tự phụ thuộc: identity được tạo trước, role assignment trỏ vào <code>principal_id</code> của nó, web app trỏ vào <code>id</code> của nó. Đó chính là lợi thế của user-assigned đã nói ở trên: quyền sẵn sàng trước khi app xuất hiện.</p>

<h3>Thực hành trên tài khoản của bạn (chuỗi lệnh)</h3>
<p>Đây là lab: một Key Vault, một app Node trên App Service đọc bí mật bằng managed identity — trước khi gán role nhận 403, sau khi gán nhận 200. Làm trong một resource group riêng để xoá một lệnh. Cần Azure CLI đã <code>az login</code>, ngân sách đã đặt (bài 1.4), và chính tài khoản bạn đủ quyền tạo role assignment ở resource group (Owner, hoặc User Access Administrator/RBAC Administrator — Contributor <em>không</em> đủ, bài 2.2). Giá App Service plan: xem trang giá chính thức, không chép con số ở đây.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 2.3 — app đọc bí mật Key Vault bằng managed identity. Chạy: ./lab.sh &lt;hậu-tố-ngắn, 3-8 ký tự thường/số&gt;
# Cần: đã az login, đã đặt ngân sách (bài 1.4), thư mục này có app.mjs + package.json, lệnh zip (macOS/Linux).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab.sh &lt;hậu-tố-ngắn, ví dụ cuong01&gt;}"
rg="rg-labflow-mi-$suffix"
kv="kv-lf-$suffix"
plan="plan-lf-mi-$suffix"
app="app-lf-mi-$suffix"
loc=southeastasia
runtime="&#36;{RUNTIME:-NODE:22-lts}" # chạy 'az webapp list-runtimes --os-type linux' để xem chuỗi đúng ở thời điểm bạn học

az group create --name "$rg" --location "$loc" --tags owner=cuong env=lab cost=labflow-lab

# 1) Key Vault dùng RBAC; chính BẠN cũng cần role dữ liệu mới ghi được bí mật (Owner của vault chưa đủ — xem bài 2.2)
# (chạy lại script lần hai: vault đã có thì bỏ qua, vì az keyvault create báo lỗi "already exists")
if ! az keyvault show --name "$kv" --resource-group "$rg" --output none 2>/dev/null; then
  az keyvault create --name "$kv" --resource-group "$rg" --location "$loc" --enable-rbac-authorization true
fi
kv_id=$(az keyvault show --name "$kv" --resource-group "$rg" --query id -o tsv)
me=$(az ad signed-in-user show --query id -o tsv)
az role assignment create --assignee-object-id "$me" --assignee-principal-type User &#92;
  --role "Key Vault Secrets Officer" --scope "$kv_id"
echo "Ghi bí mật; quyền vừa gán có thể mất vài phút mới có hiệu lực nên thử lại tối đa khoảng 10 phút..."
for i in $(seq 1 20); do
  if out=$(az keyvault secret set --vault-name "$kv" --name db-password --value "mat-khau-demo-khong-that" --query name -o tsv 2>&1); then
    echo "đã ghi bí mật: $out"; break
  fi
  if [ "$i" -eq 20 ]; then echo "vẫn chưa ghi được, đọc lỗi rồi chạy lại script:"; echo "$out"; exit 1; fi
  echo "lần $i: chưa được, đợi 30 giây"; sleep 30
done

# 2) App Service + managed identity loại system-assigned
az appservice plan create --name "$plan" --resource-group "$rg" --location "$loc" --sku B1 --is-linux
az webapp create --name "$app" --resource-group "$rg" --plan "$plan" --runtime "$runtime"
az webapp config appsettings set --name "$app" --resource-group "$rg" --settings &#92;
  "VAULT_URL=https://$kv.vault.azure.net" SECRET_NAME=db-password
az webapp identity assign --name "$app" --resource-group "$rg"
zip -q -j app.zip app.mjs package.json
az webapp deploy --name "$app" --resource-group "$rg" --src-path app.zip --type zip

echo "== Thử 1: CHƯA gán role — mong đợi httpStatus 403"
curl -s "https://$app.azurewebsites.net/"; echo

# 3) Gán role dữ liệu CHỈ cho identity của app, CHỈ ở phạm vi vault
pid=$(az webapp identity show --name "$app" --resource-group "$rg" --query principalId -o tsv)
az role assignment create --assignee-object-id "$pid" --assignee-principal-type ServicePrincipal &#92;
  --role "Key Vault Secrets User" --scope "$kv_id"
echo "Đợi 1-2 phút cho quyền lan ra rồi gọi lại (có thể phải thử vài lần)..."; sleep 90
echo "== Thử 2: ĐÃ gán role — mong đợi httpStatus 200 và doDaiBiMat 24"
curl -s "https://$app.azurewebsites.net/"; echo</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> (1) lệnh tạo vault, plan, web app đều trả JSON không lỗi; (2) "Thử 1" in một dòng JSON có <code>"httpStatus":403</code> và <code>"maLoi":"Forbidden"</code> — app đã xin được token nhưng chưa có role; (3) sau khi gán <code>Key Vault Secrets User</code> và chờ, "Thử 2" in <code>"httpStatus":200</code> và <code>"doDaiBiMat":24</code> (đúng độ dài chuỗi demo, không phải giá trị). Quyền mới có thể mất vài phút mới lan ra — nếu vẫn 403, gọi lại sau một lúc. Nếu thấy <code>"loi"</code> nói về <code>IDENTITY_ENDPOINT</code>, bạn đang gọi sai nơi (app phải chạy trên App Service). <strong>Đạt khi:</strong> bạn thấy cả hai trạng thái 403 rồi 200 mà <em>không có mật khẩu nào</em> trong <code>az webapp config appsettings list</code> (chỉ có <code>VAULT_URL</code> và <code>SECRET_NAME</code>).</p></div>
<p>Gói zip chỉ có hai tệp: <code>app.mjs</code> (ở trên) và <code>package.json</code>. App Service Linux khởi động app Node bằng <code>npm start</code>, nên <code>package.json</code> phải có <code>"scripts": {"start": "node app.mjs"}</code>, và <code>"type": "module"</code> vì <code>app.mjs</code> dùng <code>import</code>:</p>
<pre><code class="language-json">{
  "name": "labflow-mi-demo",
  "version": "1.0.0",
  "type": "module",
  "scripts": { "start": "node app.mjs" }
}</code></pre>
<p><strong>Chưa kiểm trên Azure thật.</strong> Nếu app không lên, xem log bằng <code>az webapp log tail --name app-lf-mi-&lt;hậu-tố&gt; --resource-group rg-labflow-mi-&lt;hậu-tố&gt;</code> (có thể cần bật log của app trước).</p>
<p>Dọn lab ngay sau khi xong (xoá resource group kéo theo mọi thứ bên trong):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 2.3: xoá resource group (kéo theo app, plan, vault, các gán quyền nằm trong nó).
set -euo pipefail
suffix="&#36;{1:?dùng: ./lab-don.sh &lt;hậu-tố-ngắn&gt;}"
az group delete --name "rg-labflow-mi-$suffix" --yes --no-wait
rm -f app.zip
# Key Vault bị xoá mềm: tên vault còn giữ chỗ theo thời gian lưu giữ. Muốn dùng lại đúng tên, xem bài 6.4 (purge).</code></pre>

<h3>Lỗi thường gặp</h3>
<p>Khi gặp 403, đừng thử bừa; dò theo đúng thứ tự này:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">App đang dùng danh tính nào?</div><div class="lz-nsub">Lấy principalId bằng <code>az webapp identity show</code>; kiểm có truyền <code>client_id</code> không (system hay user-assigned).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Danh tính đó có role gì?</div><div class="lz-nsub">Liệt kê gán quyền theo principalId; cần role DỮ LIỆU (vd Key Vault Secrets User), không phải Reader/Contributor.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Role nằm ở phạm vi nào?</div><div class="lz-nsub">Phải là vault này hoặc tầng trên nó; gán ở resource group khác thì vô ích.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Vault dùng RBAC hay access policy?</div><div class="lz-nsub">Vault vẫn ở chế độ access policy thì role RBAC không có tác dụng.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Mạng và thời gian</div><div class="lz-nsub">Tường lửa/private endpoint của vault có cho app gọi vào không? Quyền vừa gán có thể cần vài phút để lan ra.</div></div></div>
</div>
<table>
<thead><tr><th>Triệu chứng</th><th>Nguyên nhân hay gặp</th><th>Cách dò / sửa</th></tr></thead>
<tbody>
<tr><td>403 khi đọc bí mật, dù đã gán role</td><td>Gán sai danh tính (system vs user-assigned); sai phạm vi; role chỉ có quyền quản lý chứ không có quyền dữ liệu (Owner/Contributor/Reader không đọc được nội dung bí mật khi vault dùng RBAC); vault vẫn dùng "access policy" thay vì RBAC; tường lửa của vault chặn mạng gọi; vừa gán nên chưa lan ra</td><td><code>az webapp identity show</code> lấy principalId; <code>az role assignment list --assignee &lt;principalId&gt; --all</code>; xem vault bật RBAC chưa; thử lại sau vài phút</td></tr>
<tr><td>401 với token có vẻ đúng</td><td>Xin token cho nhầm <code>resource</code> (audience); token hết hạn; không gửi token (hoặc gửi sai dạng). Lưu ý: quên header khi <em>xin</em> token thì lỗi là <strong>HTTP 400 ngay ở bước xin token</strong> (demo [1]), chưa tới Key Vault nên không phải 401</td><td>Giải mã phần thân token, xem <code>aud</code>; xin lại với <code>resource</code> đúng dịch vụ</td></tr>
<tr><td>Chạy ở laptop báo không tìm thấy managed identity</td><td>Managed identity chỉ có trên tài nguyên Azure</td><td>Dùng SDK (<code>DefaultAzureCredential</code>) và <code>az login</code> khi phát triển; cấp quyền dữ liệu cho tài khoản của bạn ở môi trường dev</td></tr>
<tr><td>Tạo lại app là mất quyền</td><td>System-assigned đổi principalId khi tài nguyên bị tạo lại</td><td>Dùng user-assigned hoặc gán role trong cùng đợt IaC; dọn gán quyền mồ côi</td></tr>
<tr><td>Tham chiếu Key Vault trong app settings không giải ra</td><td>Tham chiếu mặc định dùng identity system-assigned; app của bạn chỉ có user-assigned</td><td>Đặt thuộc tính <code>keyVaultReferenceIdentity</code> của app thành ID tài nguyên của identity (xem khối mã dưới)</td></tr>
<tr><td>Đổi quyền nhưng vẫn lỗi cả giờ</td><td>Cấp quyền qua nhóm Entra/app role: token của managed identity bị cache theo từng resource khoảng 24 giờ, đổi thành viên nhóm có thể mất vài giờ mới hiệu lực</td><td>Gán role Azure trực tiếp cho identity; tài liệu còn gợi ý dùng user-assigned identity "như một nhóm" thay vì thêm/bớt identity khỏi nhóm Entra</td></tr>
<tr><td>Muốn dùng managed identity cho dịch vụ ngoài Azure</td><td>Dịch vụ đó không biết Entra ID của bạn</td><td>Cất khoá của họ trong Key Vault, đọc bằng managed identity (kết luận của Chạy thử 4)</td></tr>
</tbody></table>
<pre><code class="language-bash">identityResourceId=$(az identity show --resource-group rg-labflow-dev --name uai-labflow-app --query id -o tsv)
az webapp update --resource-group rg-labflow-dev --name app-labflow-dev --set keyVaultReferenceIdentity=$identityResourceId</code></pre>
<p>(Hai lệnh trên theo trang "Key Vault references" của App Service; không chạy trong bài vì cần tài khoản Azure. Thay tên cho khớp tài nguyên của bạn.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Cho app quyền Contributor ở cả subscription cho nhanh."</strong> Khi app bị lộ (lỗi mã, SSRF…), token của managed identity mở được mọi thứ role đó cho phép. Quyền quá rộng biến một lỗi nhỏ thành sự cố lớn. Hãy dùng role dữ liệu hẹp (Key Vault Secrets User, Storage Blob Data Reader) ở phạm vi hẹp nhất có thể — đúng tinh thần "quyền tối thiểu" của bài 2.2. Chẳng hạn <code>az webapp identity assign</code> có tham số <code>--role</code> mà trợ giúp ghi mặc định Contributor: chính vì thế lab ở trên tách việc gán role thành lệnh riêng, ghi rõ role và phạm vi.</p></div>

<h3>Nếu… thì sao — và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu kẻ xấu đọc được mã nguồn của app?</strong> Chúng không thấy khoá nào, vì repo không chứa khoá. Đó là toàn bộ lý do bài tồn tại: khoá không nằm trong repo/cấu hình thì không thể rò qua repo/cấu hình. (Ở bài AWS 1.5 bạn đã thấy cùng ý: tránh khoá dài hạn, vì khoá dài hạn là thứ hay bị đánh cắp nhất.)</li>
<li><strong>Nếu ứng dụng có lỗ hổng SSRF?</strong> Kẻ xấu có thể ép máy chủ gọi địa chỉ nội bộ để xin token cho chính danh tính của app. Header bắt buộc (<code>Metadata: true</code> trên VM, <code>X-IDENTITY-HEADER</code> trên App Service) là lớp chặn các SSRF đơn giản chỉ gửi được GET trơn; nhưng nếu kẻ xấu điều khiển được cả header, lớp này không còn tác dụng. Lớp phòng thủ còn lại là <strong>blast radius</strong> (phạm vi thiệt hại): role hẹp, phạm vi hẹp, nên token bị lấy cũng chỉ đọc được một vài bí mật. Có một vụ thật minh hoạ đúng chuỗi "SSRF → metadata → credential" ở bên AWS (xem mục ngay dưới).</li>
<li><strong>Nếu bạn xoá nhầm user-assigned identity?</strong> Mọi tài nguyên đang gắn nó mất quyền cùng lúc (xem Chạy thử 3, bước 4). Đặt tên rõ (<code>uai-&lt;app&gt;-&lt;env&gt;</code>), đặt tag chủ sở hữu, và dùng resource lock ở bài 1.5 cho identity quan trọng.</li>
<li><strong>Sự cố thật: Capital One, 2019 (SSRF → metadata → credential).</strong> Theo thông báo của chính Capital One (capitalone.com/digital/facts2019), ngày 19/07/2019 họ xác định một kẻ ngoài đã truy cập trái phép dữ liệu (hoạt động xảy ra ngày 22–23/03/2019), ảnh hưởng khoảng 100 triệu người ở Mỹ và khoảng 6 triệu ở Canada; nguyên nhân được họ gọi là một "lỗ hổng cấu hình" (configuration vulnerability). Cơ chế kỹ thuật — SSRF vào một web application firewall cấu hình sai, lấy khoá tạm của IAM role gắn vào EC2 từ dịch vụ metadata, rồi dùng khoá đó đọc dữ liệu — là theo lời thuật lại rộng rãi từ hồ sơ truy tố của DOJ; <em>bài này chưa đọc trực tiếp bản cáo trạng, nên hãy mở nguồn gốc trước khi trích dẫn</em>. <strong>Cách phòng bên AWS:</strong> bật IMDSv2 (metadata v2 buộc phải lấy session token bằng request PUT có header, nên SSRF chỉ-GET không lấy được khoá) và giới hạn quyền của role. <strong>Đối chiếu với Azure:</strong> cùng tư duy — header bắt buộc (<code>Metadata: true</code>, <code>X-IDENTITY-HEADER</code>) cản SSRF chỉ-GET, và role hẹp ở phạm vi hẹp giới hạn hậu quả nếu token vẫn bị lấy; nhưng không lớp nào đủ một mình, nên phải chặn cả hai (sửa lỗ SSRF và thu hẹp role). (Storm-0558 07/2023 và Midnight Blizzard 01/2024 ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">bài 2.4</a> là sự cố khoá ký và tài khoản thử nghiệm, <em>không</em> liên quan managed identity hay SSRF — đừng nhầm hai loại.)</li>
</ul>

<h3>cuongthai.com: một VPS + script có cần managed identity không?</h3>
<p>Hiện cuongthai.com giữ bí mật ở <code>/opt/…/.env</code> trên VPS, và script <code>deploy-nha.sh</code> kéo ảnh về rồi tráo container. Với một người vận hành, một máy chủ, một tệp <code>.env</code> chỉ đọc được bởi người cần đọc, cách đó chấp nhận được. Và vì VPS nằm ngoài Azure, managed identity <strong>không áp dụng</strong> ở đó: danh tính này gắn với tài nguyên chạy trên Azure (máy ngoài Azure có lối riêng qua Azure Arc, ngoài phạm vi khoá này). Cơ chế bài này đáng dùng khi: ứng dụng đã chạy trên Azure; có nhiều người/môi trường cùng đụng bí mật; bạn cần xoay khoá mà không sửa từng nơi; hoặc khách hàng yêu cầu truy vết "ai đọc bí mật nào, khi nào". Với bạn: mô hình tư duy "app không cầm khoá, nó xin token" là thứ mang theo được sang bất kỳ cloud nào (AWS role, GCP service account).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>App trên Azure <strong>không</strong> có chuỗi kết nối/mật khẩu trong app settings hay repo: dùng managed identity để vào Key Vault, Storage, ACR (AcrPull), CSDL có hỗ trợ Entra.</li>
<li>Role hẹp, phạm vi hẹp. Với <em>managed identity</em>, ưu tiên gán role trực tiếp (hoặc dùng user-assigned như một nhóm) vì khi cấp qua nhóm Entra, token bị cache khoảng 24 giờ; còn với <em>người</em> thì doanh nghiệp vẫn dùng nhóm Entra bình thường. Mọi identity và tài nguyên có tag chủ sở hữu/môi trường/chi phí.</li>
<li>User-assigned identity đặt tên theo quy ước, tạo bằng Bicep/Terraform cùng đợt với role assignment; môi trường tạo-xoá thường xuyên hay dùng user-assigned.</li>
<li>Tuần đầu intern thường chỉ có Reader hoặc Contributor ở một resource group của khách. Contributor <em>không</em> tạo được role assignment, nên khi app cần quyền mới, bạn gửi yêu cầu có ghi rõ: identity nào (principalId), role nào, phạm vi nào, vì sao — cho người có quyền (Owner, User Access Administrator hoặc RBAC Administrator). Đừng xin Owner "cho tiện".</li>
<li>Vault bật log chẩn đoán để có "sổ ghi ai mở két" phục vụ kiểm toán (chi tiết ở chương Key Vault và Monitor).</li>
<li>Pipeline triển khai cũng dùng danh tính không bí mật (workload identity federation) — xem bài 9.4.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). Managed identity là gì, vì sao dùng thay vì chuỗi kết nối trong cấu hình?</strong> Mẫu: là danh tính do Azure tạo và quản lý cho một tài nguyên; app xin token từ endpoint cục bộ, mang token tới dịch vụ đích, không phải cất hay xoay mật khẩu. Đào sâu: "token đó dành cho dịch vụ nào?" — mỗi token gắn một audience (<code>resource</code>). Lỗi hay gặp: nói "managed identity là mật khẩu tự xoay" — sai, app không giữ bí mật nào.</p>
<p><strong>2 (fresher). System-assigned khác user-assigned thế nào, chọn khi nào?</strong> Mẫu: system gắn vòng đời với tài nguyên, một-một; user là tài nguyên riêng, gắn được nhiều nơi, sống độc lập. Chọn user khi nhiều tài nguyên dùng chung quyền hoặc tài nguyên hay bị tạo lại; system khi muốn mỗi tài nguyên một danh tính riêng chết theo nó. Đào sâu: "xoá rồi tạo lại app bằng Terraform thì chuyện gì với quyền?" — system-assigned đổi principalId nên mất quyền. Lỗi hay gặp: nói user-assigned "bảo mật hơn" — không phải; khác nhau ở vòng đời và chia sẻ.</p>
<p><strong>3 (1–2 năm). Managed identity khác IAM role gắn EC2 ở chỗ nào?</strong> Mẫu: AWS có role độc lập với trust policy và policy quyền, app nhận bộ khoá tạm dùng cho mọi dịch vụ; Azure không có trust policy, danh tính là service principal gắn với tài nguyên, quyền là RBAC, app nhận token cho từng dịch vụ; quyền gắn user-assigned identity vào tài nguyên được kiểm bằng role Managed Identity Operator (chỉ gần đúng với <code>iam:PassRole</code> bên AWS; system-assigned không cần bước này). Đào sâu: "token Azure và khoá tạm AWS khác ở đâu?" — audience. Lỗi hay gặp: nói Azure "không cần kiểm ai được dùng danh tính".</p>
<p><strong>4 (3+ năm). App vừa được gán Key Vault Secrets User nhưng vẫn 403 — bạn dò thế nào?</strong> Mẫu: xác nhận identity nào app thực sự dùng (principalId, system hay user-assigned, có <code>client_id</code> không); xem role assignment ở phạm vi nào; vault dùng RBAC hay access policy; tường lửa/private endpoint của vault; độ trễ lan truyền; cuối cùng là nhóm/cache token. Đào sâu: "vì sao chủ vault vẫn không đọc được bí mật?" — quyền quản lý (control plane) khác quyền dữ liệu (data plane). Lỗi hay gặp: cấp Owner/Contributor "cho chắc".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/azd-2-3-managed-identity/02-imds-keyvault.mjs</code> và đối chiếu từng bước [0]–[7] với đoạn giải thích ở trên; với mỗi bước viết một dòng: lỗi do TOKEN hay do ROLE?</li>
<li>Chạy <code>03-vong-doi.mjs</code>; viết ra hai câu: vì sao kịch bản A cần gán quyền hai lần, còn kịch bản B thì không?</li>
<li>Mở <code>bi-mat-mau.json</code>, thêm một khoá giả của một dịch vụ bạn đang dùng (chỉ tên, KHÔNG giá trị thật), đặt <code>cach</code> là <code>mi</code>, <code>kiem</code> hoặc <code>giu</code> rồi chạy lại <code>04-kiem-ke-bi-mat.mjs</code>.</li>
<li>Nếu có tài khoản Azure: làm theo <code>lab.sh</code> trong một resource group riêng, thấy 403 rồi 200, rồi chạy <code>lab-don.sh</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn trả lời được bằng lời mà không nhìn bài: ở bước [6] vì sao gán thêm role không cứu được; và (nếu làm lab) bạn thấy đúng cặp 403 → 200 với <code>doDaiBiMat</code> bằng 24, và <code>az group delete</code> đã được chạy.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Managed identity (danh tính được quản lý)</span><span class="v">Danh tính của một tài nguyên Azure, do Azure tạo và giữ bí mật; app xin token chứ không cầm khoá.</span></div>
<div class="kv"><span class="k">System-assigned (gắn theo hệ thống)</span><span class="v">Loại sinh ra cùng tài nguyên và bị xoá cùng nó; một-một.</span></div>
<div class="kv"><span class="k">User-assigned (gắn theo người dùng)</span><span class="v">Loại tạo riêng như một tài nguyên, gắn được vào nhiều tài nguyên, sống độc lập.</span></div>
<div class="kv"><span class="k">Access token (mã truy cập)</span><span class="v">Giấy vào cửa có hạn dùng do Entra ID cấp; ghi rõ ai cầm (oid) và dành cho dịch vụ nào (aud).</span></div>
<div class="kv"><span class="k">Audience / resource (đối tượng nhận)</span><span class="v">Dịch vụ mà token dành cho, ví dụ Key Vault hay Storage; token sai audience bị từ chối (401).</span></div>
<div class="kv"><span class="k">Data plane (mặt phẳng dữ liệu)</span><span class="v">Quyền đọc/ghi nội dung (bí mật, blob), tách khỏi quyền quản lý tài nguyên.</span></div>
<div class="kv"><span class="k">SSRF (giả mạo request phía máy chủ)</span><span class="v">Lừa máy chủ tự gọi một địa chỉ nội bộ — kể cả địa chỉ xin token.</span></div>
<div class="kv"><span class="k">Blast radius (phạm vi thiệt hại)</span><span class="v">Mức hư hại tối đa nếu một danh tính bị lộ; thu hẹp bằng role và phạm vi hẹp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Managed identity cho app một danh tính do Azure giữ, nên không còn mật khẩu nào để lộ hay xoay.</li>
<li>App xin token ở endpoint cục bộ (<code>IDENTITY_ENDPOINT</code> trên App Service, địa chỉ metadata trên VM) cho đúng <code>resource</code> cần dùng.</li>
<li>System-assigned sống chết cùng tài nguyên; user-assigned độc lập, gắn nhiều nơi, gán quyền trước được — nên hợp với IaC và môi trường hay tạo lại.</li>
<li>Khác AWS: không có trust policy; quyền là RBAC; token theo từng dịch vụ thay vì bộ khoá tạm dùng cho mọi nơi.</li>
<li>401 sửa ở khâu xin token (audience, hết hạn); 403 sửa ở khâu role, phạm vi và danh tính nào đang được dùng.</li>
<li>Quyền hẹp và phạm vi hẹp quyết định thiệt hại khi token bị lấy; với managed identity nên gán role trực tiếp thay vì qua nhóm Entra (vì cache token); người thì vẫn dùng nhóm bình thường.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Managed identities for Azure resources — tổng quan</span><span class="lc-sub">Định nghĩa chính thức, bảng so sánh system-assigned và user-assigned, danh sách dịch vụ hỗ trợ.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/overview-managed-identity" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Managed identity trên App Service</span><span class="lc-sub">IDENTITY_ENDPOINT, IDENTITY_HEADER, tham số client_id, quyền cần để gắn identity vào app và slot.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/managed-identity-best-practice-recommendations" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Khuyến nghị chọn system hay user-assigned</span><span class="lc-sub">Vì sao nhiều tình huống nên chọn user-assigned, và cảnh báo về cache token khi cấp quyền qua nhóm.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/how-to-use-vm-token" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">Lấy token từ managed identity trên VM</span><span class="lc-sub">Địa chỉ metadata, header Metadata: true, các trường của phản hồi.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Key Vault references cho App Service</span><span class="lc-sub">Đưa bí mật vào app settings mà không chép giá trị; cách chỉ định user-assigned identity.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/javascript/api/overview/azure/identity-readme" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Thư viện @azure/identity cho JavaScript</span><span class="lc-sub">DefaultAzureCredential, ManagedIdentityCredential và ví dụ dùng cho Node.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/security-identity" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Đối chiếu AWS ↔ Azure: bảo mật và danh tính</span><span class="lc-sub">Trang chính thức của Microsoft so sánh dịch vụ danh tính hai bên.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Identity incidents with sources: Storm-0558 (2023) and Midnight Blizzard (2024)|||2.4 — Sự cố danh tính có nguồn: Storm-0558 (2023) và Midnight Blizzard (2024)",
      slug: "azd-2-4-su-co-danh-tinh",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc đúng theo trang MSRC hai sự cố danh tính của Microsoft (khoá ký token bị lấy, tài khoản thử nghiệm không MFA), mô phỏng cơ chế và tự kiểm kê tenant của mình.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Identity incidents with sources</span>
<h2>Two identity incidents at Microsoft itself: a stolen token-signing key, and a test account without MFA</h2>
<p class="lead">Lessons 2.1–2.3 taught how Azure hands out "badges" to people and machines. This lesson looks at what happens when the badge-making step itself is breached: Storm-0558 (published 07/2023) and Midnight Blizzard (published 01/2024). By the end you can retell each incident <em>exactly as the source pages say, no more</em>, explain why a stolen token-signing key is worse than a leaked password, and run an inventory of your own tenant to find your own "test account without MFA".</p>

<h3>Scenario: first week of OJT, your lead says "clean up the test accounts"</h3>
<p>A hypothetical scenario. You have read access to a customer's tenant. Your lead messages: "List every account and app with <code>test</code>, <code>tmp</code> or <code>legacy</code> in the name. Tell me about any nobody owns." It sounds like chores. But the two incidents here show that chore is a real defence line: one began with a token-signing key, the other with exactly the kind of account your lead just asked you to clean up.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/authentication/learn?lessonSlug=auth-4-4-khoa-va-jwks">Authentication 4.4 — Keys, kid, JWKS and rotation without downtime</a>: a server verifies a token with a public key fetched from JWKS by <code>kid</code>, and signing keys are rotated. That is the base for Storm-0558.</p></div>
<p>In this course, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">2.1</a> taught Entra ID, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2</a> taught RBAC and <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3</a> taught managed identity; this lesson does not repeat them but uses them as defences.</p>

<h3>Three source pages, and the rule "say only what the page says"</h3>
<p>Security incidents are easy to retell wrongly: people add a cause they guessed, and next time it is quoted as fact. This lesson relies on three official pages, which I read on 09/12/2026, plus two supporting pages: the MSRC update of 08/03/2024 (for incident 2) and the Microsoft Learn page on mandatory MFA (for the lessons section). Open and read them yourself (link cards at the end).</p>
<table>
<thead><tr><th>Page</th><th>Published</th><th>Says</th><th>Does NOT say</th></tr></thead>
<tbody>
<tr><td>MSRC — Storm-0558</td><td>11/07/2023 (updated 13/07 and 06/09/2023)</td><td>Forged tokens signed with a stolen MSA (consumer account) signing key; email; how Microsoft blocked tokens and replaced the key</td><td>No mention of MFA or of a test account</td></tr>
<tr><td>MSRC — Midnight Blizzard</td><td>19/01/2024</td><td>Password spray against a legacy non-production test tenant account; internal corporate email accessed</td><td>No mention of MFA; the OAuth app details are on the third page</td></tr>
<tr><td>Microsoft Security blog — guidance for responders</td><td>25/01/2024</td><td>The account had no MFA; a legacy test OAuth app with elevated access; attacker techniques</td><td>Not a remediation report by Microsoft</td></tr>
</tbody>
</table>
<p>Consequence: the sentence "the account had no MFA" lives on the <em>third page</em>, not on the MSRC page of 19/01/2024. When you write a report or answer in an interview, you must know which page a sentence comes from. A small tool at the end of the lesson trains that habit.</p>

<h3>Incident 1 — Storm-0558: the token-signing key that was taken</h3>
<p>Analogy: the HR office (Entra ID) makes staff badges and stamps each one with a <strong>seal</strong>. Guards at every door only check the seal: real seal, come in. If an attacker gets the <em>seal itself</em>, they make badges with any name and any expiry, and a guard has nothing to doubt, because the badge never passed through HR. On the web the "seal" is the <strong>token-signing key</strong> (the private key used to make digital signatures) and the badge is the <strong>token</strong>.</p>
<p>According to MSRC (11/07/2023), the sequence was:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">15/05/2023</span><span class="lz-t">Email access begins</span><span class="lz-d">The page says the actor Storm-0558 began accessing email accounts from this date.</span></div>
<div class="lz-step"><span class="lz-k">16/06/2023</span><span class="lz-t">Microsoft starts investigating</span><span class="lz-d">Based on customers reporting unusual email activity.</span></div>
<div class="lz-step"><span class="lz-k">Weeks later</span><span class="lz-t">Scope established</span><span class="lz-d">About 25 organizations in the public cloud affected, including government agencies and related consumer accounts.</span></div>
<div class="lz-step"><span class="lz-k">11/07/2023</span><span class="lz-t">MSRC publishes</span><span class="lz-d">Describes forged authentication tokens, signed with an acquired MSA key, used to reach email through Outlook Web Access and Outlook.com.</span></div>
<div class="lz-step"><span class="lz-k">13/07 and 06/09</span><span class="lz-t">Two updates</span><span class="lz-d">Added material for customers and a link to a post on the results of the technical investigation into key acquisition.</span></div>
</div>
<p>What Microsoft says it did: blocked the use of tokens signed with the stolen key in OWA, replaced the key, blocked tokens issued with that key for the affected consumer customers, and released "defense-in-depth" changes to two token-validation libraries that the page names (<code>Microsoft.IdentityModel</code> and <code>Microsoft.Identity.Web</code>). The page says mitigation is complete for all customers and that customers need take no action.</p>
<p><strong>Who detected it, and the later verdict.</strong> According to the Microsoft Security blog of 14/07/2023 and the "On the Issues" post of 11/07/2023 (both read 09/12/2026), on 16/06/2023 a <em>customer</em> told Microsoft about anomalous Exchange Online access. Practitioners often add that the customer saw it through the mailbox audit log <code>MailItemsAccessed</code> (it records each time a mailbox is accessed, which fits the "look at the access-side log" point below), and that the Cyber Safety Review Board (CSRB, 2024) concluded the intrusion "could have been prevented". But the two pages above do not name that log, and the CISA page hosting the CSRB report refuses automated access so I could not read the original; therefore both points sit in the claims ledger at the end marked NO SOURCE. Read the CSRB report yourself before using them.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding "how the attacker got the key" or "the token-validation bug was X".</strong> The 11/07/2023 page describes the <em>use</em> of the key, and the 06/09/2023 update only points to a separate investigation post that this lesson does not rely on. So this lesson does not state how the key was obtained or the details of any validation flaw. If you need them, read that investigation post first and only then write.</p></div>

<h3>Seeing it: why a stolen signing key is worse than a leaked password</h3>
<p>The simulation below is not Microsoft's system. It uses real RS256 signatures from <code>node:crypto</code> so you can <em>see</em> the consequence: whoever holds the signing key writes tokens with any name, any lifetime and any "issuer". It illustrates the general JWT and JWKS principle only; it does not claim the real attacker did exactly this. Create <code>02-chu-ky.mjs</code> and run it with Node 22+.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải hệ thống của Microsoft) — dùng RS256 thật của node:crypto để cho thấy
// "ai giữ khoá ký thì tự viết được mọi token". Quy tắc kiểm token theo RFC 7519/7517 (iss, aud, exp, kid -&gt; JWKS).
import { generateKeyPairSync, createSign, createVerify } from 'node:crypto';
console.log('MÔ PHỎNG (không phải Microsoft Entra ID thật) — quy tắc theo RFC 7519 (JWT) và RFC 7517 (JWKS); chữ ký RS256 là thật.');
const b64 = (o) =&gt; Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const mk = () =&gt; generateKeyPairSync('rsa', { modulusLength: 2048 });
const kho = { 'kid-consumer-1': mk(), 'kid-enterprise-1': mk() };       // "IdP đồ chơi" có 2 khoá ký
const NOW = 1_800_000_000;                                              // thời điểm giả cố định để kết quả lặp lại
let daPhat = 0;                                                         // số token IdP thật sự phát ra
function ky(kid, claims, privKey = kho[kid].privateKey) {
  const head = b64({ alg: 'RS256', kid }), body = b64(claims);
  const s = createSign('RSA-SHA256').update(&#96;&#36;{head}.&#36;{body}&#96;).sign(privKey).toString('base64url');
  return &#96;&#36;{head}.&#36;{body}.&#36;{s}&#96;;
}
function phat(kid, claims) { daPhat++; return ky(kid, claims); }       // chỉ đường này được ghi vào sổ của IdP
const jwks = new Set(Object.keys(kho));                                 // tập khoá công khai đang tin
const khoaCuaIssuer = { 'iss-consumer': 'kid-consumer-1', 'iss-enterprise': 'kid-enterprise-1' };
function kiem(token, { rangBuocIssuer = false, toiDaGiay = null } = {}) {
  const [h, p, s] = token.split('.');
  const head = JSON.parse(Buffer.from(h, 'base64url')), c = JSON.parse(Buffer.from(p, 'base64url'));
  if (!jwks.has(head.kid)) return 'TỪ CHỐI: kid không còn trong JWKS';
  const ok = createVerify('RSA-SHA256').update(&#96;&#36;{h}.&#36;{p}&#96;).verify(kho[head.kid].publicKey, Buffer.from(s, 'base64url'));
  if (!ok) return 'TỪ CHỐI: chữ ký sai';
  if (c.exp &lt;= NOW) return 'TỪ CHỐI: hết hạn';
  if (c.aud !== 'api://hop-thu') return 'TỪ CHỐI: sai audience';
  if (rangBuocIssuer &amp;&amp; khoaCuaIssuer[c.iss] !== head.kid) return &#96;TỪ CHỐI: iss=&#36;{c.iss} không được ký bằng &#36;{head.kid}&#96;;
  if (toiDaGiay &amp;&amp; c.exp - c.iat &gt; toiDaGiay) return &#96;TỪ CHỐI: thời hạn &#36;{c.exp - c.iat}s vượt trần &#36;{toiDaGiay}s&#96;;
  return &#96;CHẤP NHẬN: &#36;{c.sub} (iss=&#36;{c.iss})&#96;;
}
const that = phat('kid-enterprise-1', { iss: 'iss-enterprise', sub: 'an@congty.example', aud: 'api://hop-thu', iat: NOW - 60, exp: NOW + 3600 });
console.log('&#92;n[1] token thật do IdP phát (1 giờ):          ', kiem(that));
const [h, p, s] = that.split('.'); const p2 = b64({ ...JSON.parse(Buffer.from(p, 'base64url')), sub: 'giamdoc@congty.example' });
console.log('[2] sửa sub trong token thật, giữ chữ ký:     ', kiem(&#96;&#36;{h}.&#36;{p2}.&#36;{s}&#96;));
// kẻ cắp có khoá ký riêng của "consumer" (mô phỏng: lấy từ biến kho, vì trong mô phỏng ta là kẻ cắp)
const gia1 = ky('kid-consumer-1', { iss: 'iss-consumer', sub: 'nan-nhan@congty.example', aud: 'api://hop-thu', iat: NOW, exp: NOW + 10 * 365 * 86400 });
console.log('[3] tự ký bằng khoá bị lấy, hạn 10 năm:       ', kiem(gia1));
const gia2 = ky('kid-consumer-1', { iss: 'iss-enterprise', sub: 'giamdoc@congty.example', aud: 'api://hop-thu', iat: NOW, exp: NOW + 3600 });
console.log('[4] khoá consumer ký, tự xưng iss=enterprise: ', kiem(gia2));
console.log('    …cùng token [4] khi validator RÀNG BUỘC issuer↔khoá:', kiem(gia2, { rangBuocIssuer: true }));
console.log('    …token [3] khi validator đặt trần thời hạn 3600s:   ', kiem(gia1, { toiDaGiay: 3600 }));
const gia3 = ky('kid-enterprise-1', { iss: 'iss-enterprise', sub: 'giamdoc@congty.example', aud: 'api://hop-thu', iat: NOW, exp: NOW + 3600 });
console.log('[5] khoá enterprise bị lấy thì ràng buộc cũng vô dụng:', kiem(gia3, { rangBuocIssuer: true, toiDaGiay: 3600 }));
console.log(&#96;&#92;nSổ của IdP: đã phát &#36;{daPhat} token. Số token [1]–[5] mà bên kiểm chấp nhận nhưng IdP không hề phát: 3 (token [3], [4], [5]).&#96;);
jwks.delete('kid-consumer-1');
console.log('&#92;nThu hồi khoá bị lấy = bỏ kid khỏi JWKS:');
console.log('[3] sau khi bỏ kid-consumer-1:', kiem(gia1));
console.log('[4] sau khi bỏ kid-consumer-1:', kiem(gia2));
console.log('[1] token thật ký bằng kid-enterprise-1 vẫn:', kiem(that));</code></pre>
<p>Output on the authoring machine (RSA keys are random but the conclusion lines do not change):</p>
<div class="out">MÔ PHỎNG (không phải Microsoft Entra ID thật) — quy tắc theo RFC 7519 (JWT) và RFC 7517 (JWKS); chữ ký RS256 là thật.

[1] token thật do IdP phát (1 giờ):           CHẤP NHẬN: an@congty.example (iss=iss-enterprise)
[2] sửa sub trong token thật, giữ chữ ký:      TỪ CHỐI: chữ ký sai
[3] tự ký bằng khoá bị lấy, hạn 10 năm:        CHẤP NHẬN: nan-nhan@congty.example (iss=iss-consumer)
[4] khoá consumer ký, tự xưng iss=enterprise:  CHẤP NHẬN: giamdoc@congty.example (iss=iss-enterprise)
    …cùng token [4] khi validator RÀNG BUỘC issuer↔khoá: TỪ CHỐI: iss=iss-enterprise không được ký bằng kid-consumer-1
    …token [3] khi validator đặt trần thời hạn 3600s:    TỪ CHỐI: thời hạn 315360000s vượt trần 3600s
[5] khoá enterprise bị lấy thì ràng buộc cũng vô dụng: CHẤP NHẬN: giamdoc@congty.example (iss=iss-enterprise)

Sổ của IdP: đã phát 1 token. Số token [1]–[5] mà bên kiểm chấp nhận nhưng IdP không hề phát: 3 (token [3], [4], [5]).

Thu hồi khoá bị lấy = bỏ kid khỏi JWKS:
[3] sau khi bỏ kid-consumer-1: TỪ CHỐI: kid không còn trong JWKS
[4] sau khi bỏ kid-consumer-1: TỪ CHỐI: kid không còn trong JWKS
[1] token thật ký bằng kid-enterprise-1 vẫn: CHẤP NHẬN: an@congty.example (iss=iss-enterprise)</div>
<p>Reading the output line by line:</p>
<ul>
<li><strong>[2]</strong> Editing a real token breaks the signature ⇒ rejected. This is why we trust tokens at all.</li>
<li><strong>[3]</strong> The key holder writes a 10-year token and it is accepted. A signature proves "someone has the key", not "the IdP signed this person in".</li>
<li><strong>[4]</strong> A key of one kind signs a token claiming the other kind: accepted if the verifier only asks "does the signature match any key in the JWKS". Binding each issuer to its own keys blocks this case.</li>
<li><strong>[5]</strong> But if the right kind of key is stolen, every binding is useless: the token meets all conditions. The line "Sổ của IdP" (the IdP's ledger) shows the IdP never issued three of the accepted tokens, so the IdP's sign-in log never sees them.</li>
<li><strong>Revocation</strong> = remove the <code>kid</code> from the JWKS: forged tokens die, real tokens signed with another key live. For a key in real use, revocation also kills valid tokens, which is why it hurts.</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Signing key</span><span class="lz-v">Root of trust: once leaked, every token signed with it is suspect</span></div>
<div class="lz-layer"><span class="lz-k">Token</span><span class="lz-v">Valid signature, name and lifetime chosen by whoever holds the key</span></div>
<div class="lz-layer"><span class="lz-k">Verifier (API, mail, app)</span><span class="lz-v">Sees only the token; check iss, aud, exp, kid, bind issuer to key, cap the lifetime</span></div>
<div class="lz-layer"><span class="lz-k">Log</span><span class="lz-v">The issuing log has no line for a forged token; look at the access-side log (who read which mailbox)</span></div>
</div>
<div class="callout warn"><p><strong>General reasoning, not MSRC's words:</strong> because a forged token sits <em>after</em> the sign-in step, a gate such as MFA at the door does not help against this kind of attack. Do not write that MSRC said so; the 11/07/2023 page does not mention MFA.</p></div>

<h3>Incident 2 — Midnight Blizzard: the test account without MFA</h3>
<div class="callout warn"><p><strong>Warning: the 19/01/2024 figures have been updated.</strong> The sentence "no evidence… source code" below holds only <em>as of 19/01/2024</em>. The MSRC update of 08/03/2024 (the "Update 08/03/2024" paragraph right below) says otherwise. Do not use the 19/01 sentence as the final word.</p></div>
<p>Analogy: a building has badge and fingerprint readers on every main door, but one old storeroom labelled "TEST — temporary" needs only a password at its outer door, and nobody remembers which corridor it connects to.</p>
<p>According to MSRC (19/01/2024): Microsoft detected a nation-state attack on its internal corporate systems on 12/01/2024. From late November 2023 the actor used <strong>password spray</strong> (trying a few common passwords across many accounts) to get into a <em>legacy, non-production test tenant account</em>, then used that account's permissions to access a very small percentage of Microsoft corporate email accounts, including senior leadership and staff in cybersecurity, legal and other functions; some emails and attachments were exfiltrated. MSRC states the attack was not the result of a vulnerability in Microsoft products or services, and that <em>as of the publication date</em> there was no evidence the actor accessed customer environments, production systems, source code or AI systems.</p>
<p>The security blog post of 25/01/2024 adds: that account <strong>did not have MFA enabled</strong>; the attacker lowered detection by targeting few accounts, with few attempts, through distributed residential proxy infrastructure; then used the initial access to find and compromise a <strong>legacy test OAuth app with elevated access</strong> to the corporate environment, created further malicious OAuth apps and a new user account to grant consent, and obtained the Exchange Online role <code>full_access_as_app</code>. The page also says that if the same team deployed the legacy tenant today, mandatory Microsoft policy would ensure MFA is enabled.</p>
<p><strong>Update 08/03/2024</strong> (<a href="https://www.microsoft.com/en-us/msrc/blog/2024/03/update-on-microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard" target="_blank" rel="noopener">MSRC, read 09/12/2026</a>): Microsoft says it has seen evidence that Midnight Blizzard is using information initially exfiltrated from corporate email to gain, or attempt to gain, unauthorized access; this has included access to some source code repositories and internal systems. The page also says some secrets had been shared between customers and Microsoft in email and that Microsoft is reaching out to those customers; it adds that it has "found no evidence that Microsoft-hosted customer-facing systems have been compromised". The investigation is ongoing, so this lesson does not state a final extent of damage.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Late 11/2023 — password spray</div><div class="lz-nsub">Gets into a legacy non-production test tenant account (source: MSRC 19/01/2024; the "no MFA" detail: blog 25/01/2024)</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Uses that account's rights</div><div class="lz-nsub">Finds and compromises a legacy test OAuth app with elevated access (blog 25/01/2024)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Widens access</div><div class="lz-nsub">Creates malicious OAuth apps, grants mailbox access via Exchange Online (blog 25/01/2024)</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Reads some corporate email</div><div class="lz-nsub">Senior leadership, cybersecurity, legal… some emails and attachments taken (MSRC 19/01/2024)</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">12/01/2024 — detected</div><div class="lz-nsub">Microsoft activates its response process, investigates and blocks access (MSRC 19/01/2024)</div></div></div>
</div>
<h3>Seeing it: how password spray slips past account lockout</h3>
<p>The next simulation (not real Entra ID; accounts and addresses are all fake) rebuilds the <em>shape</em> of this attack: a few common passwords, many accounts, slow attempts, a different source address each time. You see two things: in this simulation, per-account lockout never fires; and with the same attacker and the same correct password, mandatory MFA keeps them out.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Microsoft Entra ID thật) — hành vi "password spray" theo mô tả công khai:
// ít mật khẩu thông dụng × nhiều tài khoản, mỗi tài khoản thử rất ít lần, qua nhiều địa chỉ nguồn.
// Tài khoản/mật khẩu/địa chỉ đều GIẢ (địa chỉ nằm trong dải tài liệu RFC 5737).
console.log('MÔ PHỎNG (không phải Microsoft Entra ID thật) — hành vi password spray theo mô tả công khai của Microsoft (blog an ninh 25/01/2024); mọi tài khoản/địa chỉ đều giả.');
let seed = 20450; const rnd = () =&gt; (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const taiKhoan = [
  { ten: 'an', mk: 'Tr0ng-Rat-D@i-Va-Kho-Doan-91', mfa: true }, { ten: 'binh', mk: 'x7#Qm2!vLp0a-ZeRt', mfa: true },
  { ten: 'chi', mk: 'Mat-Khau-Rieng-Cua-Chi-5521!', mfa: true }, { ten: 'dung', mk: 'k9$Wt4@nBv8-QiLa', mfa: true },
  { ten: 'test-legacy', mk: 'Summer2023!', mfa: false },   // tài khoản thử nghiệm cũ, mật khẩu thuộc loại phổ biến
  { ten: 'tmp-demo2', mk: 'Zq3&amp;hJr8-Uv1-Pw', mfa: false }, { ten: 'giamdoc', mk: 'Gd!82-ThuaBaoMat-Lon-Hon-9', mfa: true },
  { ten: 'ketoan', mk: 'Kt@2026-Noi-Bo-Rieng-71', mfa: true },
];
const danhSachPho = ['Password1', 'Welcome2023!', 'Summer2023!', 'Qwerty123!'];
const pool = Array.from({ length: 30 }, (_, i) =&gt; &#96;&#36;{['192.0.2', '198.51.100', '203.0.113'][i % 3]}.&#36;{10 + i}&#96;);
const NGUONG_KHOA = 5;   // số TỰ ĐẶT của mô phỏng, KHÔNG phải mặc định hay cách hoạt động của Entra smart lockout
function chay(batMfaChoTatCa) {
  const loiTheoTk = Object.fromEntries(taiKhoan.map((t) =&gt; [t.ten, 0])); const sk = []; let thua = null; let thoiGian = 0;
  for (const mk of danhSachPho) for (const t of taiKhoan) {
    thoiGian += 20 + Math.floor(rnd() * 40);                      // vài chục giây giữa hai lần thử: "chậm"
    const ip = pool[Math.floor(rnd() * pool.length)];            // mỗi lần một địa chỉ khác
    if (loiTheoTk[t.ten] &gt;= NGUONG_KHOA) continue;               // bị khoá
    if (t.mk !== mk) { loiTheoTk[t.ten]++; sk.push({ gio: thoiGian, ip, tk: t.ten, kq: 'sai-mat-khau' }); continue; }
    const canMfa = batMfaChoTatCa || t.mfa;
    if (canMfa) { sk.push({ gio: thoiGian, ip, tk: t.ten, kq: 'dung-mat-khau-bi-doi-MFA' }); continue; }
    sk.push({ gio: thoiGian, ip, tk: t.ten, kq: 'DANG-NHAP-THANH-CONG' }); thua ??= t.ten;
  }
  return { sk, loiTheoTk, thua };
}
function bao(ten, r) {
  const ipRieng = new Set(r.sk.map((e) =&gt; e.ip)).size, maxTk = Math.max(...Object.values(r.loiTheoTk));
  const maxIp = Math.max(...Object.values(r.sk.reduce((m, e) =&gt; (m[e.ip] = (m[e.ip] ?? 0) + 1, m), {})));
  const tkSai = new Set(r.sk.filter((e) =&gt; e.kq === 'sai-mat-khau').map((e) =&gt; e.tk)).size;
  const doiMfa = r.sk.filter((e) =&gt; e.kq === 'dung-mat-khau-bi-doi-MFA').map((e) =&gt; e.tk);
  console.log(&#96;&#92;n== &#36;{ten}&#96;);
  console.log(&#96;   số lần thử: &#36;{r.sk.length} | địa chỉ nguồn khác nhau: &#36;{ipRieng} | nhiều nhất từ một địa chỉ: &#36;{maxIp} lần&#96;);
  console.log(&#96;   lần sai nhiều nhất trên MỘT tài khoản: &#36;{maxTk} (ngưỡng khoá &#36;{NGUONG_KHOA}, số tự đặt của mô phỏng) ⇒ &#36;{maxTk &gt;= NGUONG_KHOA ? 'có khoá' : 'KHÔNG tài khoản nào bị khoá'}&#96;);
  console.log(&#96;   số tài khoản KHÁC NHAU có lần sai: &#36;{tkSai} trên &#36;{taiKhoan.length}  ← tín hiệu nhìn toàn tenant&#96;);
  console.log(&#96;   kết quả kẻ tấn công: &#36;{r.thua ? 'VÀO ĐƯỢC tài khoản ' + r.thua : 'không vào được tài khoản nào'}&#96;);
  if (doiMfa.length) console.log(&#96;   mật khẩu đúng nhưng bị đòi MFA (tín hiệu đáng báo động): &#36;{doiMfa.join(', ')}&#96;);
}
bao('Kịch bản A — chỉ tài khoản có MFA riêng lẻ (tài khoản thử nghiệm không bật)', chay(false));
bao('Kịch bản B — bắt buộc MFA cho mọi tài khoản', chay(true));</code></pre>
<div class="out">MÔ PHỎNG (không phải Microsoft Entra ID thật) — hành vi password spray theo mô tả công khai của Microsoft (blog an ninh 25/01/2024); mọi tài khoản/địa chỉ đều giả.

== Kịch bản A — chỉ tài khoản có MFA riêng lẻ (tài khoản thử nghiệm không bật)
   số lần thử: 32 | địa chỉ nguồn khác nhau: 18 | nhiều nhất từ một địa chỉ: 5 lần
   lần sai nhiều nhất trên MỘT tài khoản: 4 (ngưỡng khoá 5, số tự đặt của mô phỏng) ⇒ KHÔNG tài khoản nào bị khoá
   số tài khoản KHÁC NHAU có lần sai: 8 trên 8  ← tín hiệu nhìn toàn tenant
   kết quả kẻ tấn công: VÀO ĐƯỢC tài khoản test-legacy

== Kịch bản B — bắt buộc MFA cho mọi tài khoản
   số lần thử: 32 | địa chỉ nguồn khác nhau: 23 | nhiều nhất từ một địa chỉ: 4 lần
   lần sai nhiều nhất trên MỘT tài khoản: 4 (ngưỡng khoá 5, số tự đặt của mô phỏng) ⇒ KHÔNG tài khoản nào bị khoá
   số tài khoản KHÁC NHAU có lần sai: 8 trên 8  ← tín hiệu nhìn toàn tenant
   kết quả kẻ tấn công: không vào được tài khoản nào
   mật khẩu đúng nhưng bị đòi MFA (tín hiệu đáng báo động): test-legacy</div>
<p>Three lessons from the result. (1) In this simulation, a threshold <em>per account</em> is dodged because each account receives only a few failures. (2) The real signal is the <em>tenant-wide</em> view: many different accounts with failures in one time window, and the line "correct password but MFA demanded" is an alarm because the password has leaked. (3) MFA turns "guessed the password" into "has achieved nothing yet". The counts of attempts and source addresses here come from the simulation, not from the real incident. <strong>The lockout threshold of 5 is a number the simulation made up, not the default of Entra smart lockout</strong>; real smart lockout has its own threshold and mechanism (it tells familiar sign-in locations from unfamiliar ones) that this simulation does not reproduce, so do not conclude that real Entra "never locks".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating "test", "tmp", "legacy" accounts as harmless because they are "just for trying".</strong> In this incident that very kind of account was the way in. Test accounts also need an owner, MFA, an expiry date, and no high privilege on the real environment. "Non-production" is a label we attach; an attacker only looks at what the account can do.</p></div>

<h3>Comparing the two: same root "identity", different broken link</h3>
<table>
<thead><tr><th>Point</th><th>Storm-0558 (07/2023)</th><th>Midnight Blizzard (01/2024)</th></tr></thead>
<tbody>
<tr><td>First link</td><td>MSA signing key taken (how: not used in this lesson)</td><td>Password of a legacy test account guessed by password spray</td></tr>
<tr><td>What was abused</td><td>Forged token with a valid signature</td><td>A real sign-in with a real password, then an OAuth app with elevated access</td></tr>
<tr><td>Target</td><td>Email (OWA, Outlook.com)</td><td>Microsoft corporate email</td></tr>
<tr><td>What the page says about customers</td><td>Page says customers need take no action</td><td>No evidence yet (as of 19/01/2024); the page lists no customer action; the 08/03/2024 update adds that secrets shared with customers in email are involved</td></tr>
<tr><td>Lesson for you</td><td>Root keys and secrets: few, heavily protected, with a rotation/revocation plan</td><td>"Side" accounts and apps: inventory, MFA, least privilege, an owner</td></tr>
</tbody>
</table>

<h3>Lessons for your own tenant</h3>
<p>You do not hold Microsoft's signing key, but you hold the same kinds of things at smaller scale. The table links each idea to a place in this course.</p>
<table>
<thead><tr><th>Idea</th><th>What to do in your tenant</th><th>Where to learn</th></tr></thead>
<tbody>
<tr><td>MFA for everyone, test accounts included</td><td>Turn on <em>security defaults</em> (the Microsoft page says tenants created on or after 22/10/2019 may already have it) or a Conditional Access policy requiring MFA</td><td>Link cards at the end; lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">2.1</a></td></tr>
<tr><td>Azure's mandatory MFA applies to you</td><td>The Azure portal requires MFA from 10/2024; Azure CLI, PowerShell, IaC tools and the REST API require MFA for Create/Update/Delete operations from 01/10/2025 (reads do not). So <code>az login</code> with a user account gets an MFA prompt, and scripts running as a user account will break</td><td><a href="https://learn.microsoft.com/en-us/entra/identity/authentication/concept-mandatory-multifactor-authentication" target="_blank" rel="noopener">Microsoft Learn page</a> (read 09/12/2026)</td></tr>
<tr><td>Test accounts hold no real rights</td><td>Roles on the dev resource group, not the subscription; delete when finished</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2 RBAC</a></td></tr>
<tr><td>App registrations have an owner, short-lived secrets, narrow permissions</td><td>List apps, check credential expiry, remove unused high permissions</td><td>This lesson (inventory part)</td></tr>
<tr><td>Service principals and managed identities skip MFA</td><td>The Learn page says workload identities are not affected by mandatory MFA. That means no "second layer" protects a leaked secret: compensate with narrow permissions, short-lived secrets and inventory</td><td>Inventory section below</td></tr>
<tr><td>Hold fewer secrets</td><td>Use managed identity for apps; pipelines use workload identity federation</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4</a></td></tr>
<tr><td>Policy blocks bad configuration</td><td>Use Azure Policy and "owner" and "expires" tags on test resources</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5</a></td></tr>
<tr><td>See the access log</td><td>Send sign-in and activity logs to Log Analytics and set alerts</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3</a> (coming)</td></tr>
</tbody>
</table>
<p>This links straight to the "mandatory policy" sentence of the 25/01/2024 blog: a tenant rebuilt today already forces MFA on user accounts, but not on apps and service principals. That is why the inventory below hunts exactly for those "side" objects.</p>

<h3>Step-by-step run: inventory a tenant with a Node program</h3>
<p>Below is a minimal inventory: it reads a file of fake data and applies five rules drawn from the two incidents (missing MFA; test account holding rights; high-privilege app; app secret too old; dormant account still holding rights). The thresholds 180 and 90 days are this lesson's examples, not Microsoft numbers. Create the two files in an empty folder and run <code>node 04-kiem-ke-tenant.mjs</code>.</p>
<pre><code class="language-json">{
  "ghi_chu": "DỮ LIỆU GIẢ để minh hoạ, không phải của ai. Ngưỡng 180 và 90 ngày là ngưỡng ví dụ của bài, không phải số của Microsoft.",
  "ngay_xet": "2026-12-09",
  "tenant_bat_mfa_cho_tat_ca": false,
  "ngayToiDaChoBiMat": 180,
  "ngayNghiToiDa": 90,
  "quyenCao": ["full_access_as_app", "Mail.ReadWrite", "Directory.ReadWrite.All"],
  "users": [
    { "upn": "an@labflow.example", "loai": "nhan-vien", "mfa": true, "lanDangNhapCuoiNgay": 0, "vaiTro": ["Contributor@rg-labflow-dev"] },
    { "upn": "binh@labflow.example", "loai": "nhan-vien", "mfa": true, "lanDangNhapCuoiNgay": 2, "vaiTro": [] },
    { "upn": "test-legacy@labflow.example", "loai": "thu-nghiem", "mfa": false, "lanDangNhapCuoiNgay": 211, "vaiTro": ["Contributor@sub-labflow"] },
    { "upn": "tmp-demo2@labflow.example", "loai": "thu-nghiem", "mfa": false, "lanDangNhapCuoiNgay": 14, "vaiTro": [] },
    { "upn": "khach@doitac.example", "loai": "khach", "mfa": true, "lanDangNhapCuoiNgay": 40, "vaiTro": ["Reader@rg-labflow-dev"] }
  ],
  "apps": [
    { "ten": "labflow-ci", "chuSoHuu": "an@labflow.example", "bimat": [{ "tuoiNgay": 30 }], "quyen": [], "dungLanCuoiNgay": 1 },
    { "ten": "legacy-mail-test", "chuSoHuu": null, "bimat": [{ "tuoiNgay": 640 }], "quyen": ["full_access_as_app"], "dungLanCuoiNgay": 300 },
    { "ten": "labflow-report", "chuSoHuu": "binh@labflow.example", "bimat": [{ "tuoiNgay": 200 }, { "tuoiNgay": 10 }], "quyen": ["Mail.ReadWrite"], "dungLanCuoiNgay": 3 }
  ]
}</code></pre>
<pre><code class="language-javascript">// Công cụ KIỂM KÊ tự viết (không phải công cụ của Microsoft): đọc kiem-ke-mau.json (dữ liệu giả)
// và áp 5 luật rút ra từ hai sự cố. Trên tenant thật, bạn nạp dữ liệu từ &#96;az ad app list&#96;, v.v.
import { readFileSync } from 'node:fs';
const d = JSON.parse(readFileSync(new URL('./kiem-ke-mau.json', import.meta.url), 'utf8'));
const loi = [];
const them = (luat, doiTuong, ly) =&gt; loi.push({ luat, doiTuong, ly });
for (const u of d.users) {
  if (!u.mfa &amp;&amp; !d.tenant_bat_mfa_cho_tat_ca) them('L1', u.upn, 'không có MFA');
  if (u.loai === 'thu-nghiem' &amp;&amp; u.vaiTro.length &gt; 0) them('L2', u.upn, &#96;tài khoản thử nghiệm đang giữ quyền &#36;{u.vaiTro.join(',')}&#96;);
  if (u.lanDangNhapCuoiNgay &gt; d.ngayNghiToiDa &amp;&amp; u.vaiTro.length &gt; 0) them('L5', u.upn, &#96;&#36;{u.lanDangNhapCuoiNgay} ngày không đăng nhập mà còn quyền&#96;);
}
for (const a of d.apps) {
  const cao = a.quyen.filter((q) =&gt; d.quyenCao.includes(q));
  if (cao.length) them('L3', a.ten, &#96;quyền cao: &#36;{cao.join(',')}&#36;{a.chuSoHuu ? '' : ' và KHÔNG có chủ sở hữu'}&#96;);
  const cu = a.bimat.filter((b) =&gt; b.tuoiNgay &gt; d.ngayToiDaChoBiMat).length;
  if (cu) them('L4', a.ten, &#96;&#36;{cu} bí mật cũ hơn &#36;{d.ngayToiDaChoBiMat} ngày&#96;);
}
const ten = { L1: 'thiếu MFA', L2: 'tài khoản thử nghiệm giữ quyền', L3: 'app quyền cao', L4: 'bí mật app quá cũ', L5: 'tài khoản ngủ đông còn quyền' };
console.log(&#96;Kiểm kê ngày &#36;{d.ngay_xet} — &#36;{d.users.length} user, &#36;{d.apps.length} app (dữ liệu giả)&#96;);
for (const l of loi) console.log(&#96;&#36;{l.luat} [&#36;{ten[l.luat]}] &#36;{l.doiTuong}: &#36;{l.ly}&#96;);
console.log(&#96;Tổng: &#36;{loi.length} phát hiện; đối tượng bị gắn nhiều cờ nhất: &#96; + Object.entries(loi.reduce((m, l) =&gt; (m[l.doiTuong] = (m[l.doiTuong] ?? 0) + 1, m), {})).sort((a, b) =&gt; b[1] - a[1])[0].join(' ×'));</code></pre>
<div class="out">Kiểm kê ngày 2026-12-09 — 5 user, 3 app (dữ liệu giả)
L1 [thiếu MFA] test-legacy@labflow.example: không có MFA
L2 [tài khoản thử nghiệm giữ quyền] test-legacy@labflow.example: tài khoản thử nghiệm đang giữ quyền Contributor@sub-labflow
L5 [tài khoản ngủ đông còn quyền] test-legacy@labflow.example: 211 ngày không đăng nhập mà còn quyền
L1 [thiếu MFA] tmp-demo2@labflow.example: không có MFA
L3 [app quyền cao] legacy-mail-test: quyền cao: full_access_as_app và KHÔNG có chủ sở hữu
L4 [bí mật app quá cũ] legacy-mail-test: 1 bí mật cũ hơn 180 ngày
L3 [app quyền cao] labflow-report: quyền cao: Mail.ReadWrite
L4 [bí mật app quá cũ] labflow-report: 1 bí mật cũ hơn 180 ngày
Tổng: 8 phát hiện; đối tượng bị gắn nhiều cờ nhất: test-legacy@labflow.example ×3</div>
<p>Notice <code>test-legacy</code> gets three flags: that is exactly the "shape" the Midnight Blizzard sources describe. On a real tenant you feed the data with the read-only commands below; <code>lenh-nguoi-hoc.sh</code> passed <code>shellcheck</code> on the authoring machine.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chỉ ĐỌC. Không tạo tài nguyên nào. Cần đã chạy &#96;az login&#96; (bài azd-0-1-lab).
set -euo pipefail
# Dựng biểu thức JMESPath: trường $1 chứa test/tmp/legacy (phân biệt hoa thường nên thử cả dạng viết hoa chữ đầu).
# to_string(...) để trường null (principal đã xoá/chưa phân giải) không làm lệnh báo lỗi kiểu.
loc() { local f="$1" q="" k; for k in test Test tmp Tmp legacy Legacy; do q+="&#36;{q:+ || }contains(to_string($f),'$k')"; done; printf '[?%s]' "$q"; }
az account show --query "{tenant:tenantId, subscription:name}" -o table
echo "--- App registration có test/tmp/legacy trong tên (tên + appId)"
az ad app list --all --query "$(loc displayName).{ten:displayName, appId:appId}" -o table
echo "--- User có test/tmp/legacy trong tên đăng nhập"
az ad user list --query "$(loc userPrincipalName).userPrincipalName" -o tsv
echo "--- Gán quyền (kể cả kế thừa) của principal có test/tmp/legacy"
az role assignment list --all --include-inherited --query "$(loc principalName)" -o table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the first line prints the tenant and subscription name; a table of app registrations; a table of app registrations with <code>test</code>, <code>tmp</code> or <code>legacy</code> in the name; a list of users with one of those three words (it may be empty, and empty is good); a table of role assignments for principals containing one of them, with a scope column so you can see whether the right sits on the subscription or only a resource group. If a command reports missing directory read rights, ask for read access in Entra rather than using an admin account. <strong>Done when:</strong> you can name each account or app "nobody owns" and say why. This lesson only reads, so there is nothing to clean up. The option names match the real <code>--help</code> below. Note: JMESPath filters are case-sensitive (so the command tries <code>test</code>/<code>Test</code>…) and use <code>to_string(…)</code> because <code>principalName</code> can be null (a deleted principal), in which case <code>contains(null,…)</code> raises a type error. I checked this filter syntax with the JMESPath library on fake data containing nulls; <strong>the <code>az</code> commands themselves have still not been run on a real tenant</strong>, so try them on a lab tenant first.</p></div>
<p>This is the real <code>--help</code> of Azure CLI 2.93.0 on the authoring machine (no sign-in, no account touched):</p>
<div class="out">$ az ad app credential list --help   (đoạn đầu)
Command
    az ad app credential list : List an application's password or certificate credential metadata.
    (The content of the password or certificate credential is not retrievable.).

Arguments
    --id    [Required] : Identifier uri, application id, or object id.
    --cert             : Operate on certificate credentials.

$ az role assignment list --help   (đoạn đầu + hai tuỳ chọn --all, --include-inherited)
Command
    az role assignment list : List role assignments.
        By default, only assignments scoped to subscription will be displayed. To view assignments
    --all                       : Show all assignments under the current subscription.
    --include-inherited         : Include assignments applied on parent scopes.</div>
<p>To see the expiry of an app's secrets use <code>az ad app credential list --id &lt;appId&gt; --query "[].endDateTime"</code>; the command returns metadata and never the secret value (as the <code>--help</code> above describes).</p>

<h3>Say only what the source says: a claims ledger</h3>
<p>To build the habit "which page is this sentence on", here is a tiny ledger (data I wrote from the three pages I read and the two supporting pages; not a Microsoft tool). The lines marked as having no source are sentences that sound plausible but that the three pages do not say, so they must not be written as fact.</p>
<pre><code class="language-json">{
  "nguon": {
    "A": "MSRC 11/07/2023 — Storm-0558 (đọc 09/12/2026)",
    "B": "MSRC 19/01/2024 — Midnight Blizzard (đọc 09/12/2026)",
    "C": "Microsoft Security blog 25/01/2024 — guidance for responders (đọc 09/12/2026)",
    "D": "MSRC 08/03/2024 — cập nhật Midnight Blizzard (đọc 09/12/2026)",
    "E": "Microsoft Learn — Mandatory MFA for Azure (cập nhật trang 06/10/2026, đọc 09/12/2026)",
    "F": "Microsoft Security blog 14/07/2023 — Analysis of Storm-0558 techniques (đọc 09/12/2026)"
  },
  "tuyen_bo": [
    {
      "y": "Storm-0558 dùng token giả ký bằng khoá ký MSA consumer bị lấy để vào email",
      "nguon": [
        "A"
      ]
    },
    {
      "y": "Khoảng 25 tổ chức bị ảnh hưởng (Storm-0558)",
      "nguon": [
        "A"
      ]
    },
    {
      "y": "Microsoft đã thay khoá và chặn token ký bằng khoá đó",
      "nguon": [
        "A"
      ]
    },
    {
      "y": "Cách chính xác kẻ tấn công lấy được khoá ký",
      "nguon": []
    },
    {
      "y": "Lỗi nào trong khâu kiểm token cho phép token đó được chấp nhận",
      "nguon": []
    },
    {
      "y": "Midnight Blizzard dùng password spray vào tài khoản test tenant legacy phi sản xuất",
      "nguon": [
        "B",
        "C"
      ]
    },
    {
      "y": "Tài khoản đó không bật MFA",
      "nguon": [
        "C"
      ]
    },
    {
      "y": "Cuộc tấn công KHÔNG do lỗ hổng trong sản phẩm Microsoft",
      "nguon": [
        "B"
      ]
    },
    {
      "y": "Kẻ tấn công dùng app OAuth test cũ có quyền cao",
      "nguon": [
        "C"
      ]
    },
    {
      "y": "Tính đến 19/01/2024 chưa có bằng chứng kẻ tấn công vào môi trường khách hàng, hệ thống production, mã nguồn hay hệ thống AI (số liệu 19/01 đã bị cập nhật ngày 08/03/2024)",
      "nguon": [
        "B"
      ]
    },
    {
      "y": "Vụ Midnight Blizzard xảy ra vì Azure RBAC cấu hình sai",
      "nguon": []
    },
    {
      "y": "Sau 19/01/2024 kẻ tấn công dùng thông tin lấy từ email doanh nghiệp để truy cập hoặc cố truy cập kho mã nguồn và hệ thống nội bộ",
      "nguon": [
        "D"
      ]
    },
    {
      "y": "Ngày 16/06/2023 một khách hàng báo cho Microsoft về truy cập Exchange Online bất thường (Storm-0558)",
      "nguon": [
        "F"
      ]
    },
    {
      "y": "Khách hàng phát hiện Storm-0558 nhờ log kiểm toán MailItemsAccessed",
      "nguon": []
    },
    {
      "y": "CSRB (2024) kết luận vụ Storm-0558 có thể phòng ngừa được",
      "nguon": []
    },
    {
      "y": "Mức độ thiệt hại cuối cùng của vụ Midnight Blizzard",
      "nguon": []
    },
    {
      "y": "Từ 10/2024 portal Azure bắt buộc MFA; từ 01/10/2025 Azure CLI/PowerShell/IaC/REST bắt buộc MFA cho thao tác Create/Update/Delete",
      "nguon": [
        "E"
      ]
    },
    {
      "y": "Managed identity và service principal không bị ảnh hưởng bởi MFA bắt buộc của Azure",
      "nguon": [
        "E"
      ]
    }
  ]
}</code></pre>
<pre><code class="language-javascript">// "Sổ tuyên bố": mỗi câu bạn định viết/nói về sự cố phải chỉ ra được trang nào đã nói. Dữ liệu do bài tự ghi
// theo ba trang đã đọc ngày 09/12/2026 (không phải công cụ của Microsoft, không gọi mạng).
import { readFileSync } from 'node:fs';
const d = JSON.parse(readFileSync(new URL('./tuyen-bo.json', import.meta.url), 'utf8'));
let co = 0, khong = 0;
for (const t of d.tuyen_bo) {
  if (t.nguon.length) { co++; console.log(&#96;CÓ NGUỒN   &#36;{t.nguon.join('+')}  | &#36;{t.y}&#96;); }
  else { khong++; console.log(&#96;KHÔNG NGUỒN —  | &#36;{t.y}  ⇒ không viết như sự thật&#96;); }
}
console.log(&#96;&#92;n&#36;{co} câu có nguồn, &#36;{khong} câu chưa có nguồn đã đọc.&#96;);</code></pre>
<div class="out">CÓ NGUỒN   A  | Storm-0558 dùng token giả ký bằng khoá ký MSA consumer bị lấy để vào email
CÓ NGUỒN   A  | Khoảng 25 tổ chức bị ảnh hưởng (Storm-0558)
CÓ NGUỒN   A  | Microsoft đã thay khoá và chặn token ký bằng khoá đó
KHÔNG NGUỒN —  | Cách chính xác kẻ tấn công lấy được khoá ký  ⇒ không viết như sự thật
KHÔNG NGUỒN —  | Lỗi nào trong khâu kiểm token cho phép token đó được chấp nhận  ⇒ không viết như sự thật
CÓ NGUỒN   B+C  | Midnight Blizzard dùng password spray vào tài khoản test tenant legacy phi sản xuất
CÓ NGUỒN   C  | Tài khoản đó không bật MFA
CÓ NGUỒN   B  | Cuộc tấn công KHÔNG do lỗ hổng trong sản phẩm Microsoft
CÓ NGUỒN   C  | Kẻ tấn công dùng app OAuth test cũ có quyền cao
CÓ NGUỒN   B  | Tính đến 19/01/2024 chưa có bằng chứng kẻ tấn công vào môi trường khách hàng, hệ thống production, mã nguồn hay hệ thống AI (số liệu 19/01 đã bị cập nhật ngày 08/03/2024)
KHÔNG NGUỒN —  | Vụ Midnight Blizzard xảy ra vì Azure RBAC cấu hình sai  ⇒ không viết như sự thật
CÓ NGUỒN   D  | Sau 19/01/2024 kẻ tấn công dùng thông tin lấy từ email doanh nghiệp để truy cập hoặc cố truy cập kho mã nguồn và hệ thống nội bộ
CÓ NGUỒN   F  | Ngày 16/06/2023 một khách hàng báo cho Microsoft về truy cập Exchange Online bất thường (Storm-0558)
KHÔNG NGUỒN —  | Khách hàng phát hiện Storm-0558 nhờ log kiểm toán MailItemsAccessed  ⇒ không viết như sự thật
KHÔNG NGUỒN —  | CSRB (2024) kết luận vụ Storm-0558 có thể phòng ngừa được  ⇒ không viết như sự thật
KHÔNG NGUỒN —  | Mức độ thiệt hại cuối cùng của vụ Midnight Blizzard  ⇒ không viết như sự thật
CÓ NGUỒN   E  | Từ 10/2024 portal Azure bắt buộc MFA; từ 01/10/2025 Azure CLI/PowerShell/IaC/REST bắt buộc MFA cho thao tác Create/Update/Delete
CÓ NGUỒN   E  | Managed identity và service principal không bị ảnh hưởng bởi MFA bắt buộc của Azure

12 câu có nguồn, 6 câu chưa có nguồn đã đọc.</div>

<h3>How companies do it</h3>
<ul>
<li><strong>Customer tenant, intern rights:</strong> usually Reader or Contributor on one resource group. An intern does not create "test" accounts with subscription rights; if you need a test, ask for an account with an owner, MFA and an expiry date.</li>
<li><strong>Regular inventory:</strong> app registrations and credentials have owners and expiry dates; schedule deletion of dormant accounts.</li>
<li><strong>MFA and Conditional Access for everyone</strong>, developers included. Machines use managed identity or workload identity federation so no password has to be held.</li>
<li><strong>Grant rights to groups</strong>, not to individuals; the narrowest scope that works.</li>
<li><strong>Incident reports with citations:</strong> in a post-mortem or presentation, note which page each sentence comes from, and the date read.</li>
</ul>
<h3>What about cuongthai.com</h3>
<p>cuongthai.com has no Entra ID: secrets sit in <code>.env</code> on the VPS, builds happen on the home machine, deploys use a script. Two equivalent lessons still apply. First, "a test holding real rights": on 10/10/2026 running tests on a personal machine with the real R2 key left test junk in the production bucket and an automated run sent real emails; the fix was a "sandbox" mode when not in production, in the spirit of "a test environment must not hold the real keys". Second, if the site signs tokens (JWT), the signing key is also a root secret: keep few copies, keep it out of the repo, and have a way to change it. One VPS plus a script is enough while only a few people hold rights; Entra, MFA and Conditional Access become worth it with many people, many side accounts and customers who demand traceability.</p>

<h3>Interviewers will ask</h3>
<ul>
<li><strong>Intern/fresher — "What is password spray and how does it differ from brute force?"</strong> Model answer: spray tries a few common passwords across many accounts to dodge per-account lockout; brute force tries very many passwords against one account. Follow-up: "How do you defend?" (MFA, ban weak passwords, watch tenant-wide logs). Common mistake: answering only "use a strong password".</li>
<li><strong>Fresher — "Where did the Midnight Blizzard incident start?"</strong> Model answer: password spray against a legacy non-production test account; the 25/01/2024 blog says the account had no MFA. Follow-up: "Which page says MFA?" Mistake: saying the MSRC 19/01/2024 page mentions MFA, or calling it a product vulnerability.</li>
<li><strong>1–2 years — "Why is a stolen signing key worse than a leaked password?"</strong> Model answer: the key holder signs tokens with any name and lifetime, after the sign-in step, leaving no issuing-log line. Follow-up: "How do you revoke, and what does it cost?" (remove the kid from JWKS; valid tokens of that key die too). Mistake: attributing to Storm-0558 a technical cause that is not on the source pages.</li>
<li><strong>3+ years — "How do you inventory a tenant's non-human identities?"</strong> Model answer: list app registrations, credentials and expiry dates, high application permissions, owners, inherited role assignments; move to managed identity or federation; alert on logs. Follow-up: "How do you remove a secret without breaking a running app?" (add a new credential, switch over, then delete the old one). Mistake: deleting at once and causing an outage.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Open the two MSRC pages and the 25/01/2024 blog (link cards below). For each sentence in the "three source pages" table, find the matching passage.</li>
<li>Create an empty folder, copy <code>kiem-ke-mau.json</code> and <code>04-kiem-ke-tenant.mjs</code>, and run with Node 22+. Change <code>ngayToiDaChoBiMat</code> to 20: <code>labflow-ci</code> (a 30-day-old secret) gets an extra L4 flag, for 9 findings. Then try 30: still 8, because rule L4 uses <code>&gt;</code> not <code>&gt;=</code> (exactly 30 days is not "older than 30").</li>
<li>Set <code>tenant_bat_mfa_cho_tat_ca</code> to <code>true</code> and rerun: which rule disappears, which stays, and why?</li>
<li>If you have the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>, run <code>lenh-nguoi-hoc.sh</code> (read-only) and note which accounts or apps "nobody owns".</li>
<li>Write three sentences about one of the incidents, each with its source page in brackets.</li>
</ol><p><strong>Done when:</strong> step 2 prints exactly 8 findings on the first run, 9 with 20 and still 8 with 30, step 3 makes rule L1 disappear while L2 remains, and all three sentences in step 5 name the page that really says it.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Signing key</span><span class="v">The private key used to sign tokens; whoever holds it can create valid tokens.</span></div>
<div class="kv"><span class="k">JWKS (JSON Web Key Set)</span><span class="v">The list of public keys a verifier uses to check signatures, looked up by kid.</span></div>
<div class="kv"><span class="k">Password spray</span><span class="v">Trying a few common passwords across many accounts to dodge per-account lockout.</span></div>
<div class="kv"><span class="k">MFA (multifactor authentication)</span><span class="v">A second factor beyond the password, such as an authenticator app.</span></div>
<div class="kv"><span class="k">OAuth app</span><span class="v">An application granted rights to reach data on a user's behalf or on its own.</span></div>
<div class="kv"><span class="k">Non-production</span><span class="v">A test environment; the label does not reduce the value of rights an account holds.</span></div>
<div class="kv"><span class="k">Security defaults</span><span class="v">Entra's built-in security settings, including a requirement to register for MFA.</span></div>
<div class="kv"><span class="k">MSRC (Microsoft Security Response Center)</span><span class="v">Where Microsoft publishes information about its own incidents and vulnerabilities.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Storm-0558 (MSRC 11/07/2023): forged tokens signed with a stolen MSA signing key were used to reach email; Microsoft blocked them, replaced the key and hardened token-validation libraries.</li>
<li>Midnight Blizzard (MSRC 19/01/2024): password spray against a legacy non-production test tenant account; "no MFA" is in the 25/01/2024 blog, not on the MSRC page; the 19/01 figures were updated on 08/03/2024 (source code, internal systems).</li>
<li>A signing key is the root of trust: once leaked, forged tokens pass every signature check and leave no issuing line at the IdP.</li>
<li>Password spray dodges per-account lockout; look tenant-wide and require MFA. Azure now forces MFA on user accounts, while service principals and managed identities must be protected with narrow permissions and short-lived secrets.</li>
<li>"Test" and "legacy" accounts and apps need an owner, MFA, an expiry and least privilege: inventory them regularly.</li>
<li>Write only what the source says; a plausible sentence with no source is not written as fact.</li>
</ul>
<a class="link-card" href="https://www.microsoft.com/en-us/msrc/blog/2023/07/microsoft-mitigates-china-based-threat-actor-storm-0558-targeting-of-customer-email" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MSRC 11/07/2023 — Storm-0558</span><span class="lc-sub">Primary source for incident 1: the sequence, how Microsoft blocked and replaced the key, the updates.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/msrc/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MSRC 19/01/2024 — Midnight Blizzard</span><span class="lc-sub">Primary source for incident 2: password spray, the legacy test account, the scope known at publication.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/security/blog/2024/01/25/midnight-blizzard-guidance-for-responders-on-nation-state-attack/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Security blog 25/01/2024 — guidance for responders</span><span class="lc-sub">The "no MFA" detail, the legacy test OAuth app, and how to hunt for traces in your tenant.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/msrc/blog/2024/03/update-on-microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MSRC 08/03/2024 — Midnight Blizzard update</span><span class="lc-sub">The attacker used information from email to reach source code repositories and internal systems; secrets shared with customers.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/authentication/concept-mandatory-multifactor-authentication" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Mandatory MFA for Azure (Microsoft Learn)</span><span class="lc-sub">Rollout for the portal, CLI, PowerShell, IaC and REST; workload identities are not affected.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/security-defaults" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Security defaults in Microsoft Entra ID</span><span class="lc-sub">The built-in setting that turns on MFA; when it applies and when to move to Conditional Access.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/conditional-access/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Conditional Access — overview</span><span class="lc-sub">Write a rule "sign-in must pass MFA" by user, application and context.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity-platform/signing-key-rollover" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Signing key rollover in the Microsoft identity platform</span><span class="lc-sub">Why applications must read keys from metadata rather than pin one key.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Sự cố danh tính có nguồn</span>
<h2>Hai vụ danh tính ở chính Microsoft: một chìa ký token bị lấy, một tài khoản thử nghiệm không có MFA</h2>
<p class="lead">Bài 2.1–2.3 dạy bạn cách Azure cấp "thẻ" cho người và cho máy. Bài này xem điều gì xảy ra khi chính khâu cấp thẻ bị khoét: Storm-0558 (công bố 07/2023) và Midnight Blizzard (công bố 01/2024). Học xong bạn kể lại được từng vụ <em>đúng như trang nguồn nói, không hơn</em>, hiểu vì sao một khoá ký token bị lấy nguy hiểm hơn một mật khẩu bị lộ, và tự chạy được một bản kiểm kê tenant để tìm "tài khoản thử nghiệm không MFA" của chính mình.</p>

<h3>Tình huống: tuần đầu OJT, anh lead giao "dọn tài khoản test"</h3>
<p>Tình huống giả định. Bạn được cấp quyền đọc trên tenant của khách. Anh lead nhắn: "Em liệt kê giúp anh mọi tài khoản và app có chữ <code>test</code>, <code>tmp</code>, <code>legacy</code> trong tên. Cái nào không ai nhận thì báo anh." Nghe như việc vặt. Nhưng hai vụ trong bài này cho thấy việc vặt đó chính là phòng tuyến: một vụ bắt đầu từ chiếc chìa ký token, một vụ bắt đầu từ đúng loại tài khoản mà anh lead vừa nhờ bạn dọn.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/authentication/learn?lessonSlug=auth-4-4-khoa-va-jwks">Authentication 4.4 — Khoá, kid, JWKS, và xoay vòng không ngừng dịch vụ</a>: máy chủ kiểm token bằng khoá công khai lấy từ JWKS theo <code>kid</code>, và khoá ký được xoay vòng. Đây là nền để hiểu Storm-0558.</p></div>
<p>Trong khoá này, bài <a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">2.1</a> dạy Entra ID, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2</a> dạy RBAC và <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3</a> dạy managed identity; bài này không dạy lại mà dùng chúng làm "biện pháp phòng".</p>

<h3>Ba trang nguồn, và luật "chỉ nói điều trang nói"</h3>
<p>Sự cố bảo mật rất dễ bị kể sai: người ta thêm nguyên nhân mình đoán, rồi lần sau dẫn lại thành "sự thật". Bài này dựa vào ba trang chính thức, tôi đọc ngày 09/12/2026, cộng hai trang bổ sung: bản cập nhật MSRC 08/03/2024 (cho vụ 2) và trang Microsoft Learn về MFA bắt buộc (cho phần bài học). Bạn nên mở và đọc chính chúng (có link-card cuối bài).</p>
<table>
<thead><tr><th>Trang</th><th>Đăng</th><th>Nói về</th><th>KHÔNG nói</th></tr></thead>
<tbody>
<tr><td>MSRC — Storm-0558</td><td>11/07/2023 (cập nhật 13/07 và 06/09/2023)</td><td>Token giả ký bằng khoá ký MSA (tài khoản consumer) bị lấy; email; cách Microsoft chặn và thay khoá</td><td>Không nhắc MFA, không nhắc tài khoản thử nghiệm</td></tr>
<tr><td>MSRC — Midnight Blizzard</td><td>19/01/2024</td><td>Password spray vào một tài khoản test tenant cũ, phi sản xuất; email nội bộ bị truy cập</td><td>Không nhắc MFA; chi tiết app OAuth nằm ở trang thứ ba</td></tr>
<tr><td>Microsoft Security blog — hướng dẫn cho người ứng cứu</td><td>25/01/2024</td><td>Tài khoản đó không bật MFA; app OAuth test cũ có quyền cao; kỹ thuật của kẻ tấn công</td><td>Không phải báo cáo khắc phục của Microsoft</td></tr>
</tbody>
</table>
<p>Hệ quả: câu "tài khoản không có MFA" nằm ở <em>trang thứ ba</em>, không nằm ở trang MSRC 19/01/2024. Khi viết báo cáo hay trả lời phỏng vấn, bạn phải biết câu mình nói đến từ trang nào. Cuối bài có một công cụ nhỏ để tập thói quen đó.</p>

<h3>Vụ 1 — Storm-0558: chiếc chìa ký token bị lấy</h3>
<p>Liên tưởng: phòng nhân sự (Entra ID) làm thẻ nhân viên và đóng <strong>con dấu</strong> lên thẻ. Bảo vệ ở mọi cửa chỉ nhìn dấu: dấu thật thì cho vào. Nếu kẻ xấu có được <em>chính chiếc con dấu</em>, hắn tự làm thẻ mang tên bất kỳ, hạn bất kỳ, và bảo vệ không có gì để nghi ngờ, vì thẻ không từng đi qua phòng nhân sự. Trong web, "con dấu" là <strong>khoá ký token</strong> (signing key, khoá riêng dùng để ký chữ ký số), thẻ là <strong>token</strong>.</p>
<p>Theo MSRC (11/07/2023), diễn biến như sau:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">15/05/2023</span><span class="lz-t">Truy cập email bắt đầu</span><span class="lz-d">Trang ghi tác nhân Storm-0558 bắt đầu truy cập tài khoản email từ ngày này.</span></div>
<div class="lz-step"><span class="lz-k">16/06/2023</span><span class="lz-t">Microsoft bắt đầu điều tra</span><span class="lz-d">Dựa trên thông tin khách hàng báo về hoạt động email bất thường.</span></div>
<div class="lz-step"><span class="lz-k">Vài tuần sau</span><span class="lz-t">Khoanh vùng</span><span class="lz-d">Khoảng 25 tổ chức trên public cloud bị ảnh hưởng, gồm cơ quan chính phủ và tài khoản consumer liên quan.</span></div>
<div class="lz-step"><span class="lz-k">11/07/2023</span><span class="lz-t">MSRC đăng bài</span><span class="lz-d">Mô tả: token xác thực giả, ký bằng khoá ký MSA đã bị lấy, dùng để vào email qua Outlook Web Access và Outlook.com.</span></div>
<div class="lz-step"><span class="lz-k">13/07 và 06/09</span><span class="lz-t">Hai lần cập nhật</span><span class="lz-d">Thêm tài liệu cho khách hàng và một liên kết tới bài "kết quả điều tra kỹ thuật về việc lấy khoá".</span></div>
</div>
<p>Điều Microsoft nói đã làm: chặn việc dùng token ký bằng khoá bị lấy trong OWA, thay khoá, chặn token phát hành bằng khoá đó cho các khách hàng consumer bị ảnh hưởng, và phát hành thay đổi "phòng thủ nhiều lớp" cho hai thư viện kiểm token mà trang nêu tên (<code>Microsoft.IdentityModel</code> và <code>Microsoft.Identity.Web</code>). Trang nói đã hoàn tất giảm thiểu cho mọi khách hàng và khách hàng không cần hành động gì.</p>
<p><strong>Ai phát hiện, và kết luận sau này.</strong> Theo blog Microsoft Security 14/07/2023 và bài "On the Issues" 11/07/2023 (cùng đọc 09/12/2026), ngày 16/06/2023 chính một <em>khách hàng</em> báo cho Microsoft về truy cập Exchange Online bất thường. Người đi làm hay kể rằng khách hàng thấy được nhờ log kiểm toán hộp thư <code>MailItemsAccessed</code> (ghi lại mỗi lần một hộp thư bị truy cập, đúng ý "nhìn log phía truy cập" ở bên dưới), và Cyber Safety Review Board (CSRB, 2024) kết luận vụ này "có thể phòng ngừa được". Nhưng hai trang trên không nhắc tên log đó, và trang CISA chứa báo cáo CSRB từ chối truy cập tự động nên tôi chưa đọc được bản gốc; vì vậy hai ý này nằm ở sổ tuyên bố cuối bài với nhãn KHÔNG NGUỒN. Muốn dùng, hãy tự đọc báo cáo CSRB trước.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kể thêm "cách kẻ tấn công lấy được khoá" hoặc "lỗi kiểm token là X".</strong> Trang 11/07/2023 mô tả <em>việc dùng</em> khoá, và bản cập nhật 06/09/2023 chỉ dẫn tới một bài điều tra riêng mà bài học này không dựa vào. Vì vậy bài này không khẳng định nguyên nhân lấy khoá hay chi tiết lỗi kiểm token. Nếu cần, hãy đọc bài điều tra đó rồi mới viết.</p></div>

<h3>Thấy được: vì sao khoá ký bị lấy nặng hơn mật khẩu bị lộ</h3>
<p>Đoạn mô phỏng dưới đây không phải hệ thống của Microsoft. Nó dùng chữ ký RS256 thật của <code>node:crypto</code> để cho bạn <em>nhìn</em> hậu quả: ai giữ khoá ký thì tự viết được token với tên, thời hạn và "nơi phát hành" tuỳ ý. Nó chỉ minh hoạ nguyên lý chung của JWT và JWKS, không khẳng định kẻ tấn công thật đã làm đúng như vậy. Bạn có thể tạo tệp <code>02-chu-ky.mjs</code> và chạy bằng Node 22+.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải hệ thống của Microsoft) — dùng RS256 thật của node:crypto để cho thấy
// "ai giữ khoá ký thì tự viết được mọi token". Quy tắc kiểm token theo RFC 7519/7517 (iss, aud, exp, kid -&gt; JWKS).
import { generateKeyPairSync, createSign, createVerify } from 'node:crypto';
console.log('MÔ PHỎNG (không phải Microsoft Entra ID thật) — quy tắc theo RFC 7519 (JWT) và RFC 7517 (JWKS); chữ ký RS256 là thật.');
const b64 = (o) =&gt; Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const mk = () =&gt; generateKeyPairSync('rsa', { modulusLength: 2048 });
const kho = { 'kid-consumer-1': mk(), 'kid-enterprise-1': mk() };       // "IdP đồ chơi" có 2 khoá ký
const NOW = 1_800_000_000;                                              // thời điểm giả cố định để kết quả lặp lại
let daPhat = 0;                                                         // số token IdP thật sự phát ra
function ky(kid, claims, privKey = kho[kid].privateKey) {
  const head = b64({ alg: 'RS256', kid }), body = b64(claims);
  const s = createSign('RSA-SHA256').update(&#96;&#36;{head}.&#36;{body}&#96;).sign(privKey).toString('base64url');
  return &#96;&#36;{head}.&#36;{body}.&#36;{s}&#96;;
}
function phat(kid, claims) { daPhat++; return ky(kid, claims); }       // chỉ đường này được ghi vào sổ của IdP
const jwks = new Set(Object.keys(kho));                                 // tập khoá công khai đang tin
const khoaCuaIssuer = { 'iss-consumer': 'kid-consumer-1', 'iss-enterprise': 'kid-enterprise-1' };
function kiem(token, { rangBuocIssuer = false, toiDaGiay = null } = {}) {
  const [h, p, s] = token.split('.');
  const head = JSON.parse(Buffer.from(h, 'base64url')), c = JSON.parse(Buffer.from(p, 'base64url'));
  if (!jwks.has(head.kid)) return 'TỪ CHỐI: kid không còn trong JWKS';
  const ok = createVerify('RSA-SHA256').update(&#96;&#36;{h}.&#36;{p}&#96;).verify(kho[head.kid].publicKey, Buffer.from(s, 'base64url'));
  if (!ok) return 'TỪ CHỐI: chữ ký sai';
  if (c.exp &lt;= NOW) return 'TỪ CHỐI: hết hạn';
  if (c.aud !== 'api://hop-thu') return 'TỪ CHỐI: sai audience';
  if (rangBuocIssuer &amp;&amp; khoaCuaIssuer[c.iss] !== head.kid) return &#96;TỪ CHỐI: iss=&#36;{c.iss} không được ký bằng &#36;{head.kid}&#96;;
  if (toiDaGiay &amp;&amp; c.exp - c.iat &gt; toiDaGiay) return &#96;TỪ CHỐI: thời hạn &#36;{c.exp - c.iat}s vượt trần &#36;{toiDaGiay}s&#96;;
  return &#96;CHẤP NHẬN: &#36;{c.sub} (iss=&#36;{c.iss})&#96;;
}
const that = phat('kid-enterprise-1', { iss: 'iss-enterprise', sub: 'an@congty.example', aud: 'api://hop-thu', iat: NOW - 60, exp: NOW + 3600 });
console.log('&#92;n[1] token thật do IdP phát (1 giờ):          ', kiem(that));
const [h, p, s] = that.split('.'); const p2 = b64({ ...JSON.parse(Buffer.from(p, 'base64url')), sub: 'giamdoc@congty.example' });
console.log('[2] sửa sub trong token thật, giữ chữ ký:     ', kiem(&#96;&#36;{h}.&#36;{p2}.&#36;{s}&#96;));
// kẻ cắp có khoá ký riêng của "consumer" (mô phỏng: lấy từ biến kho, vì trong mô phỏng ta là kẻ cắp)
const gia1 = ky('kid-consumer-1', { iss: 'iss-consumer', sub: 'nan-nhan@congty.example', aud: 'api://hop-thu', iat: NOW, exp: NOW + 10 * 365 * 86400 });
console.log('[3] tự ký bằng khoá bị lấy, hạn 10 năm:       ', kiem(gia1));
const gia2 = ky('kid-consumer-1', { iss: 'iss-enterprise', sub: 'giamdoc@congty.example', aud: 'api://hop-thu', iat: NOW, exp: NOW + 3600 });
console.log('[4] khoá consumer ký, tự xưng iss=enterprise: ', kiem(gia2));
console.log('    …cùng token [4] khi validator RÀNG BUỘC issuer↔khoá:', kiem(gia2, { rangBuocIssuer: true }));
console.log('    …token [3] khi validator đặt trần thời hạn 3600s:   ', kiem(gia1, { toiDaGiay: 3600 }));
const gia3 = ky('kid-enterprise-1', { iss: 'iss-enterprise', sub: 'giamdoc@congty.example', aud: 'api://hop-thu', iat: NOW, exp: NOW + 3600 });
console.log('[5] khoá enterprise bị lấy thì ràng buộc cũng vô dụng:', kiem(gia3, { rangBuocIssuer: true, toiDaGiay: 3600 }));
console.log(&#96;&#92;nSổ của IdP: đã phát &#36;{daPhat} token. Số token [1]–[5] mà bên kiểm chấp nhận nhưng IdP không hề phát: 3 (token [3], [4], [5]).&#96;);
jwks.delete('kid-consumer-1');
console.log('&#92;nThu hồi khoá bị lấy = bỏ kid khỏi JWKS:');
console.log('[3] sau khi bỏ kid-consumer-1:', kiem(gia1));
console.log('[4] sau khi bỏ kid-consumer-1:', kiem(gia2));
console.log('[1] token thật ký bằng kid-enterprise-1 vẫn:', kiem(that));</code></pre>
<p>Kết quả chạy trên máy soạn (RSA sinh khoá ngẫu nhiên nhưng các dòng kết luận không đổi):</p>
<div class="out">MÔ PHỎNG (không phải Microsoft Entra ID thật) — quy tắc theo RFC 7519 (JWT) và RFC 7517 (JWKS); chữ ký RS256 là thật.

[1] token thật do IdP phát (1 giờ):           CHẤP NHẬN: an@congty.example (iss=iss-enterprise)
[2] sửa sub trong token thật, giữ chữ ký:      TỪ CHỐI: chữ ký sai
[3] tự ký bằng khoá bị lấy, hạn 10 năm:        CHẤP NHẬN: nan-nhan@congty.example (iss=iss-consumer)
[4] khoá consumer ký, tự xưng iss=enterprise:  CHẤP NHẬN: giamdoc@congty.example (iss=iss-enterprise)
    …cùng token [4] khi validator RÀNG BUỘC issuer↔khoá: TỪ CHỐI: iss=iss-enterprise không được ký bằng kid-consumer-1
    …token [3] khi validator đặt trần thời hạn 3600s:    TỪ CHỐI: thời hạn 315360000s vượt trần 3600s
[5] khoá enterprise bị lấy thì ràng buộc cũng vô dụng: CHẤP NHẬN: giamdoc@congty.example (iss=iss-enterprise)

Sổ của IdP: đã phát 1 token. Số token [1]–[5] mà bên kiểm chấp nhận nhưng IdP không hề phát: 3 (token [3], [4], [5]).

Thu hồi khoá bị lấy = bỏ kid khỏi JWKS:
[3] sau khi bỏ kid-consumer-1: TỪ CHỐI: kid không còn trong JWKS
[4] sau khi bỏ kid-consumer-1: TỪ CHỐI: kid không còn trong JWKS
[1] token thật ký bằng kid-enterprise-1 vẫn: CHẤP NHẬN: an@congty.example (iss=iss-enterprise)</div>
<p>Đọc kết quả theo từng dòng:</p>
<ul>
<li><strong>[2]</strong> Sửa nội dung token thật thì chữ ký sai ⇒ bị từ chối. Đây là lý do ta tin token.</li>
<li><strong>[3]</strong> Người có khoá ký tự viết token hạn 10 năm và được chấp nhận. Chữ ký chỉ chứng minh "ai đó có khoá", không chứng minh "IdP đã đăng nhập người này".</li>
<li><strong>[4]</strong> Khoá của loại này ký token xưng loại kia: được chấp nhận nếu bên kiểm chỉ nhìn "chữ ký có khớp một khoá nào trong JWKS không". Ràng buộc "issuer nào chỉ nhận khoá của issuer đó" chặn được trường hợp này.</li>
<li><strong>[5]</strong> Nhưng nếu khoá đúng loại bị lấy thì mọi ràng buộc đều vô dụng: token đủ mọi điều kiện. Dòng "Sổ của IdP" cho thấy IdP chưa từng phát ba token đó, nên log đăng nhập của IdP không hề thấy chúng.</li>
<li><strong>Thu hồi</strong> = bỏ <code>kid</code> khỏi JWKS: token giả chết hết, còn token thật ký bằng khoá khác vẫn sống. Với khoá đang dùng thật, thu hồi cũng làm chết cả token hợp lệ, nên đó là việc đau.</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Khoá ký (signing key)</span><span class="lz-v">Gốc của lòng tin: lộ là mọi token ký từ khoá đó đáng ngờ</span></div>
<div class="lz-layer"><span class="lz-k">Token</span><span class="lz-v">Hợp lệ về chữ ký, mang tên và thời hạn do người cầm khoá chọn</span></div>
<div class="lz-layer"><span class="lz-k">Bên kiểm (API, mail, app)</span><span class="lz-v">Chỉ thấy token; kiểm iss, aud, exp, kid cho đúng loại và có trần thời hạn</span></div>
<div class="lz-layer"><span class="lz-k">Log</span><span class="lz-v">Log phát token không có dòng cho token giả; phải nhìn log phía truy cập (ai đọc hộp thư nào)</span></div>
</div>
<div class="callout warn"><p><strong>Suy luận chung, không phải lời của MSRC:</strong> vì token giả đứng <em>sau</em> bước đăng nhập, chốt như MFA ở cửa không còn tác dụng với loại tấn công này. Đừng viết đó là điều MSRC nói; trang 11/07/2023 không nhắc MFA.</p></div>

<h3>Vụ 2 — Midnight Blizzard: tài khoản thử nghiệm không có MFA</h3>
<div class="callout warn"><p><strong>Cảnh báo: số liệu 19/01/2024 đã bị cập nhật.</strong> Câu "chưa có bằng chứng… mã nguồn" bên dưới chỉ đúng <em>tại ngày 19/01/2024</em>. Bản cập nhật MSRC 08/03/2024 (đoạn "Cập nhật 08/03/2024" ngay dưới) nói điều khác. Đừng dùng câu 19/01 như kết luận cuối.</p></div>
<p>Liên tưởng: toà nhà có thẻ từ và vân tay ở mọi cửa chính, nhưng một phòng kho cũ ghi "TEST — tạm" chỉ cần mật khẩu ngoài cửa, và chẳng ai nhớ phòng đó thông với hành lang nào.</p>
<p>Theo MSRC (19/01/2024): Microsoft phát hiện cuộc tấn công của một tác nhân nhà nước vào hệ thống doanh nghiệp nội bộ ngày 12/01/2024. Từ cuối tháng 11/2023, tác nhân dùng <strong>password spray</strong> (phun mật khẩu: thử ít mật khẩu thông dụng trên nhiều tài khoản) để vào một <em>tài khoản test tenant cũ, phi sản xuất</em>, rồi dùng quyền của tài khoản đó truy cập một phần rất nhỏ tài khoản email doanh nghiệp, gồm lãnh đạo cấp cao và nhân viên các mảng an ninh mạng, pháp lý; một số email và tệp đính kèm bị lấy. MSRC nói rõ cuộc tấn công không do lỗ hổng trong sản phẩm hay dịch vụ của Microsoft, và <em>tính đến ngày đăng</em> chưa có bằng chứng kẻ tấn công vào môi trường khách hàng, hệ thống production, mã nguồn hay hệ thống AI.</p>
<p>Trang blog an ninh ngày 25/01/2024 bổ sung: tài khoản đó <strong>không bật MFA</strong>; kẻ tấn công giảm khả năng bị phát hiện bằng cách nhắm ít tài khoản, thử ít lần, qua hạ tầng proxy dân cư phân tán; rồi dùng quyền ban đầu để tìm và chiếm một <strong>app OAuth test cũ có quyền cao</strong> trong môi trường doanh nghiệp, sau đó tạo thêm app OAuth độc hại và một tài khoản mới để cấp đồng ý (consent), nhận quyền <code>full_access_as_app</code> của Exchange Online. Trang cũng nói nếu nhóm đó dựng lại tenant cũ ngày nay thì chính sách bắt buộc của Microsoft sẽ bảo đảm bật MFA.</p>
<p><strong>Cập nhật 08/03/2024</strong> (<a href="https://www.microsoft.com/en-us/msrc/blog/2024/03/update-on-microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard" target="_blank" rel="noopener">MSRC, đọc 09/12/2026</a>): Microsoft nói đã thấy bằng chứng Midnight Blizzard dùng thông tin lấy từ email doanh nghiệp để truy cập, hoặc cố truy cập, trái phép; việc này gồm truy cập một số kho mã nguồn và hệ thống nội bộ. Trang cũng nói một số bí mật từng được chia sẻ giữa khách hàng và Microsoft qua email, và Microsoft đang liên hệ các khách hàng đó; đồng thời "chưa tìm thấy bằng chứng hệ thống phục vụ khách hàng do Microsoft lưu trữ bị xâm phạm". Cuộc điều tra còn tiếp diễn, nên bài này không nêu mức độ thiệt hại cuối cùng.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cuối 11/2023 — password spray</div><div class="lz-nsub">Vào được một tài khoản test tenant cũ, phi sản xuất (nguồn: MSRC 19/01/2024; chi tiết "không MFA": blog 25/01/2024)</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dùng quyền tài khoản đó</div><div class="lz-nsub">Tìm và chiếm một app OAuth test cũ có quyền cao (blog 25/01/2024)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mở rộng quyền</div><div class="lz-nsub">Tạo app OAuth độc hại, cấp quyền đọc hộp thư qua Exchange Online (blog 25/01/2024)</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đọc một số email doanh nghiệp</div><div class="lz-nsub">Lãnh đạo cấp cao, an ninh mạng, pháp lý… một số email và tệp đính kèm bị lấy (MSRC 19/01/2024)</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">12/01/2024 — phát hiện</div><div class="lz-nsub">Microsoft kích hoạt quy trình ứng phó, điều tra và chặn truy cập (MSRC 19/01/2024)</div></div></div>
</div>
<h3>Thấy được: password spray qua mắt cơ chế khoá tài khoản như thế nào</h3>
<p>Mô phỏng sau (không phải Entra ID thật, tài khoản và địa chỉ đều giả) dựng lại <em>hình dạng</em> của kiểu tấn công này: ít mật khẩu thông dụng, nhiều tài khoản, thử chậm, mỗi lần một địa chỉ nguồn khác. Bạn thấy hai điều: ở mô phỏng này, khoá theo từng tài khoản không bao giờ kích hoạt; và cùng một kẻ tấn công, cùng mật khẩu đúng, nhưng bắt buộc MFA thì không vào được.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Microsoft Entra ID thật) — hành vi "password spray" theo mô tả công khai:
// ít mật khẩu thông dụng × nhiều tài khoản, mỗi tài khoản thử rất ít lần, qua nhiều địa chỉ nguồn.
// Tài khoản/mật khẩu/địa chỉ đều GIẢ (địa chỉ nằm trong dải tài liệu RFC 5737).
console.log('MÔ PHỎNG (không phải Microsoft Entra ID thật) — hành vi password spray theo mô tả công khai của Microsoft (blog an ninh 25/01/2024); mọi tài khoản/địa chỉ đều giả.');
let seed = 20450; const rnd = () =&gt; (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const taiKhoan = [
  { ten: 'an', mk: 'Tr0ng-Rat-D@i-Va-Kho-Doan-91', mfa: true }, { ten: 'binh', mk: 'x7#Qm2!vLp0a-ZeRt', mfa: true },
  { ten: 'chi', mk: 'Mat-Khau-Rieng-Cua-Chi-5521!', mfa: true }, { ten: 'dung', mk: 'k9$Wt4@nBv8-QiLa', mfa: true },
  { ten: 'test-legacy', mk: 'Summer2023!', mfa: false },   // tài khoản thử nghiệm cũ, mật khẩu thuộc loại phổ biến
  { ten: 'tmp-demo2', mk: 'Zq3&amp;hJr8-Uv1-Pw', mfa: false }, { ten: 'giamdoc', mk: 'Gd!82-ThuaBaoMat-Lon-Hon-9', mfa: true },
  { ten: 'ketoan', mk: 'Kt@2026-Noi-Bo-Rieng-71', mfa: true },
];
const danhSachPho = ['Password1', 'Welcome2023!', 'Summer2023!', 'Qwerty123!'];
const pool = Array.from({ length: 30 }, (_, i) =&gt; &#96;&#36;{['192.0.2', '198.51.100', '203.0.113'][i % 3]}.&#36;{10 + i}&#96;);
const NGUONG_KHOA = 5;   // số TỰ ĐẶT của mô phỏng, KHÔNG phải mặc định hay cách hoạt động của Entra smart lockout
function chay(batMfaChoTatCa) {
  const loiTheoTk = Object.fromEntries(taiKhoan.map((t) =&gt; [t.ten, 0])); const sk = []; let thua = null; let thoiGian = 0;
  for (const mk of danhSachPho) for (const t of taiKhoan) {
    thoiGian += 20 + Math.floor(rnd() * 40);                      // vài chục giây giữa hai lần thử: "chậm"
    const ip = pool[Math.floor(rnd() * pool.length)];            // mỗi lần một địa chỉ khác
    if (loiTheoTk[t.ten] &gt;= NGUONG_KHOA) continue;               // bị khoá
    if (t.mk !== mk) { loiTheoTk[t.ten]++; sk.push({ gio: thoiGian, ip, tk: t.ten, kq: 'sai-mat-khau' }); continue; }
    const canMfa = batMfaChoTatCa || t.mfa;
    if (canMfa) { sk.push({ gio: thoiGian, ip, tk: t.ten, kq: 'dung-mat-khau-bi-doi-MFA' }); continue; }
    sk.push({ gio: thoiGian, ip, tk: t.ten, kq: 'DANG-NHAP-THANH-CONG' }); thua ??= t.ten;
  }
  return { sk, loiTheoTk, thua };
}
function bao(ten, r) {
  const ipRieng = new Set(r.sk.map((e) =&gt; e.ip)).size, maxTk = Math.max(...Object.values(r.loiTheoTk));
  const maxIp = Math.max(...Object.values(r.sk.reduce((m, e) =&gt; (m[e.ip] = (m[e.ip] ?? 0) + 1, m), {})));
  const tkSai = new Set(r.sk.filter((e) =&gt; e.kq === 'sai-mat-khau').map((e) =&gt; e.tk)).size;
  const doiMfa = r.sk.filter((e) =&gt; e.kq === 'dung-mat-khau-bi-doi-MFA').map((e) =&gt; e.tk);
  console.log(&#96;&#92;n== &#36;{ten}&#96;);
  console.log(&#96;   số lần thử: &#36;{r.sk.length} | địa chỉ nguồn khác nhau: &#36;{ipRieng} | nhiều nhất từ một địa chỉ: &#36;{maxIp} lần&#96;);
  console.log(&#96;   lần sai nhiều nhất trên MỘT tài khoản: &#36;{maxTk} (ngưỡng khoá &#36;{NGUONG_KHOA}, số tự đặt của mô phỏng) ⇒ &#36;{maxTk &gt;= NGUONG_KHOA ? 'có khoá' : 'KHÔNG tài khoản nào bị khoá'}&#96;);
  console.log(&#96;   số tài khoản KHÁC NHAU có lần sai: &#36;{tkSai} trên &#36;{taiKhoan.length}  ← tín hiệu nhìn toàn tenant&#96;);
  console.log(&#96;   kết quả kẻ tấn công: &#36;{r.thua ? 'VÀO ĐƯỢC tài khoản ' + r.thua : 'không vào được tài khoản nào'}&#96;);
  if (doiMfa.length) console.log(&#96;   mật khẩu đúng nhưng bị đòi MFA (tín hiệu đáng báo động): &#36;{doiMfa.join(', ')}&#96;);
}
bao('Kịch bản A — chỉ tài khoản có MFA riêng lẻ (tài khoản thử nghiệm không bật)', chay(false));
bao('Kịch bản B — bắt buộc MFA cho mọi tài khoản', chay(true));</code></pre>
<div class="out">MÔ PHỎNG (không phải Microsoft Entra ID thật) — hành vi password spray theo mô tả công khai của Microsoft (blog an ninh 25/01/2024); mọi tài khoản/địa chỉ đều giả.

== Kịch bản A — chỉ tài khoản có MFA riêng lẻ (tài khoản thử nghiệm không bật)
   số lần thử: 32 | địa chỉ nguồn khác nhau: 18 | nhiều nhất từ một địa chỉ: 5 lần
   lần sai nhiều nhất trên MỘT tài khoản: 4 (ngưỡng khoá 5, số tự đặt của mô phỏng) ⇒ KHÔNG tài khoản nào bị khoá
   số tài khoản KHÁC NHAU có lần sai: 8 trên 8  ← tín hiệu nhìn toàn tenant
   kết quả kẻ tấn công: VÀO ĐƯỢC tài khoản test-legacy

== Kịch bản B — bắt buộc MFA cho mọi tài khoản
   số lần thử: 32 | địa chỉ nguồn khác nhau: 23 | nhiều nhất từ một địa chỉ: 4 lần
   lần sai nhiều nhất trên MỘT tài khoản: 4 (ngưỡng khoá 5, số tự đặt của mô phỏng) ⇒ KHÔNG tài khoản nào bị khoá
   số tài khoản KHÁC NHAU có lần sai: 8 trên 8  ← tín hiệu nhìn toàn tenant
   kết quả kẻ tấn công: không vào được tài khoản nào
   mật khẩu đúng nhưng bị đòi MFA (tín hiệu đáng báo động): test-legacy</div>
<p>Ba bài học từ kết quả. (1) Ở mô phỏng này, ngưỡng khoá <em>theo tài khoản</em> bị né vì mỗi tài khoản chỉ nhận vài lần sai. (2) Tín hiệu thật nằm ở góc nhìn <em>toàn tenant</em>: nhiều tài khoản khác nhau cùng có lần sai trong một khoảng thời gian, và dòng "mật khẩu đúng nhưng bị đòi MFA" là chuông báo vì mật khẩu đã lộ. (3) MFA biến "đoán đúng mật khẩu" thành "chưa làm được gì". Số lần thử, số địa chỉ nguồn ở đây do mô phỏng sinh ra, không phải số liệu của sự cố thật. <strong>Ngưỡng khoá 5 là số tự đặt của mô phỏng, không phải mặc định của Entra smart lockout</strong>; smart lockout thật có ngưỡng và cơ chế riêng (phân biệt vị trí đăng nhập quen thuộc với vị trí lạ) mà mô phỏng không dựng lại, nên đừng suy ra rằng Entra thật "không bao giờ khoá".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi tài khoản "test", "tmp", "legacy" là vô hại vì "chỉ để thử".</strong> Trong vụ này, chính loại tài khoản đó là cửa vào. Tài khoản test cũng phải có chủ, có MFA, có hạn dùng, và không giữ quyền cao trên môi trường thật. "Phi sản xuất" là nhãn ta gán; kẻ tấn công chỉ nhìn xem tài khoản đó có quyền gì.</p></div>

<h3>So sánh hai vụ: cùng gốc "danh tính", khác chỗ hỏng</h3>
<table>
<thead><tr><th>Điểm</th><th>Storm-0558 (07/2023)</th><th>Midnight Blizzard (01/2024)</th></tr></thead>
<tbody>
<tr><td>Mắt xích đầu</td><td>Khoá ký MSA bị lấy (cách lấy: không dùng trong bài)</td><td>Mật khẩu của tài khoản test cũ bị đoán bằng password spray</td></tr>
<tr><td>Thứ bị lạm dụng</td><td>Token giả có chữ ký hợp lệ</td><td>Đăng nhập thật bằng mật khẩu thật, rồi app OAuth có quyền cao</td></tr>
<tr><td>Đích</td><td>Email (OWA, Outlook.com)</td><td>Email doanh nghiệp của Microsoft</td></tr>
<tr><td>Trang nói gì về khách hàng</td><td>Trang nói khách hàng không cần hành động</td><td>Chưa có bằng chứng (tại 19/01/2024), trang không đưa việc khách hàng cần làm; bản 08/03/2024 nói thêm về bí mật dùng chung với khách hàng</td></tr>
<tr><td>Bài học cho bạn</td><td>Khoá và bí mật gốc: ít, bảo vệ nặng, có kế hoạch xoay/thu hồi</td><td>Tài khoản và app "phụ": kiểm kê, MFA, quyền tối thiểu, có chủ</td></tr>
</tbody>
</table>

<h3>Bài học cho tenant của chính bạn</h3>
<p>Bạn không giữ khoá ký của Microsoft, nhưng bạn giữ những thứ cùng loại ở quy mô nhỏ hơn. Bảng dưới nối từng ý với chỗ trong khoá này.</p>
<table>
<thead><tr><th>Ý rút ra</th><th>Việc làm trong tenant của bạn</th><th>Học ở đâu</th></tr></thead>
<tbody>
<tr><td>Mọi người dùng đều có MFA, kể cả tài khoản test</td><td>Bật <em>security defaults</em> (trang Microsoft nói tenant tạo từ 22/10/2019 trở đi có thể đã được bật) hoặc Conditional Access đòi MFA</td><td>Link-card cuối bài; bài <a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">2.1</a></td></tr>
<tr><td>MFA bắt buộc của Azure áp lên chính bạn</td><td>Portal Azure bắt buộc MFA từ 10/2024; Azure CLI, PowerShell, IaC và REST API bắt buộc MFA cho thao tác Create/Update/Delete từ 01/10/2025 (đọc thì không). Vì vậy <code>az login</code> bằng tài khoản người sẽ bị đòi MFA, và script tự động chạy bằng tài khoản người sẽ hỏng</td><td><a href="https://learn.microsoft.com/en-us/entra/identity/authentication/concept-mandatory-multifactor-authentication" target="_blank" rel="noopener">Trang Microsoft Learn</a> (đọc 09/12/2026)</td></tr>
<tr><td>Tài khoản test không giữ quyền thật</td><td>Role ở resource group riêng của dev, không ở subscription; xoá khi hết dùng</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2 RBAC</a></td></tr>
<tr><td>App registration có chủ, bí mật ngắn hạn, quyền hẹp</td><td>Liệt kê app, xem ngày hết hạn credential, gỡ quyền cao không dùng</td><td>Bài này (phần kiểm kê)</td></tr>
<tr><td>Service principal và managed identity không đi qua MFA</td><td>Trang Learn nói workload identity không bị ảnh hưởng bởi MFA bắt buộc. Nghĩa là chúng không có "lớp thứ hai" nào chặn mật khẩu/bí mật bị lộ: phải bù bằng quyền hẹp, bí mật ngắn hạn và kiểm kê</td><td>Phần kiểm kê bên dưới</td></tr>
<tr><td>Bớt bí mật phải giữ</td><td>Dùng managed identity cho app; pipeline dùng workload identity federation</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">9.4</a></td></tr>
<tr><td>Policy chặn cấu hình sai</td><td>Dùng Azure Policy và tag "chủ sở hữu", "hết hạn" cho tài nguyên thử nghiệm</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5</a></td></tr>
<tr><td>Nhìn được log truy cập</td><td>Gửi log đăng nhập và hoạt động về Log Analytics, đặt cảnh báo</td><td><a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3</a> (sẽ học)</td></tr>
</tbody>
</table>
<p>Quy định này nối thẳng với câu "chính sách bắt buộc" của blog 25/01/2024: tenant dựng lại hôm nay thì tài khoản người đã bị buộc MFA, còn app và service principal thì không. Vì thế bản kiểm kê dưới đây cần đi tìm đúng loại "phụ" đó.</p>

<h3>Chạy thử từng bước: kiểm kê tenant bằng một chương trình Node</h3>
<p>Dưới đây là bản kiểm kê tối giản: đọc một tệp dữ liệu giả và áp năm luật rút ra từ hai vụ trên (thiếu MFA; tài khoản test giữ quyền; app quyền cao; bí mật app quá cũ; tài khoản ngủ đông còn quyền). Hai ngưỡng 180 và 90 ngày là ví dụ của bài, không phải con số của Microsoft. Tạo hai tệp trong một thư mục trống rồi chạy <code>node 04-kiem-ke-tenant.mjs</code>.</p>
<pre><code class="language-json">{
  "ghi_chu": "DỮ LIỆU GIẢ để minh hoạ, không phải của ai. Ngưỡng 180 và 90 ngày là ngưỡng ví dụ của bài, không phải số của Microsoft.",
  "ngay_xet": "2026-12-09",
  "tenant_bat_mfa_cho_tat_ca": false,
  "ngayToiDaChoBiMat": 180,
  "ngayNghiToiDa": 90,
  "quyenCao": ["full_access_as_app", "Mail.ReadWrite", "Directory.ReadWrite.All"],
  "users": [
    { "upn": "an@labflow.example", "loai": "nhan-vien", "mfa": true, "lanDangNhapCuoiNgay": 0, "vaiTro": ["Contributor@rg-labflow-dev"] },
    { "upn": "binh@labflow.example", "loai": "nhan-vien", "mfa": true, "lanDangNhapCuoiNgay": 2, "vaiTro": [] },
    { "upn": "test-legacy@labflow.example", "loai": "thu-nghiem", "mfa": false, "lanDangNhapCuoiNgay": 211, "vaiTro": ["Contributor@sub-labflow"] },
    { "upn": "tmp-demo2@labflow.example", "loai": "thu-nghiem", "mfa": false, "lanDangNhapCuoiNgay": 14, "vaiTro": [] },
    { "upn": "khach@doitac.example", "loai": "khach", "mfa": true, "lanDangNhapCuoiNgay": 40, "vaiTro": ["Reader@rg-labflow-dev"] }
  ],
  "apps": [
    { "ten": "labflow-ci", "chuSoHuu": "an@labflow.example", "bimat": [{ "tuoiNgay": 30 }], "quyen": [], "dungLanCuoiNgay": 1 },
    { "ten": "legacy-mail-test", "chuSoHuu": null, "bimat": [{ "tuoiNgay": 640 }], "quyen": ["full_access_as_app"], "dungLanCuoiNgay": 300 },
    { "ten": "labflow-report", "chuSoHuu": "binh@labflow.example", "bimat": [{ "tuoiNgay": 200 }, { "tuoiNgay": 10 }], "quyen": ["Mail.ReadWrite"], "dungLanCuoiNgay": 3 }
  ]
}</code></pre>
<pre><code class="language-javascript">// Công cụ KIỂM KÊ tự viết (không phải công cụ của Microsoft): đọc kiem-ke-mau.json (dữ liệu giả)
// và áp 5 luật rút ra từ hai sự cố. Trên tenant thật, bạn nạp dữ liệu từ &#96;az ad app list&#96;, v.v.
import { readFileSync } from 'node:fs';
const d = JSON.parse(readFileSync(new URL('./kiem-ke-mau.json', import.meta.url), 'utf8'));
const loi = [];
const them = (luat, doiTuong, ly) =&gt; loi.push({ luat, doiTuong, ly });
for (const u of d.users) {
  if (!u.mfa &amp;&amp; !d.tenant_bat_mfa_cho_tat_ca) them('L1', u.upn, 'không có MFA');
  if (u.loai === 'thu-nghiem' &amp;&amp; u.vaiTro.length &gt; 0) them('L2', u.upn, &#96;tài khoản thử nghiệm đang giữ quyền &#36;{u.vaiTro.join(',')}&#96;);
  if (u.lanDangNhapCuoiNgay &gt; d.ngayNghiToiDa &amp;&amp; u.vaiTro.length &gt; 0) them('L5', u.upn, &#96;&#36;{u.lanDangNhapCuoiNgay} ngày không đăng nhập mà còn quyền&#96;);
}
for (const a of d.apps) {
  const cao = a.quyen.filter((q) =&gt; d.quyenCao.includes(q));
  if (cao.length) them('L3', a.ten, &#96;quyền cao: &#36;{cao.join(',')}&#36;{a.chuSoHuu ? '' : ' và KHÔNG có chủ sở hữu'}&#96;);
  const cu = a.bimat.filter((b) =&gt; b.tuoiNgay &gt; d.ngayToiDaChoBiMat).length;
  if (cu) them('L4', a.ten, &#96;&#36;{cu} bí mật cũ hơn &#36;{d.ngayToiDaChoBiMat} ngày&#96;);
}
const ten = { L1: 'thiếu MFA', L2: 'tài khoản thử nghiệm giữ quyền', L3: 'app quyền cao', L4: 'bí mật app quá cũ', L5: 'tài khoản ngủ đông còn quyền' };
console.log(&#96;Kiểm kê ngày &#36;{d.ngay_xet} — &#36;{d.users.length} user, &#36;{d.apps.length} app (dữ liệu giả)&#96;);
for (const l of loi) console.log(&#96;&#36;{l.luat} [&#36;{ten[l.luat]}] &#36;{l.doiTuong}: &#36;{l.ly}&#96;);
console.log(&#96;Tổng: &#36;{loi.length} phát hiện; đối tượng bị gắn nhiều cờ nhất: &#96; + Object.entries(loi.reduce((m, l) =&gt; (m[l.doiTuong] = (m[l.doiTuong] ?? 0) + 1, m), {})).sort((a, b) =&gt; b[1] - a[1])[0].join(' ×'));</code></pre>
<div class="out">Kiểm kê ngày 2026-12-09 — 5 user, 3 app (dữ liệu giả)
L1 [thiếu MFA] test-legacy@labflow.example: không có MFA
L2 [tài khoản thử nghiệm giữ quyền] test-legacy@labflow.example: tài khoản thử nghiệm đang giữ quyền Contributor@sub-labflow
L5 [tài khoản ngủ đông còn quyền] test-legacy@labflow.example: 211 ngày không đăng nhập mà còn quyền
L1 [thiếu MFA] tmp-demo2@labflow.example: không có MFA
L3 [app quyền cao] legacy-mail-test: quyền cao: full_access_as_app và KHÔNG có chủ sở hữu
L4 [bí mật app quá cũ] legacy-mail-test: 1 bí mật cũ hơn 180 ngày
L3 [app quyền cao] labflow-report: quyền cao: Mail.ReadWrite
L4 [bí mật app quá cũ] labflow-report: 1 bí mật cũ hơn 180 ngày
Tổng: 8 phát hiện; đối tượng bị gắn nhiều cờ nhất: test-legacy@labflow.example ×3</div>
<p>Chú ý tài khoản <code>test-legacy</code> bị gắn ba cờ: đó đúng là "hình dạng" mà vụ Midnight Blizzard mô tả. Trên tenant thật, bạn nạp dữ liệu bằng các lệnh chỉ đọc dưới đây; tệp <code>lenh-nguoi-hoc.sh</code> đã qua <code>shellcheck</code> trên máy soạn.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chỉ ĐỌC. Không tạo tài nguyên nào. Cần đã chạy &#96;az login&#96; (bài azd-0-1-lab).
set -euo pipefail
# Dựng biểu thức JMESPath: trường $1 chứa test/tmp/legacy (phân biệt hoa thường nên thử cả dạng viết hoa chữ đầu).
# to_string(...) để trường null (principal đã xoá/chưa phân giải) không làm lệnh báo lỗi kiểu.
loc() { local f="$1" q="" k; for k in test Test tmp Tmp legacy Legacy; do q+="&#36;{q:+ || }contains(to_string($f),'$k')"; done; printf '[?%s]' "$q"; }
az account show --query "{tenant:tenantId, subscription:name}" -o table
echo "--- App registration có test/tmp/legacy trong tên (tên + appId)"
az ad app list --all --query "$(loc displayName).{ten:displayName, appId:appId}" -o table
echo "--- User có test/tmp/legacy trong tên đăng nhập"
az ad user list --query "$(loc userPrincipalName).userPrincipalName" -o tsv
echo "--- Gán quyền (kể cả kế thừa) của principal có test/tmp/legacy"
az role assignment list --all --include-inherited --query "$(loc principalName)" -o table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> dòng đầu in tenant và tên subscription; bảng app registration có chữ <code>test</code>, <code>tmp</code> hoặc <code>legacy</code> trong tên; danh sách user có một trong ba chữ đó (có thể rỗng, và rỗng là tốt); bảng gán quyền của principal có một trong ba chữ đó, có cột phạm vi để bạn thấy quyền gán ở subscription hay chỉ ở resource group. Nếu lệnh báo thiếu quyền đọc thư mục, hãy xin quyền đọc trong Entra thay vì dùng tài khoản quản trị. <strong>Đạt khi:</strong> bạn nêu được tên từng tài khoản/app "không ai nhận" và vì sao. Bài này chỉ đọc nên không có tài nguyên để dọn. Tên cột đúng theo <code>--help</code> thật dưới đây. Lưu ý: bộ lọc JMESPath phân biệt hoa/thường (nên lệnh thử cả <code>test</code>/<code>Test</code>…) và dùng <code>to_string(…)</code> vì <code>principalName</code> có thể null (principal đã xoá), khi đó <code>contains(null,…)</code> báo lỗi kiểu. Cú pháp lọc này tôi đã kiểm bằng thư viện JMESPath với dữ liệu giả có giá trị null; <strong>các lệnh <code>az</code> vẫn chưa chạy trên tenant thật</strong>, nên lần đầu hãy thử trên tenant lab.</p></div>
<p>Đây là <code>--help</code> thật của Azure CLI 2.93.0 trên máy soạn (không đăng nhập, không chạm tài khoản):</p>
<div class="out">$ az ad app credential list --help   (đoạn đầu)
Command
    az ad app credential list : List an application's password or certificate credential metadata.
    (The content of the password or certificate credential is not retrievable.).

Arguments
    --id    [Required] : Identifier uri, application id, or object id.
    --cert             : Operate on certificate credentials.

$ az role assignment list --help   (đoạn đầu + hai tuỳ chọn --all, --include-inherited)
Command
    az role assignment list : List role assignments.
        By default, only assignments scoped to subscription will be displayed. To view assignments
    --all                       : Show all assignments under the current subscription.
    --include-inherited         : Include assignments applied on parent scopes.</div>
<p>Để xem hạn của bí mật một app, dùng <code>az ad app credential list --id &lt;appId&gt; --query "[].endDateTime"</code>; lệnh trả metadata chứ không bao giờ trả giá trị bí mật (theo mô tả trong <code>--help</code> ở trên).</p>

<h3>Chỉ dùng đúng như nguồn: sổ tuyên bố</h3>
<p>Để tập thói quen "câu nào của tôi nằm ở trang nào", đây là một sổ nhỏ (dữ liệu tự ghi theo ba trang đã đọc và hai trang bổ sung, không phải công cụ của Microsoft). Dòng "KHÔNG NGUỒN" là những câu nghe hợp lý nhưng ba trang không nói, nên không được viết như sự thật.</p>
<pre><code class="language-json">{
  "nguon": {
    "A": "MSRC 11/07/2023 — Storm-0558 (đọc 09/12/2026)",
    "B": "MSRC 19/01/2024 — Midnight Blizzard (đọc 09/12/2026)",
    "C": "Microsoft Security blog 25/01/2024 — guidance for responders (đọc 09/12/2026)",
    "D": "MSRC 08/03/2024 — cập nhật Midnight Blizzard (đọc 09/12/2026)",
    "E": "Microsoft Learn — Mandatory MFA for Azure (cập nhật trang 06/10/2026, đọc 09/12/2026)",
    "F": "Microsoft Security blog 14/07/2023 — Analysis of Storm-0558 techniques (đọc 09/12/2026)"
  },
  "tuyen_bo": [
    {
      "y": "Storm-0558 dùng token giả ký bằng khoá ký MSA consumer bị lấy để vào email",
      "nguon": [
        "A"
      ]
    },
    {
      "y": "Khoảng 25 tổ chức bị ảnh hưởng (Storm-0558)",
      "nguon": [
        "A"
      ]
    },
    {
      "y": "Microsoft đã thay khoá và chặn token ký bằng khoá đó",
      "nguon": [
        "A"
      ]
    },
    {
      "y": "Cách chính xác kẻ tấn công lấy được khoá ký",
      "nguon": []
    },
    {
      "y": "Lỗi nào trong khâu kiểm token cho phép token đó được chấp nhận",
      "nguon": []
    },
    {
      "y": "Midnight Blizzard dùng password spray vào tài khoản test tenant legacy phi sản xuất",
      "nguon": [
        "B",
        "C"
      ]
    },
    {
      "y": "Tài khoản đó không bật MFA",
      "nguon": [
        "C"
      ]
    },
    {
      "y": "Cuộc tấn công KHÔNG do lỗ hổng trong sản phẩm Microsoft",
      "nguon": [
        "B"
      ]
    },
    {
      "y": "Kẻ tấn công dùng app OAuth test cũ có quyền cao",
      "nguon": [
        "C"
      ]
    },
    {
      "y": "Tính đến 19/01/2024 chưa có bằng chứng kẻ tấn công vào môi trường khách hàng, hệ thống production, mã nguồn hay hệ thống AI (số liệu 19/01 đã bị cập nhật ngày 08/03/2024)",
      "nguon": [
        "B"
      ]
    },
    {
      "y": "Vụ Midnight Blizzard xảy ra vì Azure RBAC cấu hình sai",
      "nguon": []
    },
    {
      "y": "Sau 19/01/2024 kẻ tấn công dùng thông tin lấy từ email doanh nghiệp để truy cập hoặc cố truy cập kho mã nguồn và hệ thống nội bộ",
      "nguon": [
        "D"
      ]
    },
    {
      "y": "Ngày 16/06/2023 một khách hàng báo cho Microsoft về truy cập Exchange Online bất thường (Storm-0558)",
      "nguon": [
        "F"
      ]
    },
    {
      "y": "Khách hàng phát hiện Storm-0558 nhờ log kiểm toán MailItemsAccessed",
      "nguon": []
    },
    {
      "y": "CSRB (2024) kết luận vụ Storm-0558 có thể phòng ngừa được",
      "nguon": []
    },
    {
      "y": "Mức độ thiệt hại cuối cùng của vụ Midnight Blizzard",
      "nguon": []
    },
    {
      "y": "Từ 10/2024 portal Azure bắt buộc MFA; từ 01/10/2025 Azure CLI/PowerShell/IaC/REST bắt buộc MFA cho thao tác Create/Update/Delete",
      "nguon": [
        "E"
      ]
    },
    {
      "y": "Managed identity và service principal không bị ảnh hưởng bởi MFA bắt buộc của Azure",
      "nguon": [
        "E"
      ]
    }
  ]
}</code></pre>
<pre><code class="language-javascript">// "Sổ tuyên bố": mỗi câu bạn định viết/nói về sự cố phải chỉ ra được trang nào đã nói. Dữ liệu do bài tự ghi
// theo ba trang đã đọc ngày 09/12/2026 (không phải công cụ của Microsoft, không gọi mạng).
import { readFileSync } from 'node:fs';
const d = JSON.parse(readFileSync(new URL('./tuyen-bo.json', import.meta.url), 'utf8'));
let co = 0, khong = 0;
for (const t of d.tuyen_bo) {
  if (t.nguon.length) { co++; console.log(&#96;CÓ NGUỒN   &#36;{t.nguon.join('+')}  | &#36;{t.y}&#96;); }
  else { khong++; console.log(&#96;KHÔNG NGUỒN —  | &#36;{t.y}  ⇒ không viết như sự thật&#96;); }
}
console.log(&#96;&#92;n&#36;{co} câu có nguồn, &#36;{khong} câu chưa có nguồn đã đọc.&#96;);</code></pre>
<div class="out">CÓ NGUỒN   A  | Storm-0558 dùng token giả ký bằng khoá ký MSA consumer bị lấy để vào email
CÓ NGUỒN   A  | Khoảng 25 tổ chức bị ảnh hưởng (Storm-0558)
CÓ NGUỒN   A  | Microsoft đã thay khoá và chặn token ký bằng khoá đó
KHÔNG NGUỒN —  | Cách chính xác kẻ tấn công lấy được khoá ký  ⇒ không viết như sự thật
KHÔNG NGUỒN —  | Lỗi nào trong khâu kiểm token cho phép token đó được chấp nhận  ⇒ không viết như sự thật
CÓ NGUỒN   B+C  | Midnight Blizzard dùng password spray vào tài khoản test tenant legacy phi sản xuất
CÓ NGUỒN   C  | Tài khoản đó không bật MFA
CÓ NGUỒN   B  | Cuộc tấn công KHÔNG do lỗ hổng trong sản phẩm Microsoft
CÓ NGUỒN   C  | Kẻ tấn công dùng app OAuth test cũ có quyền cao
CÓ NGUỒN   B  | Tính đến 19/01/2024 chưa có bằng chứng kẻ tấn công vào môi trường khách hàng, hệ thống production, mã nguồn hay hệ thống AI (số liệu 19/01 đã bị cập nhật ngày 08/03/2024)
KHÔNG NGUỒN —  | Vụ Midnight Blizzard xảy ra vì Azure RBAC cấu hình sai  ⇒ không viết như sự thật
CÓ NGUỒN   D  | Sau 19/01/2024 kẻ tấn công dùng thông tin lấy từ email doanh nghiệp để truy cập hoặc cố truy cập kho mã nguồn và hệ thống nội bộ
CÓ NGUỒN   F  | Ngày 16/06/2023 một khách hàng báo cho Microsoft về truy cập Exchange Online bất thường (Storm-0558)
KHÔNG NGUỒN —  | Khách hàng phát hiện Storm-0558 nhờ log kiểm toán MailItemsAccessed  ⇒ không viết như sự thật
KHÔNG NGUỒN —  | CSRB (2024) kết luận vụ Storm-0558 có thể phòng ngừa được  ⇒ không viết như sự thật
KHÔNG NGUỒN —  | Mức độ thiệt hại cuối cùng của vụ Midnight Blizzard  ⇒ không viết như sự thật
CÓ NGUỒN   E  | Từ 10/2024 portal Azure bắt buộc MFA; từ 01/10/2025 Azure CLI/PowerShell/IaC/REST bắt buộc MFA cho thao tác Create/Update/Delete
CÓ NGUỒN   E  | Managed identity và service principal không bị ảnh hưởng bởi MFA bắt buộc của Azure

12 câu có nguồn, 6 câu chưa có nguồn đã đọc.</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tenant khách hàng, quyền intern:</strong> thường chỉ Reader hoặc Contributor trên một resource group. Intern không tự tạo tài khoản "test" có quyền ở subscription; cần test thì xin tài khoản có chủ, có MFA, có ngày hết hạn.</li>
<li><strong>Kiểm kê định kỳ:</strong> app registration và credential có chủ sở hữu, có ngày hết hạn; lên lịch xoá tài khoản ngủ đông.</li>
<li><strong>MFA và Conditional Access cho mọi người</strong>, kể cả dev, kể cả tài khoản dịch vụ do người dùng (nếu bắt buộc phải có). Với máy dùng managed identity hoặc workload identity federation để không phải giữ mật khẩu.</li>
<li><strong>Quyền cấp cho group</strong>, không cho từng người; phạm vi hẹp nhất đủ dùng.</li>
<li><strong>Báo cáo sự cố có trích nguồn:</strong> khi viết post-mortem hay thuyết trình, ghi câu nào lấy từ trang nào, ngày đọc.</li>
</ul>
<h3>Với cuongthai.com thì sao</h3>
<p>cuongthai.com không có Entra ID: bí mật nằm ở <code>.env</code> trên VPS, build ở máy nhà, deploy bằng script. Vẫn có hai bài học tương đương. Thứ nhất, "tài khoản test cầm quyền thật": ngày 10/10/2026 chạy test ở máy cá nhân với khoá R2 thật khiến rác test nằm trên bucket production và một lượt chạy tự động gửi email thật; cách sửa là "hộp cát" khi không phải production, đúng tinh thần "môi trường thử nghiệm không được cầm chìa thật". Thứ hai, nếu web có ký token (JWT), khoá ký cũng là bí mật gốc: giữ ít bản, không ở trong repo, và có cách đổi khoá. Một VPS cộng script vẫn đủ khi chỉ vài người có quyền; cơ chế Entra/MFA/Conditional Access đáng dùng khi có nhiều người, nhiều tài khoản phụ và khách hàng yêu cầu truy vết.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Intern/fresher — "Password spray là gì, khác brute force thế nào?"</strong> Mẫu: spray thử ít mật khẩu phổ biến trên nhiều tài khoản để né khoá theo tài khoản; brute force thử rất nhiều mật khẩu trên một tài khoản. Đào sâu: "Phòng bằng gì?" (MFA, chặn mật khẩu yếu, nhìn log toàn tenant). Lỗi hay gặp: chỉ trả lời "đặt mật khẩu mạnh".</li>
<li><strong>Fresher — "Vụ Midnight Blizzard bắt đầu từ đâu?"</strong> Mẫu: password spray vào tài khoản test cũ phi sản xuất; blog 25/01/2024 nói tài khoản không bật MFA. Đào sâu: "Trang nào nói MFA?" Lỗi: nói MSRC 19/01/2024 nhắc MFA, hoặc nói đó là lỗ hổng sản phẩm.</li>
<li><strong>1–2 năm — "Vì sao khoá ký token bị lấy nguy hiểm hơn mật khẩu bị lộ?"</strong> Mẫu: kẻ giữ khoá tự ký token tên và hạn tuỳ ý, đứng sau bước đăng nhập, không để lại dòng phát token. Đào sâu: "Thu hồi thế nào, giá phải trả?" (bỏ kid khỏi JWKS, token hợp lệ cùng khoá cũng chết). Lỗi: gán cho Storm-0558 một nguyên nhân kỹ thuật không có trong trang nguồn.</li>
<li><strong>3+ năm — "Bạn kiểm kê danh tính phi người của một tenant thế nào?"</strong> Mẫu: liệt kê app registration, credential và ngày hết hạn, quyền ứng dụng cao, chủ sở hữu, gán quyền kế thừa; ưu tiên chuyển sang managed identity/federation; cảnh báo trên log. Đào sâu: "Làm sao không phá app đang chạy khi gỡ bí mật?" (thêm credential mới, chuyển, rồi xoá cũ). Lỗi: xoá ngay, gây sự cố.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Mở hai trang MSRC và blog 25/01/2024 (link-card bên dưới). Với mỗi câu trong bảng "ba trang nguồn", tìm đúng đoạn tương ứng.</li>
<li>Tạo thư mục trống, chép hai tệp <code>kiem-ke-mau.json</code> và <code>04-kiem-ke-tenant.mjs</code>, chạy bằng Node 22+. Sửa <code>ngayToiDaChoBiMat</code> thành 20: <code>labflow-ci</code> (bí mật 30 ngày tuổi) bị gắn thêm L4, tổng thành 9 phát hiện. Rồi thử 30: vẫn 8, vì luật L4 dùng <code>&gt;</code> chứ không phải <code>&gt;=</code> (đúng 30 ngày chưa bị coi là cũ hơn 30).</li>
<li>Đặt <code>tenant_bat_mfa_cho_tat_ca</code> thành <code>true</code> rồi chạy lại: luật nào biến mất, luật nào còn? Vì sao?</li>
<li>Nếu đã có lab ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>, chạy <code>lenh-nguoi-hoc.sh</code> (chỉ đọc) và ghi lại tên tài khoản/app nào "không ai nhận".</li>
<li>Viết ba câu về một trong hai vụ, mỗi câu kèm tên trang nguồn trong ngoặc.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in đúng 8 phát hiện ở lần chạy đầu, 9 khi đặt 20 và vẫn 8 khi đặt 30, bước 3 làm luật L1 biến mất mà luật L2 vẫn còn, và ba câu của bước 5 đều chỉ đúng trang đã nói.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Signing key (khoá ký)</span><span class="v">Khoá riêng dùng để ký token; ai giữ nó tự tạo được token hợp lệ.</span></div>
<div class="kv"><span class="k">JWKS (tập khoá công khai)</span><span class="v">Danh sách khoá công khai bên kiểm dùng để xác minh chữ ký, tra theo kid.</span></div>
<div class="kv"><span class="k">Password spray (phun mật khẩu)</span><span class="v">Thử ít mật khẩu thông dụng trên nhiều tài khoản để né khoá theo tài khoản.</span></div>
<div class="kv"><span class="k">MFA (xác thực nhiều yếu tố)</span><span class="v">Ngoài mật khẩu còn yếu tố thứ hai, ví dụ ứng dụng xác thực.</span></div>
<div class="kv"><span class="k">OAuth app (ứng dụng OAuth)</span><span class="v">Ứng dụng được cấp quyền thay mặt người dùng hoặc chính nó truy cập dữ liệu.</span></div>
<div class="kv"><span class="k">Non-production (phi sản xuất)</span><span class="v">Môi trường thử nghiệm; nhãn này không làm giảm giá trị của quyền tài khoản nắm giữ.</span></div>
<div class="kv"><span class="k">Security defaults (mặc định bảo mật)</span><span class="v">Bộ thiết lập bảo mật sẵn có của Entra, trong đó có yêu cầu đăng ký MFA.</span></div>
<div class="kv"><span class="k">MSRC (Trung tâm ứng phó bảo mật của Microsoft)</span><span class="v">Nơi Microsoft công bố thông tin về sự cố và lỗ hổng của mình.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Storm-0558 (MSRC 11/07/2023): token giả ký bằng khoá ký MSA bị lấy được dùng để vào email; Microsoft chặn, thay khoá, củng cố thư viện kiểm token.</li>
<li>Midnight Blizzard (MSRC 19/01/2024): password spray vào tài khoản test tenant cũ, phi sản xuất; "không MFA" nằm ở blog 25/01/2024, không ở trang MSRC; số liệu 19/01 đã được cập nhật ngày 08/03/2024 (kho mã nguồn, hệ thống nội bộ).</li>
<li>Khoá ký là gốc lòng tin: lộ thì token giả qua được mọi bước kiểm chữ ký và không có dòng phát token ở IdP.</li>
<li>Password spray né khoá theo tài khoản; phải nhìn toàn tenant và bắt buộc MFA. Azure đã bắt buộc MFA cho tài khoản người, còn service principal và managed identity phải bảo vệ bằng quyền hẹp và bí mật ngắn hạn.</li>
<li>Tài khoản và app "test, legacy" phải có chủ, MFA, hạn dùng và quyền tối thiểu: kiểm kê định kỳ.</li>
<li>Chỉ viết điều nguồn nói; điều nghe hợp lý mà chưa có nguồn thì không viết như sự thật.</li>
</ul>
<a class="link-card" href="https://www.microsoft.com/en-us/msrc/blog/2023/07/microsoft-mitigates-china-based-threat-actor-storm-0558-targeting-of-customer-email" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MSRC 11/07/2023 — Storm-0558</span><span class="lc-sub">Nguồn chính của vụ 1: diễn biến, cách Microsoft chặn và thay khoá, các lần cập nhật.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/msrc/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MSRC 19/01/2024 — Midnight Blizzard</span><span class="lc-sub">Nguồn chính của vụ 2: password spray, tài khoản test cũ, phạm vi đã biết lúc đăng.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/security/blog/2024/01/25/midnight-blizzard-guidance-for-responders-on-nation-state-attack/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Microsoft Security blog 25/01/2024 — hướng dẫn cho người ứng cứu</span><span class="lc-sub">Chi tiết "không MFA", app OAuth test cũ và cách săn dấu vết trong tenant của bạn.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/msrc/blog/2024/03/update-on-microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">MSRC 08/03/2024 — cập nhật Midnight Blizzard</span><span class="lc-sub">Kẻ tấn công dùng thông tin lấy từ email để truy cập kho mã nguồn và hệ thống nội bộ; bí mật dùng chung với khách hàng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/authentication/concept-mandatory-multifactor-authentication" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">MFA bắt buộc cho Azure (Microsoft Learn)</span><span class="lc-sub">Mốc áp dụng cho portal, CLI, PowerShell, IaC, REST; workload identity không bị ảnh hưởng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/security-defaults" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Security defaults trong Microsoft Entra ID</span><span class="lc-sub">Bộ thiết lập sẵn có bật MFA; điều kiện áp dụng và khi nào nên chuyển sang Conditional Access.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/conditional-access/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Conditional Access — tổng quan</span><span class="lc-sub">Đặt luật "đăng nhập phải qua MFA" theo người, ứng dụng và ngữ cảnh.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity-platform/signing-key-rollover" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Xoay khoá ký trên nền tảng danh tính Microsoft</span><span class="lc-sub">Vì sao ứng dụng phải lấy khoá từ metadata chứ không ghim cứng một khoá.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — 🧪 Lab 2: lock down LabFlow on Azure + 🛠 Project milestone 2|||2.5 — 🧪 Lab 2: khoá cửa LabFlow trên Azure (Entra ID, RBAC) + 🛠 Mốc dự án 2",
      slug: "azd-2-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 2: viết bộ kiểm cho kế hoạch phân quyền (phạm vi, role, mặt phẳng dữ liệu, danh tính cho máy), dựng danh tính thật trên tài khoản của bạn, rồi nộp Mốc dự án 2 là kế hoạch danh tính của đề tài.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · Lab and project milestone</span>
<h2>Lock the doors of LabFlow on Azure: who may do what where, an app that carries a "badge tied to the machine" instead of a key — and a machine that checks the plan before anyone grants a real permission</h2>
<p class="lead">This lab joins the four lessons of chapter 2 into one first-week job: write the permission plan for LabFlow on Azure (which groups, which roles, at which scope, which identity each app and pipeline uses), then write a checker that answers two questions: "does this plan go too far anywhere?" and "do the jobs that must be done have enough permission?". Part A runs on your machine, no account needed. Part B builds real identities on your own account. Part C moves the checkers into a pipeline. At the end you hand in Project Milestone 2.</p>

<h3>The situation and the task</h3>
<p>A made-up scenario. You are a DevOps intern in the LabFlow team (lab room booking, equipment lending, sensor data). Your lead writes: "Next week the whole team enters the subscription (the project's own utility contract, with its own bill). I do not want to hand out Owner (the owner's permission) to everyone like last year's course project. Write me the permission plan: which groups, which role (a named bundle of permissions), at which scope; which identity the app and the pipeline use, and whether they keep a secret. Then write a checker — I want a machine to say 'this goes too far', not me reading line by line. I review on Friday."</p>
<p>Everyday picture: before a building opens you draw the plan of "which badge opens which room" and ask a guard to walk through it: can the cleaner get into the vault room? Was the old contractor's badge collected? Fixing a pencil line on the plan costs far less than recalling badges after something has happened. Azure is the same: fixing one line in a plan file costs far less than removing a permission after it has already been used.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Part A</span><span class="lz-t">Write the plan checker</span><span class="lz-d">Six Node functions over <code>identity-plan.json</code>: scope, role, who can do what, findings that go too far, unused permissions, try-removing.</span></div>
  <div class="lz-step"><span class="lz-k">Part B</span><span class="lz-t">Check the real thing</span><span class="lz-d">An identity tied to an app, a Key Vault and an Entra group on your account; let the checker read the real result.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 2</span><span class="lz-t">The card <code>moc2.yml</code></span><span class="lz-d">The identity plan of your topic: groups, assignments, workloads, MFA.</span></div>
  <div class="lz-step"><span class="lz-k">Part C</span><span class="lz-t">The pipeline checks again</span><span class="lz-d">Push to the repo, let the pipeline rerun six checkers, then clean up both the resource group and the Entra group.</span></div>
</div>

<h3>What you bring from the four previous lessons</h3>
<table>
<thead><tr><th>Lesson</th><th>Idea to carry</th><th>Used in requirement</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">2.1 Entra ID</a></td><td>Identities come in four kinds (people, groups, applications, machines). An application can hold a long-lived secret, a certificate, or no secret at all (federated). MFA is switched on with security defaults or Conditional Access.</td><td>4, Milestone 2</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2 Azure RBAC</a></td><td>A permission = who + role + scope. Granted at a higher level, it flows down to every level below. Permissions add up; a role is "actions minus notActions" and <em>notActions is not a prohibition</em>. The control plane and the data plane are separate.</td><td>1, 2, 3, 5, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3 Managed identity</a></td><td>A badge tied to the machine: an app on Azure asks the host's token endpoint for a token, with no key in hand. Reading a secret's value is a <em>data</em> permission, granted at the smallest scope.</td><td>2, 4, Part B</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">2.4 Two identity incidents</a></td><td>Lessons for your own tenant: a test account without MFA, an old application with high permissions, secrets that are too old. This lab does not retell the two cases; it turns their lessons into rules a machine can check.</td><td>4</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>What you know from AWS</th><th>Used in this lab</th><th>The difference</th></tr></thead>
<tbody>
<tr><td>An IAM policy attached to a user/group/role (the policy body says what is allowed on which resources)</td><td>A role assignment = recipient + role + scope</td><td>In Azure, "on which resources" lives in the <em>scope of the assignment</em>, not in the role body. The same role assigned at a resource group or at the subscription gives very different results.</td></tr>
<tr><td>An IAM role for EC2 / an ECS task</td><td>The managed identity of an App Service (and VMs, AKS…)</td><td>Close to 1–1 in idea. The difference: the identity lives in Entra ID, and in an RBAC-mode Key Vault, reading a secret is its own data role, not a policy attached to the vault.</td></tr>
<tr><td>OIDC from GitHub Actions into an AWS role</td><td>A service connection using workload identity federation (chapter 9)</td><td>Same idea: the pipeline swaps a short-lived token for access and keeps no long-lived key. This lab only checks the <em>plan</em> (the pipeline holds no secret, small permissions); how to build it is in lesson 9.</td></tr>
</tbody>
</table>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-3-toi-thieu">AWS 1.3 — least privilege in practice</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">AWS 1.5 — roles and temporary credentials</a>: grant enough, not broadly for convenience, and give machines a temporary badge rather than a long-lived key. This lab does not teach those two ideas again; it only asks them the Azure way: <em>at which scope is it assigned</em> and <em>is the data role in the right place</em>.</p></div>

<h3>Requirements (numbered)</h3>
<p>Every function lives in <code>access.mjs</code>; the file already contains the helpers (<code>path</code>, <code>levelOf</code>, <code>matches</code>). You fix six functions. The data is <code>identity-plan.json</code> (see "Starter code").</p>
<ol>
<li><strong><code>coversScope(assignScope, target)</code></strong> — does an assignment at <code>assignScope</code> reach <code>target</code>? For subscriptions, resource groups and resources, inheritance follows whole <em>segments</em> of the path: <code>.../resourceGroups/rg-labflow-dev-sea</code> reaches <code>.../rg-labflow-dev-sea/providers/...</code> but does NOT reach <code>.../rg-labflow-dev-sea-old/...</code>. Resource IDs compare without regard to case. This lab skips management groups: there, inheritance follows a parent–child tree rather than a path prefix (lesson 2.2 simulated it with a tree).</li>
<li><strong><code>roleAllows(role, action, plane)</code></strong> — does the role allow this action? The control plane (<code>control</code>, managing resources) uses <code>actions</code> minus <code>notActions</code>; the data plane (<code>data</code>, reading content inside) uses <code>dataActions</code> minus <code>notDataActions</code>. The <code>*</code> sign matches any string (the <code>matches</code> function is already written).</li>
<li><strong><code>grants(plan, principal, action, plane, target)</code></strong> — return the array of assignment <code>id</code>s that let this person/identity do that action at <code>target</code>. A person in a group gets the group's permissions. Permissions add up: one allowing assignment is enough, and this lab has no "deny".</li>
<li><strong><code>planProblems(plan)</code></strong> — return a list of findings <code>{ code, subject, text }</code> for the six codes in the table below. Drawn from lessons 2.1–2.4: no direct assignment to people, only the admin group may hold the power to grant permissions at a wide scope, machine identities must not hold wide permissions, test accounts must hold nothing and must have MFA, applications running in Azure must not keep a secret.</li>
<li><strong><code>unusedAssignments(plan)</code></strong> — the <code>id</code>s of assignments that serve none of the <code>needs</code> with <code>expect: "allow"</code>. This is how a machine says "nobody needs this permission".</li>
<li><strong><code>whatIfRemove(plan, id)</code></strong> — try removing one assignment (in memory only) and return <code>{ brokenNeeds, fixedViolations }</code>: the needs that are currently fine but would break, and the needs that are currently violated but would be fixed. Like <code>what-if</code> (try before you do) in lesson 1.3: preview the consequence, then delete for real.</li>
<li><strong>Project milestone 2</strong> — the card <code>moc2.yml</code> for your topic, passing <code>check-moc2.mjs</code> (see "🛠 Project milestone 2").</li>
</ol>
<table>
<thead><tr><th>Finding code</th><th>When it fires</th><th>Drawn from</th></tr></thead>
<tbody>
<tr><td><code>USER_DIRECT</code></td><td>an assignment with <code>type: "User"</code> (assigned straight to a person)</td><td>2.2: assign to groups, not to individuals</td></tr>
<tr><td><code>ADMIN_TOO_BROAD</code></td><td>a role that <em>can write role assignments</em> (Owner, User Access Administrator) at subscription level or wider, held by someone who is not <code>adminGroup</code></td><td>2.2: Owner only for a few</td></tr>
<tr><td><code>WORKLOAD_TOO_BROAD</code></td><td>a machine identity (<code>ServicePrincipal</code>) holding a role that can grant permissions, or a <code>*</code> role at subscription level or wider</td><td>2.2, 2.3</td></tr>
<tr><td><code>TEST_ACCOUNT_HAS_ROLE</code></td><td>an account with <code>kind: "test"</code> holding any assignment, including through a group</td><td>2.4</td></tr>
<tr><td><code>NO_MFA</code></td><td>an account with <code>mfa: false</code></td><td>2.1, 2.4</td></tr>
<tr><td><code>SECRET_IN_AZURE</code></td><td>a workload that runs in Azure (<code>runsIn: "azure"</code>) but still holds <code>credential: "secret"</code></td><td>2.3</td></tr>
</tbody>
</table>

<h3>Starter code — run it to see where it is wrong</h3>
<p>Reuse the <code>azure-lab</code> folder built in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (it already has <code>package.json</code> and <code>js-yaml@4</code>). Create the three files below in it; the names differ completely from labs 0.2 and 1.6, so nothing is overwritten. You need Node 22 or newer. All names, the subscription ID (all zeros) and the accounts are made-up data.</p>
<p><code>identity-plan.json</code> — LabFlow's plan. <code>scopes</code> gives short names to the real paths; <code>roles</code> holds <em>shortened</em> role definitions (the real Contributor has more <code>notActions</code> than this copy, see lesson 2.2); <code>needs</code> is what each party must be able to do (<code>allow</code>) or must be blocked from doing (<code>deny</code>):</p>
<pre><code class="language-json">{
  "adminGroup": "grp-labflow-admins",
  "scopes": {
    "sub": "/subscriptions/00000000-0000-0000-0000-000000000000",
    "rgDev": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-dev-sea",
    "rgDevOld": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-dev-sea-old",
    "rgProd": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-prod-sea",
    "appDev": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-dev-sea/providers/Microsoft.Web/sites/app-labflow-dev",
    "kvDev": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-dev-sea/providers/Microsoft.KeyVault/vaults/kv-labflow-dev",
    "appProd": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-prod-sea/providers/Microsoft.Web/sites/app-labflow-prod",
    "kvProd": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-prod-sea/providers/Microsoft.KeyVault/vaults/kv-labflow-prod",
    "appOld": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-dev-sea-old/providers/Microsoft.Web/sites/app-labflow-old"
  },
  "roles": {
    "Owner": { "actions": ["*"], "notActions": [] },
    "Contributor": { "actions": ["*"], "notActions": ["Microsoft.Authorization/*/Delete", "Microsoft.Authorization/*/Write", "Microsoft.Authorization/elevateAccess/Action"] },
    "Reader": { "actions": ["*/read"], "notActions": [] },
    "User Access Administrator": { "actions": ["*/read", "Microsoft.Authorization/*", "Microsoft.Support/*"], "notActions": [] },
    "Key Vault Secrets User": { "actions": ["Microsoft.Authorization/*/read"], "notActions": [],
      "dataActions": ["Microsoft.KeyVault/vaults/secrets/getSecret/action", "Microsoft.KeyVault/vaults/secrets/readMetadata/action"], "notDataActions": [] },
    "LabFlow Deployer (custom)": { "actions": ["Microsoft.Web/sites/read", "Microsoft.Web/sites/write", "Microsoft.Web/sites/slots/*", "Microsoft.Web/sites/restart/Action"], "notActions": [] }
  },
  "groups": {
    "grp-labflow-admins": ["cuong"],
    "grp-labflow-dev": ["an", "binh", "test-legacy"],
    "grp-labflow-viewers": ["chi", "khach"]
  },
  "accounts": [
    { "name": "cuong", "kind": "staff", "mfa": true },
    { "name": "an", "kind": "staff", "mfa": true },
    { "name": "binh", "kind": "staff", "mfa": true },
    { "name": "chi", "kind": "staff", "mfa": true },
    { "name": "khach", "kind": "guest", "mfa": true },
    { "name": "test-legacy", "kind": "test", "mfa": false }
  ],
  "workloads": [
    { "name": "app-labflow-dev", "runsIn": "azure", "credential": "managed-identity" },
    { "name": "pipeline-labflow", "runsIn": "azure-devops", "credential": "federated" },
    { "name": "report-job", "runsIn": "azure", "credential": "secret" }
  ],
  "assignments": [
    { "id": "a1", "who": "grp-labflow-admins", "type": "Group", "role": "Owner", "scope": "sub" },
    { "id": "a2", "who": "grp-labflow-dev", "type": "Group", "role": "Contributor", "scope": "rgDev" },
    { "id": "a3", "who": "grp-labflow-viewers", "type": "Group", "role": "Reader", "scope": "rgDev" },
    { "id": "a4", "who": "binh", "type": "User", "role": "Owner", "scope": "sub" },
    { "id": "a5", "who": "app-labflow-dev", "type": "ServicePrincipal", "role": "Key Vault Secrets User", "scope": "kvDev" },
    { "id": "a6", "who": "pipeline-labflow", "type": "ServicePrincipal", "role": "Contributor", "scope": "sub" },
    { "id": "a7", "who": "report-job", "type": "ServicePrincipal", "role": "Reader", "scope": "rgDev" },
    { "id": "a8", "who": "app-labflow-dev", "type": "ServicePrincipal", "role": "Contributor", "scope": "rgDev" },
    { "id": "a9", "who": "pipeline-labflow", "type": "ServicePrincipal", "role": "LabFlow Deployer (custom)", "scope": "appDev" },
    { "id": "a10", "who": "chi", "type": "User", "role": "Reader", "scope": "rgProd" }
  ],
  "needs": [
    { "id": "n1", "who": "an", "action": "Microsoft.Web/sites/write", "plane": "control", "scope": "appDev", "expect": "allow", "why": "dev deploys to dev" },
    { "id": "n2", "who": "chi", "action": "Microsoft.Web/sites/read", "plane": "control", "scope": "appDev", "expect": "allow", "why": "viewer looks at the dev app" },
    { "id": "n3", "who": "app-labflow-dev", "action": "Microsoft.KeyVault/vaults/secrets/getSecret/action", "plane": "data", "scope": "kvDev", "expect": "allow", "why": "the app reads its secret" },
    { "id": "n4", "who": "pipeline-labflow", "action": "Microsoft.Web/sites/slots/write", "plane": "control", "scope": "appDev", "expect": "allow", "why": "pipeline deploys to a slot" },
    { "id": "n5", "who": "report-job", "action": "Microsoft.Web/sites/read", "plane": "control", "scope": "appDev", "expect": "allow", "why": "job reads the web app properties" },
    { "id": "n6", "who": "an", "action": "Microsoft.Authorization/roleAssignments/write", "plane": "control", "scope": "rgDev", "expect": "deny", "why": "a dev must not grant roles" },
    { "id": "n7", "who": "pipeline-labflow", "action": "Microsoft.Web/sites/delete", "plane": "control", "scope": "appProd", "expect": "deny", "why": "the pipeline must not delete prod" },
    { "id": "n8", "who": "an", "action": "Microsoft.KeyVault/vaults/secrets/getSecret/action", "plane": "data", "scope": "kvDev", "expect": "deny", "why": "Contributor does not read secret values" },
    { "id": "n9", "who": "cuong", "action": "Microsoft.KeyVault/vaults/secrets/getSecret/action", "plane": "data", "scope": "kvProd", "expect": "deny", "why": "Owner does not read secret values" },
    { "id": "n10", "who": "test-legacy", "action": "Microsoft.Web/sites/write", "plane": "control", "scope": "appDev", "expect": "deny", "why": "a test account must hold nothing" },
    { "id": "n11", "who": "app-labflow-dev", "action": "Microsoft.Web/sites/delete", "plane": "control", "scope": "appProd", "expect": "deny", "why": "dev app must not touch prod" },
    { "id": "n12", "who": "cuong", "action": "Microsoft.Authorization/roleAssignments/write", "plane": "control", "scope": "rgDev", "expect": "allow", "why": "the admin grants roles" }
  ]
}</code></pre>
<p>Two notes for reading the data. First, <code>app-labflow-old</code> sits in a resource group whose name is just <code>-old</code> longer than <code>rg-labflow-dev-sea</code>: that is a deliberate trap. Second, <code>test-legacy</code> is never assigned anything directly, but stands in the group <code>grp-labflow-dev</code> — permissions flow through the group.</p>
<p>The scope tree of the plan, and two assignments so you can see what "flows down" means:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">sub — the subscription</div><div class="lz-nsub">a1: the admins group holds Owner here, so it flows down to EVERYTHING below.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">rgDev, rgDevOld, rgProd — three sibling resource groups</div><div class="lz-nsub">a2: the dev group holds Contributor at rgDev. It does NOT cross to rgDevOld even though the names start the same, and it does not cross to rgProd.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">appDev, kvDev (in rgDev); appProd, kvProd (in rgProd); appOld (in rgDevOld)</div><div class="lz-nsub">a5: the app's identity holds Key Vault Secrets User at kvDev only — the smallest scope that works.</div></div></div>
</div>
<p><code>access.mjs</code> — the starter. Every function "works" but each takes a shortcut. Read it closely to spot the shortcuts:</p>
<pre><code class="language-javascript">// access.mjs — STARTER: helpers are done, six functions need your work.
export const path = (plan, key) =&gt; plan.scopes[key] ?? key;

// Azure resource IDs are compared without regard to case.
export function levelOf(scope) {
  const s = scope.toLowerCase().replace(/&#92;/+$/, '');
  if (/^&#92;/subscriptions&#92;/[^/]+$/.test(s)) return 'sub';
  if (/^&#92;/subscriptions&#92;/[^/]+&#92;/resourcegroups&#92;/[^/]+$/.test(s)) return 'rg';
  if (s.startsWith('/subscriptions/')) return 'resource';
  return 'other'; // management group, root, anything wider than a subscription
}

// "*" matches any run of characters (including "/"), case-insensitive.
export function matches(pattern, action) {
  const re = pattern.replace(/[.+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;').replace(/&#92;*/g, '.*');
  return new RegExp('^' + re + '$', 'i').test(action);
}

// 1. Does an assignment at assignScope reach target?
export function coversScope(assignScope, target) {
  return target.startsWith(assignScope);
}

// 2. Does this role definition allow the action on that plane ('control' or 'data')?
export function roleAllows(role, action, plane) {
  return role.actions.some((p) =&gt; matches(p, action));
}

// 3. Which assignment ids let &#96;principal&#96; do &#96;action&#96; on &#96;target&#96; (a scope key or a path)?
export function grants(plan, principal, action, plane, target) {
  return plan.assignments
    .filter((a) =&gt; a.who === principal
      &amp;&amp; coversScope(path(plan, a.scope), path(plan, target))
      &amp;&amp; roleAllows(plan.roles[a.role], action, plane))
    .map((a) =&gt; a.id);
}

// 4. Findings: [{ code, subject, text }]. Only the first rule is written.
export function planProblems(plan) {
  const out = [];
  for (const a of plan.assignments) {
    if (a.type === 'User') out.push({ code: 'USER_DIRECT', subject: a.id, text: a.who + ' has ' + a.role + ' directly: use a group' });
  }
  return out;
}

// Given: status of every need = what the plan allows vs what we expect.
export function needsReport(plan) {
  return plan.needs.map((n) =&gt; {
    const by = grants(plan, n.who, n.action, n.plane, n.scope);
    return { id: n.id, who: n.who, expect: n.expect, by, ok: (by.length &gt; 0) === (n.expect === 'allow') };
  });
}

// 5. Assignment ids that serve none of the needs with expect "allow".
export function unusedAssignments(plan) {
  return [];
}

// 6. What happens if assignment &#96;id&#96; is removed? { brokenNeeds: [ids], fixedViolations: [ids] }
export function whatIfRemove(plan, id) {
  return { brokenNeeds: [], fixedViolations: [] };
}</code></pre>
<p><code>check-access.mjs</code> — the checker (a convention of this course, not an Azure tool). It loads the file you give it and runs 28 tests. You do not edit it:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node check-access.mjs [access file]
const file = process.argv[2] ?? './access.mjs';
const m = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL('./identity-plan.json', import.meta.url), 'utf8'));
const P = plan.scopes;
const same = (a, b) =&gt; JSON.stringify(a) === JSON.stringify(b);
const codes = (c) =&gt; m.planProblems(plan).filter((p) =&gt; p.code === c).map((p) =&gt; p.subject);
const tests = [
  ['scope: subscription covers its resource group', () =&gt; m.coversScope(P.sub, P.rgDev) === true],
  ['scope: resource group covers a resource inside it', () =&gt; m.coversScope(P.rgDev, P.appDev) === true],
  ['scope: rg-labflow-dev-sea does NOT cover rg-labflow-dev-sea-old', () =&gt; m.coversScope(P.rgDev, P.rgDevOld) === false],
  ['scope: a child does not cover its parent', () =&gt; m.coversScope(P.appDev, P.rgDev) === false],
  ['scope: IDs compare without regard to case', () =&gt; m.coversScope(P.rgDev.toUpperCase(), P.appDev) === true],
  ['role: Reader allows a read', () =&gt; m.roleAllows(plan.roles.Reader, 'Microsoft.Web/sites/read', 'control') === true],
  ['role: Reader does not allow a write', () =&gt; m.roleAllows(plan.roles.Reader, 'Microsoft.Web/sites/write', 'control') === false],
  ['role: Contributor allows a write', () =&gt; m.roleAllows(plan.roles.Contributor, 'Microsoft.Web/sites/write', 'control') === true],
  ['role: Contributor cannot write role assignments (notActions)', () =&gt; m.roleAllows(plan.roles.Contributor, 'Microsoft.Authorization/roleAssignments/write', 'control') === false],
  ['role: Owner can write role assignments', () =&gt; m.roleAllows(plan.roles.Owner, 'Microsoft.Authorization/roleAssignments/write', 'control') === true],
  ['role: Owner cannot read a secret value (data plane)', () =&gt; m.roleAllows(plan.roles.Owner, 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data') === false],
  ['role: Key Vault Secrets User reads a secret value (data plane)', () =&gt; m.roleAllows(plan.roles['Key Vault Secrets User'], 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data') === true],
  ['grants: a group member writes the dev app through the group', () =&gt; same(m.grants(plan, 'an', 'Microsoft.Web/sites/write', 'control', 'appDev'), ['a2'])],
  ['grants: the same member cannot write the prod app', () =&gt; same(m.grants(plan, 'an', 'Microsoft.Web/sites/write', 'control', 'appProd'), [])],
  ['grants: a rule on rg-labflow-dev-sea does not reach the app in the -old group', () =&gt; same(m.grants(plan, 'app-labflow-dev', 'Microsoft.Web/sites/write', 'control', 'appOld'), [])],
  ['grants: the app identity reads its secret through a5 only', () =&gt; same(m.grants(plan, 'app-labflow-dev', 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data', 'kvDev'), ['a5'])],
  ['grants: an Owner has no data-plane access to prod secrets', () =&gt; same(m.grants(plan, 'cuong', 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data', 'kvProd'), [])],
  ['problems: USER_DIRECT finds a4 and a10 only', () =&gt; same(codes('USER_DIRECT'), ['a4', 'a10'])],
  ['problems: ADMIN_TOO_BROAD finds a4 (not the admin group a1)', () =&gt; same(codes('ADMIN_TOO_BROAD'), ['a4'])],
  ['problems: WORKLOAD_TOO_BROAD finds a6 only', () =&gt; same(codes('WORKLOAD_TOO_BROAD'), ['a6'])],
  ['problems: the test account holds a role through a group', () =&gt; same(codes('TEST_ACCOUNT_HAS_ROLE'), ['test-legacy'])],
  ['problems: NO_MFA finds test-legacy', () =&gt; same(codes('NO_MFA'), ['test-legacy'])],
  ['problems: SECRET_IN_AZURE finds report-job', () =&gt; same(codes('SECRET_IN_AZURE'), ['report-job'])],
  ['problems: exactly 7 findings, no false alarms', () =&gt; m.planProblems(plan).length === 7],
  ['unused: a4, a8 and a10 serve no need', () =&gt; same(m.unusedAssignments(plan), ['a4', 'a8', 'a10'])],
  ['what-if: removing a5 breaks need n3', () =&gt; same(m.whatIfRemove(plan, 'a5').brokenNeeds, ['n3'])],
  ['what-if: removing a6 breaks nothing and fixes n7', () =&gt; { const r = m.whatIfRemove(plan, 'a6'); return same(r.brokenNeeds, []) &amp;&amp; same(r.fixedViolations, ['n7']); }],
  ['what-if: removing a2 breaks n1 and fixes n10', () =&gt; { const r = m.whatIfRemove(plan, 'a2'); return same(r.brokenNeeds, ['n1']) &amp;&amp; same(r.fixedViolations, ['n10']); }],
];
let pass = 0;
for (const [name, fn] of tests) {
  let ok = false;
  try { ok = fn() === true; } catch (e) { ok = false; }
  if (ok) pass += 1;
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
}
console.log(pass + '/' + tests.length + ' passed');
process.exitCode = pass === tests.length ? 0 : 1;</code></pre>
<p>Run the starter (real run on the authoring machine: macOS arm64, Node 26.8.1):</p>
<pre><code class="language-bash">node check-access.mjs ./access.mjs</code></pre>
<div class="out">PASS scope: subscription covers its resource group
PASS scope: resource group covers a resource inside it
FAIL scope: rg-labflow-dev-sea does NOT cover rg-labflow-dev-sea-old
PASS scope: a child does not cover its parent
FAIL scope: IDs compare without regard to case
PASS role: Reader allows a read
PASS role: Reader does not allow a write
PASS role: Contributor allows a write
FAIL role: Contributor cannot write role assignments (notActions)
PASS role: Owner can write role assignments
FAIL role: Owner cannot read a secret value (data plane)
FAIL role: Key Vault Secrets User reads a secret value (data plane)
FAIL grants: a group member writes the dev app through the group
PASS grants: the same member cannot write the prod app
FAIL grants: a rule on rg-labflow-dev-sea does not reach the app in the -old group
FAIL grants: the app identity reads its secret through a5 only
PASS grants: an Owner has no data-plane access to prod secrets
PASS problems: USER_DIRECT finds a4 and a10 only
FAIL problems: ADMIN_TOO_BROAD finds a4 (not the admin group a1)
FAIL problems: WORKLOAD_TOO_BROAD finds a6 only
FAIL problems: the test account holds a role through a group
FAIL problems: NO_MFA finds test-legacy
FAIL problems: SECRET_IN_AZURE finds report-job
FAIL problems: exactly 7 findings, no false alarms
FAIL unused: a4, a8 and a10 serve no need
FAIL what-if: removing a5 breaks need n3
FAIL what-if: removing a6 breaks nothing and fixes n7
FAIL what-if: removing a2 breaks n1 and fixes n10
10/28 passed
exit 1</div>
<p>Ten tests are green, and a few of them are green only because the bug has not shown itself yet, not because the code is right. To see exactly how each shortcut goes wrong, ask the four questions below of both the starter and the solution (<code>access.solution.mjs</code>, at the end of the lesson — do not open it yet; real run):</p>
<pre><code class="language-javascript">// Runs the SAME three questions against the starter and the solution, to show what each naive shortcut gets wrong.
import { readFileSync } from 'node:fs';
import * as starter from './access.mjs';
import * as solution from './access.solution.mjs';

const plan = JSON.parse(readFileSync(new URL('./identity-plan.json', import.meta.url), 'utf8'));
const rows = [
  ['1. does the rule on rg-labflow-dev-sea reach the app in rg-labflow-dev-sea-old?', (m) =&gt; m.coversScope(plan.scopes.rgDev, plan.scopes.appOld)],
  ['2. may Contributor write role assignments?', (m) =&gt; m.roleAllows(plan.roles.Contributor, 'Microsoft.Authorization/roleAssignments/write', 'control')],
  ['3. may Owner read a secret VALUE (data plane)?', (m) =&gt; m.roleAllows(plan.roles.Owner, 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data')],
  ['4. who may read the dev secret value? (app-labflow-dev)', (m) =&gt; m.grants(plan, 'app-labflow-dev', 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data', 'kvDev').join(',') || '(nobody)'],
];
for (const [q, f] of rows) console.log(q + '&#92;n   starter: ' + f(starter) + '   solution: ' + f(solution));</code></pre>
<div class="out">1. does the rule on rg-labflow-dev-sea reach the app in rg-labflow-dev-sea-old?
   starter: true   solution: false
2. may Contributor write role assignments?
   starter: true   solution: false
3. may Owner read a secret VALUE (data plane)?
   starter: true   solution: false
4. who may read the dev secret value? (app-labflow-dev)
   starter: a8   solution: a5</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the names start the same" does not mean "inside each other".</strong> <code>startsWith</code> on raw strings gives <code>true</code> in question 1: a permission at <code>rg-labflow-dev-sea</code> spills into <code>rg-labflow-dev-sea-old</code>. Two neighbouring shortcuts are even more dangerous: dropping <code>notActions</code> lets Contributor grant permissions (question 2), and ignoring the plane lets Owner "read" a secret's value (question 3) — and question 4 shows the consequence: the app is recorded as "reading the secret thanks to <code>a8</code>" (a Contributor role, which has no data permission at all), so the starter checker approves a wrong plan as correct. How to avoid it: compare by path segment (<code>t === a || t.startsWith(a + '/')</code>), and always write tests for the "must not" direction too.</p></div>

<h3>Hints — one layer at a time, try first</h3>
<p>Run the checker, fix one function, run again. Open hint 1 only when truly stuck, then 2, then 3.</p>
<h4>Hint 1 — a way of thinking</h4>
<p>For <code>coversScope</code>: two paths; append a <code>/</code> to the end of the assignment's path before comparing the prefix, and compare without regard to case. For <code>roleAllows</code>: "allowed" and "not excluded" are two conditions that must both hold. For <code>grants</code>: the person has, in addition, every group they belong to; ask "who holds what" first, then filter by scope and role. For <code>whatIfRemove</code>: compute <code>needsReport</code> twice, before and after dropping one assignment, then compare need by need.</p>
<h4>Hint 2 — structure</h4>
<p><code>planProblems</code>: one loop over <code>assignments</code> (<code>USER_DIRECT</code>, <code>ADMIN_TOO_BROAD</code>, <code>WORKLOAD_TOO_BROAD</code>), one over <code>accounts</code> (<code>TEST_ACCOUNT_HAS_ROLE</code>, <code>NO_MFA</code>), one over <code>workloads</code> (<code>SECRET_IN_AZURE</code>). "A role that can grant permissions" needs no list of names: it is the role for which <code>roleAllows</code> allows the action <code>Microsoft.Authorization/roleAssignments/write</code> on the control plane — Owner has it, Contributor does not (because of <code>notActions</code>). <code>unusedAssignments</code>: collect every id that <code>grants</code> returns for the <code>allow</code> needs, then take the rest.</p>
<h4>Hint 3 — close to the solution</h4>
<p>A helper <code>identitiesOf(plan, principal)</code> returns <code>[principal, ...the groups containing principal]</code>; <code>grants</code> keeps assignments whose <code>who</code> is in that list. <code>whatIfRemove</code>: <code>const after = needsReport({ ...plan, assignments: plan.assignments.filter((a) =&gt; a.id !== id) })</code>; a need is "broken" when <code>before.ok &amp;&amp; !after.ok</code> and "fixed" when <code>!before.ok &amp;&amp; after.ok</code>. Start with <code>coversScope</code> and <code>roleAllows</code>: once those two are fixed, the whole "grants" row turns green with them.</p>
<p>When all 28 tests are green, run the report to <em>see</em> the plan (the file <code>report-access.mjs</code> below; it is a simulation, said so on its first line):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node report-access.mjs [access file] [plan file]
const file = process.argv[2] ?? './access.mjs';
const planFile = process.argv[3] ?? './identity-plan.json';
const m = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL(planFile, import.meta.url), 'utf8'));

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang role-based-access-control/overview và role-definitions: quyền cộng dồn, kế thừa theo đường dẫn, actions trừ notActions');
console.log('Bỏ qua: deny assignment, điều kiện (ABAC), nhóm lồng nhau, PIM, độ trễ lan truyền, management group');

console.log('&#92;n== Phát hiện trong kế hoạch');
const problems = m.planProblems(plan);
for (const p of problems) console.log('[' + p.code + '] ' + p.subject + ': ' + p.text);
console.log(problems.length + ' phát hiện');

console.log('&#92;n== Nhu cầu: kế hoạch cho phép đúng cái cần, chặn đúng cái cấm?');
let bad = 0;
for (const r of m.needsReport(plan)) {
  if (!r.ok) bad += 1;
  console.log((r.ok ? 'OK        ' : 'VI PHẠM   ') + r.id.padEnd(4) + r.who.padEnd(17) + ('đáng lẽ ' + r.expect).padEnd(16) + (r.by.length ? 'được cấp bởi ' + r.by.join(',') : 'không ai cấp'));
}
console.log(bad + ' nhu cầu vi phạm');

console.log('&#92;n== Gán quyền không phục vụ nhu cầu nào');
console.log(m.unusedAssignments(plan).join(', ') || '(không có)');

console.log('&#92;n== Nếu gỡ thử một gán quyền');
for (const id of ['a2', 'a5', 'a6'].filter((x) =&gt; plan.assignments.some((a) =&gt; a.id === x))) {
  const r = m.whatIfRemove(plan, id);
  console.log('gỡ ' + id + ' -&gt; hỏng: [' + r.brokenNeeds.join(',') + ']  được sửa: [' + r.fixedViolations.join(',') + ']');
}</code></pre>
<pre><code class="language-bash">node report-access.mjs ./access.mjs</code></pre>
<p>With the starter, the report lies in two ways: it sees only two findings (there should be seven), and it misreads the list of needs — the developer (<code>n1</code>), the viewer (<code>n2</code>) and the admin group (<code>n12</code>) are reported as "nobody grants this" because the function does not know about groups yet, while the app is reported as reading the secret "thanks to <code>a8</code>" (a Contributor role). The lines worth reading, cut from the real output:</p>
<div class="out">…
== Nhu cầu: kế hoạch cho phép đúng cái cần, chặn đúng cái cấm?
VI PHẠM   n1  an               đáng lẽ allow   không ai cấp
VI PHẠM   n2  chi              đáng lẽ allow   không ai cấp
OK        n3  app-labflow-dev  đáng lẽ allow   được cấp bởi a8
OK        n4  pipeline-labflow đáng lẽ allow   được cấp bởi a6,a9
OK        n5  report-job       đáng lẽ allow   được cấp bởi a7
OK        n6  an               đáng lẽ deny    không ai cấp
VI PHẠM   n7  pipeline-labflow đáng lẽ deny    được cấp bởi a6
OK        n8  an               đáng lẽ deny    không ai cấp
OK        n9  cuong            đáng lẽ deny    không ai cấp
OK        n10 test-legacy      đáng lẽ deny    không ai cấp
OK        n11 app-labflow-dev  đáng lẽ deny    không ai cấp
VI PHẠM   n12 cuong            đáng lẽ allow   không ai cấp
4 nhu cầu vi phạm
…</div>

<h3>Part B — check on your own account</h3>
<p>Before creating anything, open the budget <code>budget-labflow</code> you set in lesson 0.1 and look at who receives the alerts. This part creates: one resource group, one <em>user-assigned managed identity</em> (an identity tied to a resource, with its own lifecycle), one Key Vault in RBAC mode, and one empty Entra group. No servers, no database. Key Vault prices and the free-account allowance change over time: check the <a href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">free services</a> page first, and do not trust any number you remember.</p>
<p>Save it as <code>lab-2.sh</code> (<code>chmod +x lab-2.sh</code>; on Windows run it in Git Bash or WSL). You need: <code>az login</code> done, and an account allowed to assign roles on your personal subscription (Owner of the subscription covers that) <em>and</em> allowed to create groups in Entra. These are two different permission systems: Owner is an Azure RBAC role on the subscription and gives no right to create Entra groups, while step 3 of the script runs <code>az ad group create</code>. By default an ordinary user may create security groups, but a tenant can lock that (many school tenants and Azure for Students ones do). If <code>az ad group create</code> reports missing permission, <em>stop and ask your lead</em> — do not ask for Global Administrator for convenience.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 2, part B — real identities on YOUR account. Usage: ./lab-2.sh &lt;short-suffix, 3-8 lowercase letters or digits&gt;
# Needs: az login done, the budget from lesson 1.4 set, Owner (or Contributor + User Access Administrator) on your subscription
# to assign roles, PLUS the right to create groups in Entra (step 3, az ad group create). If that command is refused, stop and ask your lead.
set -euo pipefail
suffix="&#36;{1:?usage: ./lab-2.sh &lt;short suffix, for example cuong01&gt;}"
rg="rg-labflow-f2-$suffix"
kv="kv-lf-f2-$suffix"
mi="id-labflow-f2-$suffix"
grp="labflow-f2-readers-$suffix"
loc=southeastasia

az group create --name "$rg" --location "$loc" --tags owner=cuong environment=lab costCenter=learning
rg_id=$(az group show --name "$rg" --query id -o tsv)

# 1) a user-assigned managed identity (the "badge" of the app) and a vault that uses RBAC
az identity create --name "$mi" --resource-group "$rg" --location "$loc"
mi_pid=$(az identity show --name "$mi" --resource-group "$rg" --query principalId -o tsv)
az keyvault create --name "$kv" --resource-group "$rg" --location "$loc" --enable-rbac-authorization true
kv_id=$(az keyvault show --name "$kv" --resource-group "$rg" --query id -o tsv)

# 2) the identity may READ secret values, in THIS vault only
az role assignment create --assignee-object-id "$mi_pid" --assignee-principal-type ServicePrincipal &#92;
  --role "Key Vault Secrets User" --scope "$kv_id"

# 3) a group (not a person) gets Reader on the resource group
gid=$(az ad group create --display-name "$grp" --mail-nickname "$grp" --query id -o tsv)
az role assignment create --assignee-object-id "$gid" --assignee-principal-type Group &#92;
  --role Reader --scope "$rg_id"

# 4) export what Azure really holds, shaped like assignments.sample.json
az role assignment list --all &#92;
  --query "[?contains(scope, '$rg')].{who:principalId, type:principalType, role:roleDefinitionName, scope:scope}" &#92;
  -o json &gt; assignments.raw.json
echo "wrote assignments.raw.json ($(wc -c &lt; assignments.raw.json) bytes) - do NOT commit it"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> run <code>./lab-2.sh cuong01</code> (use your own suffix: 3–8 lowercase letters or digits, because a Key Vault name is globally unique and at most 24 characters). The commands that create the resource group, the identity and the vault, and the two role-assignment commands, each print a JSON block describing what was just created; in the two role-assignment blocks, <code>roleDefinitionName</code> and <code>scope</code> are exactly what you passed. If a role-assignment command says it cannot find the principal, the usual cause is propagation delay in Microsoft Graph; the <code>--assignee-principal-type</code> parameter exists precisely to avoid that error (the command's help says so), so wait a few dozen seconds and run it again. In the end there is a file <code>assignments.raw.json</code> (do not commit it). Open the portal → the resource group → Access control (IAM) → Role assignments to compare by eye. <strong>Done when:</strong> the JSON file shows one <code>Key Vault Secrets User</code> row whose <code>type</code> is <code>ServicePrincipal</code> and whose <code>scope</code> ends with your vault's name, and one <code>Reader</code> row whose <code>type</code> is <code>Group</code>.</p></div>
<p>The syntax of the commands used here (real run, <code>az</code> 2.93.0, not logged in — only the help text is printed):</p>
<div class="out">azure-cli 2.93.0
$ az identity create --help
    --name --resource-name -n [Required] : The name of the identity resource.
$ az keyvault create --help
    --enable-rbac-authorization       : Property that controls how data actions are authorized. When
                                        true, the key vault will use Role Based Access Control
                                        (RBAC) for authorization of data actions, and the access
                                        policies specified in vault properties will be ignored. When
$ az role assignment create --help
    --assignee-principal-type     : Use with --assignee-object-id to avoid errors caused by
                                    propagation latency in Microsoft Graph.  Allowed values:
                                    ForeignGroup, Group, ServicePrincipal, User.
$ az role assignment list --help
    --all                       : Show all assignments under the current subscription.
$ az role assignment list --help
    --include-inherited         : Include assignments applied on parent scopes.
$ az ad group delete --help
    --group -g  [Required] : Group's object id or display name(prefix also works if there is a
                             unique match).
$ az group delete --help
    --no-wait                                : Do not wait for the long-running operation to finish.</div>
<p>The file <code>audit-real-access.mjs</code> reads exactly the JSON shape that the <code>--query</code> in <code>lab-2.sh</code> produces, then calls your own <code>planProblems</code>. It needs four fields: <code>who</code>, <code>type</code>, <code>role</code> and <code>scope</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node audit-real-access.mjs &lt;assignments.json from az&gt; [access file]
const [input, file = './access.mjs'] = process.argv.slice(2);
if (!input) throw new Error('usage: node audit-real-access.mjs &lt;assignments.json&gt; [access file]');
const { planProblems } = await import(pathToFileURL(resolve(file)));
const base = JSON.parse(readFileSync(new URL('./identity-plan.json', import.meta.url), 'utf8'));
const rows = JSON.parse(readFileSync(input, 'utf8'));

const known = rows.filter((r) =&gt; base.roles[r.role]);
const unknown = rows.filter((r) =&gt; !base.roles[r.role]);
const plan = {
  adminGroup: '', scopes: {}, roles: base.roles, groups: {}, accounts: [], workloads: [],
  assignments: known.map((r, i) =&gt; ({ id: 'r' + (i + 1), who: r.who, type: r.type, role: r.role, scope: r.scope })),
};
console.log('MÔ PHỎNG (không phải Azure thật) — đọc tệp JSON bạn đưa vào, áp các luật USER_DIRECT, ADMIN_TOO_BROAD, WORKLOAD_TOO_BROAD của access.mjs');
console.log('gán quyền đọc được: ' + rows.length + ', có định nghĩa role trong identity-plan.json: ' + known.length);
for (const r of unknown) console.log('BỎ QUA role lạ "' + r.role + '" (chưa có định nghĩa trong identity-plan.json): ' + r.who);
const found = planProblems(plan);
for (const p of found) console.log('[' + p.code + '] ' + p.subject + ': ' + p.text);
console.log(found.length + ' phát hiện');
process.exitCode = found.length ? 1 : 0;</code></pre>
<p>Try it first on a made-up file (<code>assignments.sample.json</code>; repeated-digit GUIDs, clearly fake). The file deliberately contains a person assigned directly, a machine identity holding Owner, and a role that <code>identity-plan.json</code> does not know yet:</p>
<pre><code class="language-json">[
  { "who": "11111111-1111-1111-1111-111111111111", "type": "Group", "role": "Reader", "scope": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f2-demo" },
  { "who": "22222222-2222-2222-2222-222222222222", "type": "ServicePrincipal", "role": "Key Vault Secrets User", "scope": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f2-demo/providers/Microsoft.KeyVault/vaults/kv-lf-f2-demo" },
  { "who": "33333333-3333-3333-3333-333333333333", "type": "User", "role": "Contributor", "scope": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f2-demo" },
  { "who": "44444444-4444-4444-4444-444444444444", "type": "ServicePrincipal", "role": "Owner", "scope": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f2-demo" },
  { "who": "55555555-5555-5555-5555-555555555555", "type": "ServicePrincipal", "role": "AcrPush", "scope": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f2-demo" }
]</code></pre>
<pre><code class="language-bash">node audit-real-access.mjs assignments.sample.json ./access.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc tệp JSON bạn đưa vào, áp các luật USER_DIRECT, ADMIN_TOO_BROAD, WORKLOAD_TOO_BROAD của access.mjs
gán quyền đọc được: 5, có định nghĩa role trong identity-plan.json: 4
BỎ QUA role lạ "AcrPush" (chưa có định nghĩa trong identity-plan.json): 55555555-5555-5555-5555-555555555555
[USER_DIRECT] r3: 33333333-3333-3333-3333-333333333333 has Contributor directly: use a group
[WORKLOAD_TOO_BROAD] r4: 44444444-4444-4444-4444-444444444444 holds Owner at /subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f2-demo
2 phát hiện
exit 1</div>
<p>Then run it on the real file: <code>node audit-real-access.mjs assignments.raw.json ./access.mjs</code>. The identity tied to the app (type <code>ServicePrincipal</code>) with <code>Key Vault Secrets User</code> on the vault is <em>not</em> flagged: that is the correct pattern. If anything is flagged, read that line before changing code — the plan may be right and the real world different (for example you assigned something extra in the portal).</p>

<h3>🛠 Project milestone 2 — hand in the identity plan of your topic</h3>
<p>What you hand in is the LabFlow repo (or the topic you registered) with <code>moc2.yml</code> next to the cards <code>moc0.yml</code> and <code>moc1.yml</code>. The card answers: what protects sign-in (MFA); which groups exist; who (a group or a workload) holds which role at which scope and why; which identity each workload uses (managed identity or federated, no long-lived secret); which command cleans up. The checker uses your own <code>planProblems</code> and <code>roleAllows</code> from Part A — so Milestone 2 passes only when Part A is right. The card records only the <em>number</em> of members, never names or emails.</p>
<table>
<thead><tr><th>Topic</th><th>Machine identities to think about (besides the shared rows)</th></tr></thead>
<tbody>
<tr><td>LabFlow (sample)</td><td>the service that receives sensor data only <em>writes</em> to storage; the app reads secrets from Key Vault</td></tr>
<tr><td>Library</td><td>the task that emails overdue reminders only reads the overdue list; the book-cover image store is read-only for the web app</td></tr>
<tr><td>Small shop</td><td>the endpoint that receives payment notifications: the payment gateway key lives only in Key Vault, and only that app reads it</td></tr>
<tr><td>Submission and grading</td><td>the auto-grader has its own identity, writes only to the results store and reads only the submissions of the current grading round</td></tr>
<tr><td>Your team's SWP391 project / a topic of your own</td><td>list them yourself; ask your team before writing anything into the repo</td></tr>
</tbody>
</table>
<p>A role that is not in <code>identity-plan.json</code> (for example a Storage blob-reading role) makes the checker say "not in identity-plan.json": add its definition to <code>roles</code> yourself, taking <code>actions</code> and <code>dataActions</code> from the Azure role page or from <code>az role definition list --name "&lt;role name&gt;"</code> (a command for you to run, not run on the authoring machine). This is the unfinished card; fill in the blanks:</p>
<pre><code class="language-yaml">topic: LabFlow
mfa: none
testAccounts: none
adminGroup: ""
groups: []
assignments: []
workloads: []
cleanup: ""</code></pre>
<p>A filled-in version so you can see the shape. Save it as <code>moc2.example.yml</code>. The names in it are made up — do not copy it into your own card unchanged:</p>
<pre><code class="language-yaml">topic: LabFlow
mfa: security-defaults
testAccounts: none
adminGroup: grp-labflow-admins
groups:
  - { name: grp-labflow-admins, purpose: keeps Owner on the subscription, members: 1 }
  - { name: grp-labflow-dev, purpose: the developers who deploy to dev, members: 3 }
  - { name: grp-labflow-viewers, purpose: teacher and guests who only look, members: 2 }
assignments:
  - { who: grp-labflow-admins, type: Group, role: Owner, level: sub, scope: sub-labflow, why: only this group may grant roles }
  - { who: grp-labflow-dev, type: Group, role: Contributor, level: rg, scope: rg-labflow-dev-sea, why: devs deploy to the dev group and nowhere else }
  - { who: grp-labflow-viewers, type: Group, role: Reader, level: rg, scope: rg-labflow-dev-sea, why: viewers look but never change }
  - { who: app-labflow-dev, type: ServicePrincipal, role: Key Vault Secrets User, level: resource, scope: kv-labflow-dev, why: the app reads its own secrets, only in its own vault }
  - { who: pipeline-labflow, type: ServicePrincipal, role: LabFlow Deployer (custom), level: resource, scope: app-labflow-dev, why: the pipeline deploys to one app and cannot delete it }
workloads:
  - { name: app-labflow-dev, runsIn: azure, credential: managed-identity, touches: key-vault }
  - { name: pipeline-labflow, runsIn: azure-devops, credential: federated, touches: app-service }
cleanup: az group delete --name rg-labflow-dev-sea ; az ad group delete --group grp-labflow-dev</code></pre>
<p>The checker <code>check-moc2.mjs</code> (a convention of this course, not an Azure tool). It reads the card with <code>js-yaml</code>, checks the structure, then builds a "synthetic plan" from the card and hands it to your <code>planProblems</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

// usage: node check-moc2.mjs [card] [access file]
const [cardFile = 'moc2.yml', file = './access.mjs'] = process.argv.slice(2);
const { planProblems, roleAllows } = await import(pathToFileURL(resolve(file)));
const base = JSON.parse(readFileSync(new URL('./identity-plan.json', import.meta.url), 'utf8'));
const text = readFileSync(cardFile, 'utf8');
const card = yaml.load(text);
const errors = [];
const need = (ok, message) =&gt; { if (!ok) errors.push(message); };

// 1. how people sign in
need(['security-defaults', 'conditional-access'].includes(card.mfa), 'mfa: ghi security-defaults hoặc conditional-access (hiện: ' + card.mfa + ')');
need(card.testAccounts === 'none' || (Array.isArray(card.testAccounts) &amp;&amp; card.testAccounts.every((t) =&gt; t.expires)), 'testAccounts: ghi none, hoặc mỗi tài khoản thử nghiệm có ngày hết hạn expires');

// 2. groups
const groups = card.groups ?? [];
need(groups.length &gt;= 3, 'groups: cần ít nhất 3 nhóm (có ' + groups.length + ')');
for (const g of groups) {
  need(String(g.purpose ?? '').trim().length &gt;= 15, 'nhóm ' + g.name + ': purpose quá ngắn');
  need(Number.isInteger(g.members) &amp;&amp; g.members &gt;= 1, 'nhóm ' + g.name + ': members là số nguyên &gt;= 1 (chỉ đếm, không ghi tên người)');
}
const admin = groups.find((g) =&gt; g.name === card.adminGroup);
need(Boolean(admin), 'adminGroup: phải là tên một nhóm đã khai trong groups');
need(!admin || admin.members &lt;= 3, 'adminGroup: tối đa 3 thành viên (khuyến nghị trang best-practices của Azure RBAC)');

// 3. assignments and workloads
const workloads = card.workloads ?? [];
const names = new Set([...groups.map((g) =&gt; g.name), ...workloads.map((w) =&gt; w.name)]);
const assignments = card.assignments ?? [];
need(assignments.length &gt;= 4, 'assignments: cần ít nhất 4 gán quyền (có ' + assignments.length + ')');
for (const a of assignments) {
  need(base.roles[a.role], 'gán quyền của ' + a.who + ': role "' + a.role + '" chưa có trong identity-plan.json');
  need(['sub', 'rg', 'resource'].includes(a.level), 'gán quyền của ' + a.who + ': level phải là sub, rg hoặc resource');
  need(names.has(a.who), 'gán quyền: ' + a.who + ' chưa khai là nhóm hoặc workload');
  need(String(a.why ?? '').trim().length &gt;= 20, 'gán quyền của ' + a.who + ': why quá ngắn');
}
for (const w of workloads) {
  need(['managed-identity', 'federated'].includes(w.credential), 'workload ' + w.name + ': credential phải là managed-identity hoặc federated, không bí mật dài hạn');
  if (w.touches === 'key-vault') {
    const ok = assignments.some((a) =&gt; a.who === w.name &amp;&amp; a.level === 'resource' &amp;&amp; base.roles[a.role]
      &amp;&amp; roleAllows(base.roles[a.role], 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data'));
    need(ok, 'workload ' + w.name + ': chạm Key Vault nhưng chưa có role đọc bí mật (data plane) ở phạm vi tài nguyên');
  }
}

// 4. reuse the Part A rules on the card
const S = '/subscriptions/00000000-0000-0000-0000-000000000000';
const scopeOf = (a) =&gt; (a.level === 'sub' ? S : a.level === 'rg' ? S + '/resourceGroups/' + a.scope : S + '/resourceGroups/rg-x/providers/Microsoft.Fake/things/' + a.scope);
const plan = {
  adminGroup: card.adminGroup, scopes: {}, roles: base.roles, groups: {}, accounts: [], workloads,
  assignments: assignments.filter((a) =&gt; base.roles[a.role]).map((a, i) =&gt; ({ id: 'c' + (i + 1), who: a.who, type: a.type, role: a.role, scope: scopeOf(a) })),
};
for (const p of planProblems(plan)) errors.push('luật Phần A [' + p.code + '] ' + p.subject + ': ' + p.text);

// 5. cleanup and privacy
need(/az group delete/.test(card.cleanup ?? '') &amp;&amp; /az ad group delete/.test(card.cleanup ?? ''), 'cleanup: ghi cả az group delete và az ad group delete (nhóm Entra không nằm trong resource group)');
need(!/[&#92;w.+-]+@[&#92;w-]+&#92;.&#92;w+/.test(text), 'tệp chứa địa chỉ email: bỏ ra khỏi repo');
need(!/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.test(text), 'tệp chứa GUID: bỏ ra khỏi repo');

console.log('kiểm ' + cardFile);
for (const e of errors) console.log('  - ' + e);
console.log(errors.length ? 'CHƯA ĐẠT: ' + errors.length + ' lỗi' : 'ĐẠT');
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>An empty card must be red (real run):</p>
<pre><code class="language-bash">node check-moc2.mjs moc2.yml ./access.mjs</code></pre>
<div class="out">kiểm moc2.yml
  - mfa: ghi security-defaults hoặc conditional-access (hiện: none)
  - groups: cần ít nhất 3 nhóm (có 0)
  - adminGroup: phải là tên một nhóm đã khai trong groups
  - assignments: cần ít nhất 4 gán quyền (có 0)
  - cleanup: ghi cả az group delete và az ad group delete (nhóm Entra không nằm trong resource group)
CHƯA ĐẠT: 5 lỗi
exit 1</div>
<p>The example card passes once Part A is right (run with the solution file), and still fails if you hand in a pretty card on top of the unfixed functions (run with the starter): that is why Milestone 2 cannot be "cheated" by filling in YAML alone:</p>
<div class="out">kiểm moc2.example.yml
ĐẠT
exit 0</div>
<div class="out">kiểm moc2.example.yml
  - workload app-labflow-dev: chạm Key Vault nhưng chưa có role đọc bí mật (data plane) ở phạm vi tài nguyên
CHƯA ĐẠT: 1 lỗi
exit 1</div>
<p>Finally, a card with three real, common mistakes: someone assigns a role straight to a person "to make it by Friday evening", the pipeline is raised to Owner "to stop the permission errors", and an app running in Azure goes back to a secret. I made these three edits by hand on a copy of the example card; the checker catches all three (real run; the long path in the fourth line is a synthetic path the checker builds itself):</p>
<div class="out">kiểm moc2.bad.yml
  - gán quyền: binh chưa khai là nhóm hoặc workload
  - workload app-labflow-dev: credential phải là managed-identity hoặc federated, không bí mật dài hạn
  - luật Phần A [USER_DIRECT] c6: binh has Contributor directly: use a group
  - luật Phần A [WORKLOAD_TOO_BROAD] c5: pipeline-labflow holds Owner at /subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-x/providers/Microsoft.Fake/things/app-labflow-dev
  - luật Phần A [SECRET_IN_AZURE] app-labflow-dev: app-labflow-dev runs in Azure but keeps a secret: use a managed identity
CHƯA ĐẠT: 5 lỗi</div>

<h3>Part C — let the pipeline grade again</h3>
<p>Green on your machine is not enough: someone else must be able to repeat it. The <code>azure-pipelines.yml</code> below <em>replaces</em> the file from lab 1.6 and adds two final steps (eight steps, in this order):</p>
<pre><code class="language-yaml">trigger:
  branches:
    include: [main]

pool:
  vmImage: ubuntu-24.04

steps:
  - task: UseNode@1
    inputs:
      version: '22.x'
  - script: npm ci
    displayName: Install js-yaml from the lock file
  - script: node check.mjs ./audit.mjs
    displayName: Lab 0 rules
  - script: node check-moc0.mjs moc0.yml
    displayName: Milestone 0 card
  - script: node check-foundation.mjs ./foundation.mjs
    displayName: Lab 1 rules
  - script: node check-moc1.mjs moc1.yml
    displayName: Milestone 1 card
  - script: node check-access.mjs ./access.mjs
    displayName: Lab 2 rules
  - script: node check-moc2.mjs moc2.yml
    displayName: Milestone 2 card</code></pre>
<p>Read it back with js-yaml to be sure the indentation is right (real run):</p>
<div class="out">top-level keys: trigger, pool, steps
branches: main | image: ubuntu-24.04
step 1: UseNode@1
step 2: npm ci  (Install js-yaml from the lock file)
step 3: node check.mjs ./audit.mjs  (Lab 0 rules)
step 4: node check-moc0.mjs moc0.yml  (Milestone 0 card)
step 5: node check-foundation.mjs ./foundation.mjs  (Lab 1 rules)
step 6: node check-moc1.mjs moc1.yml  (Milestone 1 card)
step 7: node check-access.mjs ./access.mjs  (Lab 2 rules)
step 8: node check-moc2.mjs moc2.yml  (Milestone 2 card)</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">push main</span><span class="lz-t">Trigger</span><span class="lz-d">A push to <code>main</code> starts the pipeline.</span></div>
  <div class="lz-step"><span class="lz-k">agent</span><span class="lz-t">Node 22 + npm ci</span><span class="lz-d">A clean machine with only what is in the repo.</span></div>
  <div class="lz-step"><span class="lz-k">gates 1–4</span><span class="lz-t">Lab 0 and Lab 1</span><span class="lz-d">The four older checkers run again, as last week.</span></div>
  <div class="lz-step"><span class="lz-k">gates 5–6</span><span class="lz-t">Lab 2</span><span class="lz-d">The permission checker and the Milestone 2 card. A non-zero exit code turns the whole run red.</span></div>
</div>
<pre><code class="language-bash"># from the azure-lab folder, after both new checkers pass on your machine
cp access.mjs identity-plan.json check-access.mjs check-moc2.mjs moc2.yml azure-pipelines.yml LabFlow/
printf 'assignments.raw.json&#92;n' &gt;&gt; LabFlow/.gitignore
git -C LabFlow add .
git -C LabFlow status          # read the list before committing: no assignments.raw.json
git -C LabFlow commit -m "feat: milestone 2 identity checks"
git -C LabFlow push</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization) — on your machine you should see:</strong> <code>git status</code> does not list <code>assignments.raw.json</code>; the push starts a pipeline run with eight steps in exactly the order above. If you get a message about missing parallel jobs (running in parallel has not been granted to the organization), that is the agent-allocation issue from lesson 0.1: still run both checkers on your machine and write the reason in the card, as in the earlier labs. <strong>Done when:</strong> the run is green, or both checkers exit with 0 on your machine and the card in the repo states the real reason.</p></div>

<h3>Clean-up and closing Milestone 2</h3>
<p>Save <code>lab-2-down.sh</code> (<code>chmod +x</code>). It deletes both the resource group and the Entra group:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 2 cleanup. Usage: ./lab-2-down.sh &lt;the same suffix&gt;
set -euo pipefail
suffix="&#36;{1:?usage: ./lab-2-down.sh &lt;suffix&gt;}"
rg="rg-labflow-f2-$suffix"
grp="labflow-f2-readers-$suffix"

# one command removes the group, the identity, the vault and the role assignments scoped inside the group
az group delete --name "$rg" --yes --no-wait
# the Entra group lives in the TENANT, not in the resource group: delete it separately
az ad group delete --group "$grp"
# the local export is a leftover too (it lists real principal ids): remove it
rm -f assignments.raw.json
echo "The vault is only soft-deleted: it stays in the deleted list and its name stays reserved."
echo "See it (after the group delete finishes): az keyvault list-deleted -o table"
echo "Free the name now:  az keyvault purge --name kv-lf-f2-$suffix --location southeastasia   (fails if purge protection is on)"
echo "Or just use a NEW suffix next time."
echo "Check later: az group exists --name $rg   (false = gone)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> after <code>./lab-2-down.sh cuong01</code>, the command <code>az group exists --name rg-labflow-f2-cuong01</code> prints <code>false</code> (the group delete runs in the background, so you may need to wait and run it again), and <code>az ad group list --display-name labflow-f2-readers-cuong01 -o table</code> shows no rows. The soft-deleted vault is <em>expected</em> to still appear in <code>az keyvault list-deleted -o table</code> (once the group delete has finished); it disappears after a purge, or when its retention period ends. The script also removes your local <code>assignments.raw.json</code>. Look at Cost Management again: the running bill has nothing unusual. <strong>Done when:</strong> the first two check commands give those results, <code>ls assignments.raw.json</code> says the file does not exist, <code>az keyvault list-deleted -o table</code> shows either your vault (soft-deleted, which is fine) or nothing after you purged it, and <code>moc2.yml</code> in the repo has a <code>cleanup</code> line with exactly the commands you just ran.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — deleting the resource group does not delete the Entra group, and the Key Vault is not fully gone.</strong> Entra groups, users and app registrations are objects of the <em>tenant</em> (the building), not of a resource group (a project's box). Forget <code>az ad group delete</code> and the orphan group stays, and if it held permissions elsewhere those permissions remain. As for Key Vault: <em>soft-delete</em> is now always on and cannot be turned off, so a vault you just deleted is kept (recoverable) for its retention period and its name is still taken; re-running the lab with the same old suffix fails with a message that the name already exists or is in a deleted state. What to do: (1) look at what is held with <code>az keyvault list-deleted -o table</code> (the delete runs in the background, so the vault may appear a minute later); (2) if you really want the name back, remove it for good with <code>az keyvault purge --name kv-lf-f2-cuong01 --location southeastasia</code> — this works only when the vault has no <em>purge protection</em>, and it cannot be undone; this lab never turns purge protection on; (3) or simply use a new suffix every time. Read the <a href="https://learn.microsoft.com/en-us/azure/key-vault/" target="_blank" rel="noopener">Key Vault</a> documentation on soft-delete before purging anything that is not a throwaway.</p></div>

<h3>Grading table (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to check</th></tr></thead>
<tbody>
<tr><td>Requirements 1–2: <code>coversScope</code> and <code>roleAllows</code> right in both directions, "allowed" and "not allowed" (path segments, case, <code>notActions</code>, two planes)</td><td>1.5</td><td>the first twelve tests of <code>check-access.mjs</code> are green</td></tr>
<tr><td>Requirement 3: <code>grants</code> goes through groups and returns the right ids</td><td>1.5</td><td>the five "grants" tests are green</td></tr>
<tr><td>Requirement 4: <code>planProblems</code> catches all six codes, no false alarms</td><td>2</td><td>the "exactly 7 findings" test is green</td></tr>
<tr><td>Requirements 5–6: <code>unusedAssignments</code>, <code>whatIfRemove</code></td><td>1.5</td><td>the last four tests are green</td></tr>
<tr><td>Part B: real identity + vault + group, <code>audit-real-access.mjs</code> runs on the real file, <code>assignments.raw.json</code> not committed</td><td>1</td><td>a description in the card + <code>git status</code></td></tr>
<tr><td>Milestone 2: the <code>moc2.yml</code> of your topic passes <code>check-moc2.mjs</code>; every <code>why</code> line gives a real reason</td><td>2</td><td>the checker prints its pass line + a mentor reads three <code>why</code> lines</td></tr>
<tr><td>Full clean-up (resource group and Entra group) and the pipeline or a stated reason</td><td>0.5</td><td>the two check commands above</td></tr>
</tbody>
</table>

<h3>🚀 Extra challenge</h3>
<ul>
<li>Add a code <code>GUEST_CAN_WRITE</code> to <code>planProblems</code>: an account with <code>kind: "guest"</code> (a person from outside the organization) who, through any assignment, gets an action that does not end in <code>/read</code>. Edit <code>identity-plan.json</code> to add a guest holding Contributor, write a test for it, then run both directions again.</li>
<li>Teach the checker about management groups: add a <code>parents</code> field to the plan (a parent–child tree as in lesson 2.2) and write a new <code>coversScope</code> that follows the tree instead of the prefix. Keep the old tests green.</li>
<li>Write a custom role "LabFlow Dev" with <code>actions: ["*"]</code> and a <code>notActions</code> that also contains <code>Microsoft.Web/sites/delete</code>; put it in <code>roles</code>, add a <code>deny</code> need, and use <code>whatIfRemove</code> to prove that swapping the dev group's Contributor for this role fixes one need without breaking any other.</li>
</ul>

<h3>Compared with cuongthai.com — and when you do not need this yet</h3>
<p>On cuongthai.com, "who may do what" is answered with far fewer layers today: secrets sit in the <code>.env</code> file on the VPS, and deploying means running the script <code>deploy-nha.sh</code> from the home machine. One door, one person holding the key — almost a single "Owner", and for a single operator that is reasonable: nobody needs a separate badge. What happened on 10/10/2026 shows the limit of this approach: running tests on a personal machine with the real R2 key left test junk in the production bucket, and one automated run sent a real report email to the outside. The fix in cuongthai.com was a code-level "sandbox": when it is not production, storage and email switch to a safe mode on their own. That is a protection layer <em>inside the application</em>. RBAC does the same thing at the <em>foundation</em>: the dev environment's identity simply has no permission to touch production resources, even if the code is wrong.</p>
<p>When you do not need it: one person, one VPS, one <code>.env</code> file — Entra ID and RBAC are surplus; what deserves your time is a good SSH key, backups and keeping secrets out of the code repo. When it is worth it: two or more people with different jobs (developers, viewers, a pipeline), a customer demanding a trail of "who did what", or secrets that must rotate without messaging each other in chat. That is the world of outsourcing projects — which is why you learn to read and check permission plans while still an intern.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Permissions go to groups, not to individuals.</strong> When people join or leave a team only group membership changes; the assignment table needs no edit. That is why <code>USER_DIRECT</code> is the first rule.</li>
<li><strong>An intern usually gets Reader or Contributor on <em>one resource group</em> of the customer's tenant</strong>, not Owner on the subscription. In week one, the useful move is to check your own permissions (<code>az role assignment list --assignee &lt;your account&gt; --all -o table</code>, a command for you to run) and ask your lead through a work item when something is missing, instead of asking for broad access.</li>
<li><strong>Machines use identities, not secrets.</strong> Apps on Azure use managed identity; pipelines use a service connection with workload identity federation (lesson 9). <code>SECRET_IN_AZURE</code> is the kind of rule a DevSecOps team turns into a gate.</li>
<li><strong>Data roles are separate from management roles.</strong> The person who deploys the app should not be able to read production secret values; the reader of secrets is the app's identity.</li>
<li><strong>High permissions are conditional and time-limited.</strong> For powerful permissions like Owner, large organizations use Privileged Identity Management (PIM) to grant them temporarily when needed. This lab does not simulate PIM; see the Azure RBAC best-practices page.</li>
<li><strong>Outsourcing customers often ask for evidence of traceability.</strong> A permission-plan file kept in the repo, passing through a pull request and checked by a pipeline, is exactly that kind of evidence.</li>
</ul>

<h3>The interviewer will ask</h3>
<ol>
<li><strong>(Intern) "Someone has Contributor on a resource group. Can they grant you permissions? Can they read a secret's value in an RBAC-mode Key Vault?"</strong><br>Model answer: They cannot grant: the Contributor role has <code>notActions</code> that exclude the operations that write role assignments. They cannot read the value: reading content is a <em>data</em> action and needs a data role such as Key Vault Secrets User; Contributor has control-plane permissions only. Follow-up: "Why can't Owner read it directly either?" — because Owner also lacks <code>dataActions</code>; but Owner can <em>assign</em> itself the data role, so in practice "cannot read directly" is no barrier unless Owner is controlled. Common mistakes: saying "Owner can do everything" and forgetting the two planes; or saying "notActions is a prohibition", when it only means "not granted through this role" — if another role grants it, the permission still exists.</li>
<li><strong>(Fresher) "A pipeline must deploy to Azure. How do you avoid storing a secret in the pipeline?"</strong><br>Model answer: use a service connection of the workload identity federation kind: the pipeline asks Azure DevOps for a short-lived token, Entra ID has been told in advance to trust that issuer and that identity, so it swaps it for an Azure access token; there is no long-lived key to leak or expire. Follow-up: "What if someone edits the pipeline file?" — whoever can run a pipeline that uses that service connection gets that access, so give the connection permissions on only the <em>resource group</em> it needs, protect the branch, and require approval before deploying to production. Common mistake: thinking "federation = the pipeline needs no permissions" (it still needs a role assignment for that identity).</li>
<li><strong>(1–2 years) "You inherit a tenant the previous person left behind. What do you check first in week one, and what do you remove first?"</strong><br>Model answer: list the assignments at the subscription; look for direct-to-person assignments, extra Owners, service principals with wide permissions or old secrets, test accounts without MFA, permissions nobody uses (the same kind of checks as <code>planProblems</code> and <code>unusedAssignments</code>). Remove one at a time, preview first (what-if) and know how to recreate the assignment. Follow-up: "How do you know a permission is unused?" — look at the activity log and sign-in log over a long enough period and ask the service owner; a lab like this only has "declared needs", real life must be confirmed with logs. Common mistake: removing in bulk on a Friday afternoon with no rollback plan.</li>
<li><strong>(3+ years) "Design permissions for 20 teams with three environments each, so that nobody can raise their own permission."</strong><br>Model answer: Entra groups per team and environment; roles assigned at each team's resource group, with production only for the pipeline and the on-call group; custom roles that exclude the right to write role assignments; only a small admin group holds Owner/User Access Administrator, using PIM; Azure Policy and management groups set shared guardrails; periodic inventory with a program like this lesson's checker. Follow-up: "Why not give every developer Contributor on the subscription?" — the blast radius (how far a leaked or misused identity can do harm) is too large: one leaked credential exposes the whole subscription. Common mistake: one big role for convenience, then relying on "the teams will behave".</li>
</ol>

<h3>✅ Reference solution (read only after you have tried)</h3>
<p><code>access.solution.mjs</code> — the same export names as <code>access.mjs</code>, so <code>check-access.mjs ./access.solution.mjs</code> works. This is only <em>one</em> way; yours may differ and still be right if it passes every test:</p>
<pre><code class="language-javascript">// access.solution.mjs — reference answer. Same exports as access.mjs.
export const path = (plan, key) =&gt; plan.scopes[key] ?? key;

export function levelOf(scope) {
  const s = scope.toLowerCase().replace(/&#92;/+$/, '');
  if (/^&#92;/subscriptions&#92;/[^/]+$/.test(s)) return 'sub';
  if (/^&#92;/subscriptions&#92;/[^/]+&#92;/resourcegroups&#92;/[^/]+$/.test(s)) return 'rg';
  if (s.startsWith('/subscriptions/')) return 'resource';
  return 'other';
}

export function matches(pattern, action) {
  const re = pattern.replace(/[.+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;').replace(/&#92;*/g, '.*');
  return new RegExp('^' + re + '$', 'i').test(action);
}

// compare whole path segments, not characters
export function coversScope(assignScope, target) {
  const a = assignScope.toLowerCase().replace(/&#92;/+$/, '');
  const t = target.toLowerCase().replace(/&#92;/+$/, '');
  return t === a || t.startsWith(a + '/');
}

// actions minus notActions on the control plane; dataActions minus notDataActions on the data plane
export function roleAllows(role, action, plane) {
  const allow = (plane === 'data' ? role.dataActions : role.actions) ?? [];
  const not = (plane === 'data' ? role.notDataActions : role.notActions) ?? [];
  return allow.some((p) =&gt; matches(p, action)) &amp;&amp; !not.some((p) =&gt; matches(p, action));
}

// the principal plus every group it belongs to (no nested groups in this lab)
export function identitiesOf(plan, principal) {
  const groups = Object.entries(plan.groups ?? {}).filter(([, m]) =&gt; m.includes(principal)).map(([g]) =&gt; g);
  return [principal, ...groups];
}

export function grants(plan, principal, action, plane, target) {
  const who = identitiesOf(plan, principal);
  return plan.assignments
    .filter((a) =&gt; who.includes(a.who)
      &amp;&amp; coversScope(path(plan, a.scope), path(plan, target))
      &amp;&amp; roleAllows(plan.roles[a.role], action, plane))
    .map((a) =&gt; a.id);
}

export function planProblems(plan) {
  const out = [];
  const add = (code, subject, text) =&gt; out.push({ code, subject, text });
  const canAssign = (name) =&gt; roleAllows(plan.roles[name], 'Microsoft.Authorization/roleAssignments/write', 'control');
  const broad = (a) =&gt; ['sub', 'other'].includes(levelOf(path(plan, a.scope)));
  for (const a of plan.assignments) {
    if (a.type === 'User') add('USER_DIRECT', a.id, a.who + ' has ' + a.role + ' directly: use a group');
  }
  for (const a of plan.assignments) {
    if (canAssign(a.role) &amp;&amp; broad(a) &amp;&amp; a.who !== plan.adminGroup) add('ADMIN_TOO_BROAD', a.id, a.who + ' can grant roles at ' + a.scope + ' (' + a.role + ')');
  }
  for (const a of plan.assignments) {
    if (a.type !== 'ServicePrincipal') continue;
    if (canAssign(a.role) || (broad(a) &amp;&amp; plan.roles[a.role].actions.includes('*'))) add('WORKLOAD_TOO_BROAD', a.id, a.who + ' holds ' + a.role + ' at ' + a.scope);
  }
  for (const acc of plan.accounts ?? []) {
    const mine = plan.assignments.filter((a) =&gt; identitiesOf(plan, acc.name).includes(a.who));
    if (acc.kind === 'test' &amp;&amp; mine.length) add('TEST_ACCOUNT_HAS_ROLE', acc.name, 'test account holds ' + mine.map((a) =&gt; a.id).join(','));
    if (!acc.mfa) add('NO_MFA', acc.name, acc.name + ' has no MFA');
  }
  for (const w of plan.workloads ?? []) {
    if (w.runsIn === 'azure' &amp;&amp; w.credential === 'secret') add('SECRET_IN_AZURE', w.name, w.name + ' runs in Azure but keeps a secret: use a managed identity');
  }
  return out;
}

export function needsReport(plan) {
  return plan.needs.map((n) =&gt; {
    const by = grants(plan, n.who, n.action, n.plane, n.scope);
    return { id: n.id, who: n.who, expect: n.expect, by, ok: (by.length &gt; 0) === (n.expect === 'allow') };
  });
}

export function unusedAssignments(plan) {
  const used = new Set();
  for (const n of plan.needs.filter((x) =&gt; x.expect === 'allow')) for (const id of grants(plan, n.who, n.action, n.plane, n.scope)) used.add(id);
  return plan.assignments.filter((a) =&gt; !used.has(a.id)).map((a) =&gt; a.id);
}

export function whatIfRemove(plan, id) {
  const before = needsReport(plan);
  const after = needsReport({ ...plan, assignments: plan.assignments.filter((a) =&gt; a.id !== id) });
  const pick = (f) =&gt; before.filter((b, i) =&gt; f(b, after[i])).map((b) =&gt; b.id);
  return { brokenNeeds: pick((b, a) =&gt; b.ok &amp;&amp; !a.ok), fixedViolations: pick((b, a) =&gt; !b.ok &amp;&amp; a.ok) };
}</code></pre>
<p>Three spots deserve a close look. <code>coversScope</code> compares <code>t === a || t.startsWith(a + '/')</code>: that very <code>/</code> kills the "-old" bug. <code>roleAllows</code> subtracts <code>notActions</code> on each plane separately: the starter's shortcut commits both errors from questions 2 and 3 of the trap section. <code>whatIfRemove</code> never changes the real data: it builds a new plan with <code>{ ...plan, assignments: ... }</code> and compares the two reports — the spirit of "preview before deleting".</p>
<p>Run the checker on the solution (real run):</p>
<pre><code class="language-bash">node check-access.mjs ./access.solution.mjs</code></pre>
<div class="out">PASS scope: subscription covers its resource group
PASS scope: resource group covers a resource inside it
PASS scope: rg-labflow-dev-sea does NOT cover rg-labflow-dev-sea-old
PASS scope: a child does not cover its parent
PASS scope: IDs compare without regard to case
PASS role: Reader allows a read
PASS role: Reader does not allow a write
PASS role: Contributor allows a write
PASS role: Contributor cannot write role assignments (notActions)
PASS role: Owner can write role assignments
PASS role: Owner cannot read a secret value (data plane)
PASS role: Key Vault Secrets User reads a secret value (data plane)
PASS grants: a group member writes the dev app through the group
PASS grants: the same member cannot write the prod app
PASS grants: a rule on rg-labflow-dev-sea does not reach the app in the -old group
PASS grants: the app identity reads its secret through a5 only
PASS grants: an Owner has no data-plane access to prod secrets
PASS problems: USER_DIRECT finds a4 and a10 only
PASS problems: ADMIN_TOO_BROAD finds a4 (not the admin group a1)
PASS problems: WORKLOAD_TOO_BROAD finds a6 only
PASS problems: the test account holds a role through a group
PASS problems: NO_MFA finds test-legacy
PASS problems: SECRET_IN_AZURE finds report-job
PASS problems: exactly 7 findings, no false alarms
PASS unused: a4, a8 and a10 serve no need
PASS what-if: removing a5 breaks need n3
PASS what-if: removing a6 breaks nothing and fixes n7
PASS what-if: removing a2 breaks n1 and fixes n10
28/28 passed
exit 0</div>
<p>And the report on the plan with defects (simulation — the first line says so). Read three groups: "7 findings", two <em>violated</em> needs (<code>n7</code>: the pipeline can delete the production app; <code>n10</code>: the test account can write to dev), and the list of assignments nobody needs:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang role-based-access-control/overview và role-definitions: quyền cộng dồn, kế thừa theo đường dẫn, actions trừ notActions
Bỏ qua: deny assignment, điều kiện (ABAC), nhóm lồng nhau, PIM, độ trễ lan truyền, management group

== Phát hiện trong kế hoạch
[USER_DIRECT] a4: binh has Owner directly: use a group
[USER_DIRECT] a10: chi has Reader directly: use a group
[ADMIN_TOO_BROAD] a4: binh can grant roles at sub (Owner)
[WORKLOAD_TOO_BROAD] a6: pipeline-labflow holds Contributor at sub
[TEST_ACCOUNT_HAS_ROLE] test-legacy: test account holds a2
[NO_MFA] test-legacy: test-legacy has no MFA
[SECRET_IN_AZURE] report-job: report-job runs in Azure but keeps a secret: use a managed identity
7 phát hiện

== Nhu cầu: kế hoạch cho phép đúng cái cần, chặn đúng cái cấm?
OK        n1  an               đáng lẽ allow   được cấp bởi a2
OK        n2  chi              đáng lẽ allow   được cấp bởi a3
OK        n3  app-labflow-dev  đáng lẽ allow   được cấp bởi a5
OK        n4  pipeline-labflow đáng lẽ allow   được cấp bởi a6,a9
OK        n5  report-job       đáng lẽ allow   được cấp bởi a7
OK        n6  an               đáng lẽ deny    không ai cấp
VI PHẠM   n7  pipeline-labflow đáng lẽ deny    được cấp bởi a6
OK        n8  an               đáng lẽ deny    không ai cấp
OK        n9  cuong            đáng lẽ deny    không ai cấp
VI PHẠM   n10 test-legacy      đáng lẽ deny    được cấp bởi a2
OK        n11 app-labflow-dev  đáng lẽ deny    không ai cấp
OK        n12 cuong            đáng lẽ allow   được cấp bởi a1
2 nhu cầu vi phạm

== Gán quyền không phục vụ nhu cầu nào
a4, a8, a10

== Nếu gỡ thử một gán quyền
gỡ a2 -&gt; hỏng: [n1]  được sửa: [n10]
gỡ a5 -&gt; hỏng: [n3]  được sửa: []
gỡ a6 -&gt; hỏng: []  được sửa: [n7]</div>
<p>Last, the fixed plan: remove <code>a4</code>, <code>a6</code>, <code>a8</code>, <code>a10</code>, take <code>test-legacy</code> out of the dev group and delete that account altogether, switch <code>report-job</code> to <code>managed-identity</code>. Reading it again shows: no findings, no violated needs, no surplus permissions (the first lines are the same as before, so they are cut):</p>
<div class="out">…
== Phát hiện trong kế hoạch
0 phát hiện

== Nhu cầu: kế hoạch cho phép đúng cái cần, chặn đúng cái cấm?
OK        n1  an               đáng lẽ allow   được cấp bởi a2
OK        n2  chi              đáng lẽ allow   được cấp bởi a3
OK        n3  app-labflow-dev  đáng lẽ allow   được cấp bởi a5
OK        n4  pipeline-labflow đáng lẽ allow   được cấp bởi a9
OK        n5  report-job       đáng lẽ allow   được cấp bởi a7
OK        n6  an               đáng lẽ deny    không ai cấp
OK        n7  pipeline-labflow đáng lẽ deny    không ai cấp
OK        n8  an               đáng lẽ deny    không ai cấp
OK        n9  cuong            đáng lẽ deny    không ai cấp
OK        n10 test-legacy      đáng lẽ deny    không ai cấp
OK        n11 app-labflow-dev  đáng lẽ deny    không ai cấp
OK        n12 cuong            đáng lẽ allow   được cấp bởi a1
0 nhu cầu vi phạm

== Gán quyền không phục vụ nhu cầu nào
(không có)
…</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node check-access.mjs ./access.mjs</code> on the starter and write down how many tests are green (as above: 10/28).</li>
<li>Fix <code>coversScope</code> by path segment and run again. Which test turns green? Predict first, then compare.</li>
<li>Fix the other five functions until the checker reports 28/28. Run <code>node report-access.mjs ./access.mjs</code> and find the two violated needs.</li>
<li>Edit <code>identity-plan.json</code> like the "fixed" version in the Solution section: remove <code>a4</code>, <code>a6</code>, <code>a8</code>, <code>a10</code>; take <code>test-legacy</code> out of the dev group and out of <code>accounts</code>; switch <code>report-job</code> to <code>managed-identity</code>. Run the report again.</li>
<li>Add a need <code>n13</code> from your own topic (for example: <code>an</code> must not delete <code>kvProd</code>: <code>action</code> is <code>Microsoft.KeyVault/vaults/delete</code>, <code>plane</code> is <code>control</code>) with <code>expect: "deny"</code> and read the report.</li>
</ol><p><strong>Done when:</strong> <code>check-access.mjs</code> prints <code>28/28 passed</code>, and the report on the fixed plan prints <code>0 phát hiện</code> (0 findings), <code>0 nhu cầu vi phạm</code> (0 violated needs) and <code>(không có)</code> (none) under the section for assignments that serve no need.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Scope</span><span class="v">Where an assignment takes effect: subscription, resource group or a single resource; permissions flow down to every level below.</span></div>
<div class="kv"><span class="k">Role assignment</span><span class="v">A triple: who receives it, which role, at which scope.</span></div>
<div class="kv"><span class="k">Control plane / data plane</span><span class="v">Managing a resource versus reading the content inside; an RBAC-mode Key Vault needs a data role to read a secret's value.</span></div>
<div class="kv"><span class="k">notActions</span><span class="v">Subtracted from the actions of <em>that role itself</em>; not a prohibition, another role can still grant it.</span></div>
<div class="kv"><span class="k">Least privilege</span><span class="v">Grant only what the job needs, at the smallest scope that works.</span></div>
<div class="kv"><span class="k">Managed identity</span><span class="v">An identity tied to an Azure resource; the app asks for a token and holds no key.</span></div>
<div class="kv"><span class="k">What-if</span><span class="v">Seeing the consequence of a change without making it; here that is <code>whatIfRemove</code>.</span></div>
<div class="kv"><span class="k">Blast radius</span><span class="v">How far a leaked or misused identity can do harm; a small scope means a narrow radius.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A permission plan can be checked in code: who, which role, which scope, plus two lists, "must be allowed" and "must be blocked".</li>
<li>Inheritance follows whole path segments; comparing raw string prefixes lets a permission spill onto unrelated resources.</li>
<li>A role is actions minus notActions, computed separately for the control plane and the data plane; Owner does not automatically read secrets.</li>
<li>Assign to groups, not to people; machine identities stay small and hold no secret when running in Azure.</li>
<li>Try removing before you remove: <code>whatIfRemove</code> tells you which permission would break and which violation would be fixed.</li>
<li>Clean up in both places: the resource group and the tenant's Entra group; a soft-deleted vault stays in <code>az keyvault list-deleted</code> and holds its name until you purge it (no purge protection) or its retention ends.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure RBAC — overview</span><span class="lc-sub">Read the parts on scope, additive permissions and how Azure decides to allow: the source of every rule in the checker.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Managed identities for Azure resources</span><span class="lc-sub">Compares system-assigned and user-assigned and lists supported services; read it before choosing an app's identity.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/whatis" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">What is Microsoft Entra ID</span><span class="lc-sub">The identity platform of the tenant: people, groups, applications, MFA.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Lab và mốc dự án</span>
<h2>Khoá cửa cho LabFlow trên Azure: ai được làm gì ở đâu, ứng dụng cầm "thẻ gắn máy" thay vì chìa khoá — và để máy kiểm bản kế hoạch trước khi ai gán quyền thật</h2>
<p class="lead">Lab này gộp bốn bài của chương 2 thành một việc giống tuần đầu đi làm: lập kế hoạch phân quyền cho LabFlow trên Azure (nhóm nào, role nào, ở phạm vi nào, ứng dụng và pipeline dùng danh tính nào), rồi viết bộ kiểm để máy trả lời hai câu: "kế hoạch này có chỗ nào quá tay không?" và "những việc cần làm có đủ quyền để làm không?". Phần A làm trên máy bạn, không cần tài khoản. Phần B dựng danh tính thật trên tài khoản của bạn. Phần C đưa bộ kiểm vào pipeline. Cuối cùng bạn nộp Mốc dự án 2.</p>

<h3>Bối cảnh và đề bài</h3>
<p>Một tình huống giả định. Bạn là thực tập sinh DevOps trong nhóm LabFlow (đặt phòng lab, mượn thiết bị, thu dữ liệu cảm biến). Trưởng nhóm nhắn: "Tuần sau cả nhóm vào subscription (hợp đồng điện nước riêng của dự án, hoá đơn tách riêng). Anh không muốn phát Owner (quyền chủ) cho tất cả như kiểu đồ án năm ngoái. Em lập cho anh bản kế hoạch quyền: nhóm nào, role (vai trò, bộ quyền có tên) nào, ở scope (phạm vi) nào; ứng dụng và pipeline dùng danh tính nào, có giữ bí mật không. Rồi viết bộ kiểm — anh muốn máy nói được 'chỗ này quá tay' chứ không phải anh đọc từng dòng. Thứ Sáu anh duyệt."</p>
<p>Liên tưởng đời thường: trước ngày khai trương toà nhà, bạn vẽ sơ đồ "thẻ nào mở phòng nào" rồi nhờ bảo vệ đi rà thử: người dọn vệ sinh có vào được phòng két không? Thẻ của nhà thầu cũ đã thu chưa? Sửa một nét bút trên sơ đồ rẻ hơn nhiều so với thu hồi thẻ sau khi đã có chuyện. Azure cũng vậy: sửa một dòng trong tệp kế hoạch rẻ hơn nhiều so với gỡ quyền sau khi quyền đã bị dùng.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phần A</span><span class="lz-t">Viết bộ kiểm kế hoạch quyền</span><span class="lz-d">Sáu hàm Node trên tệp <code>identity-plan.json</code>: phạm vi, role, ai được gì, phát hiện quá tay, quyền thừa, thử gỡ.</span></div>
  <div class="lz-step"><span class="lz-k">Phần B</span><span class="lz-t">Kiểm đồ thật</span><span class="lz-d">Một danh tính gắn ứng dụng, một Key Vault, một nhóm Entra trên tài khoản của bạn; để bộ kiểm đọc kết quả thật.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 2</span><span class="lz-t">Thẻ <code>moc2.yml</code></span><span class="lz-d">Kế hoạch danh tính của đề tài bạn: nhóm, gán quyền, workload, MFA.</span></div>
  <div class="lz-step"><span class="lz-k">Phần C</span><span class="lz-t">Pipeline kiểm lại</span><span class="lz-d">Đẩy lên kho, để pipeline chạy lại sáu bộ kiểm, rồi dọn cả resource group lẫn nhóm Entra.</span></div>
</div>

<h3>Bạn mang gì từ bốn bài trước</h3>
<table>
<thead><tr><th>Bài</th><th>Ý cần mang theo</th><th>Dùng ở yêu cầu</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">2.1 Entra ID</a></td><td>Danh tính có bốn loại (người, nhóm, ứng dụng, máy). Ứng dụng có thể giữ bí mật dài hạn, chứng chỉ, hoặc không bí mật nào cả (federated). MFA bật bằng security defaults hoặc Conditional Access.</td><td>4, Mốc 2</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2 Azure RBAC</a></td><td>Quyền = ai + role + scope. Gán ở tầng trên thì chảy xuống mọi tầng dưới. Quyền cộng dồn; role là "actions trừ notActions" và <em>notActions không phải lệnh cấm</em>. Mặt phẳng điều khiển và mặt phẳng dữ liệu tách nhau.</td><td>1, 2, 3, 5, 6</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3 Managed identity</a></td><td>Thẻ gắn liền với chiếc máy: ứng dụng trên Azure xin token từ bộ phát token của máy chủ, không cầm khoá. Quyền đọc giá trị bí mật là quyền <em>dữ liệu</em>, gán ở phạm vi nhỏ nhất.</td><td>2, 4, Phần B</td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">2.4 Hai sự cố danh tính</a></td><td>Bài học cho tenant của chính bạn: tài khoản thử nghiệm không MFA, ứng dụng cũ quyền cao, bí mật quá cũ. Bài này không kể lại hai vụ, chỉ biến bài học thành luật máy kiểm được.</td><td>4</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>Bạn biết từ AWS</th><th>Dùng trong lab này</th><th>Chỗ khác</th></tr></thead>
<tbody>
<tr><td>IAM policy gắn vào user/group/role (nội dung policy nói được gì, trên tài nguyên nào)</td><td>Role assignment (gán quyền) = người nhận + role + scope</td><td>Ở Azure, "trên tài nguyên nào" nằm ở <em>scope của lần gán</em>, không nằm trong nội dung role. Cùng một role, gán ở resource group hay ở subscription cho kết quả rất khác.</td></tr>
<tr><td>IAM role cho EC2 / ECS task</td><td>Managed identity của App Service (và máy ảo, AKS…)</td><td>Gần 1–1 về ý tưởng. Khác ở chỗ danh tính nằm trong Entra ID, và ở Key Vault chế độ RBAC, quyền đọc bí mật là một role dữ liệu riêng, không phải chính sách gắn trên vault.</td></tr>
<tr><td>OIDC từ GitHub Actions vào role AWS</td><td>Service connection dùng workload identity federation (chương 9)</td><td>Cùng ý: pipeline đổi một token ngắn hạn lấy quyền, không giữ khoá dài hạn. Lab này chỉ kiểm <em>kế hoạch</em> (pipeline không giữ bí mật, quyền nhỏ); cách dựng ở bài 9.</td></tr>
</tbody>
</table>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-3-toi-thieu">AWS 1.3 — Quyền tối thiểu trong thực tế</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-5-role-sts">AWS 1.5 — Role và thông tin xác thực tạm</a>: cấp đủ dùng chứ không cấp rộng cho tiện, và danh tính cho máy nên là thẻ tạm thời, không phải khoá sống lâu. Lab này không dạy lại hai ý đó; nó chỉ hỏi chúng theo kiểu Azure: <em>gán ở scope nào</em> và <em>role dữ liệu có đúng chỗ không</em>.</p></div>

<h3>Yêu cầu (đánh số)</h3>
<p>Mọi hàm nằm trong <code>access.mjs</code>; tệp có sẵn các hàm trợ giúp (<code>path</code>, <code>levelOf</code>, <code>matches</code>) đã viết xong. Bạn sửa sáu hàm. Dữ liệu là <code>identity-plan.json</code> (xem phần "Mã khởi đầu").</p>
<ol>
<li><strong><code>coversScope(assignScope, target)</code></strong> — một gán quyền ở <code>assignScope</code> có với tới <code>target</code> không? Với subscription, resource group và tài nguyên, kế thừa đi theo <em>từng đoạn</em> của đường dẫn: <code>.../resourceGroups/rg-labflow-dev-sea</code> với tới <code>.../rg-labflow-dev-sea/providers/...</code> nhưng KHÔNG với tới <code>.../rg-labflow-dev-sea-old/...</code>. ID tài nguyên so sánh không phân biệt hoa thường. Lab này bỏ qua management group: ở đó kế thừa đi theo cây cha–con chứ không theo tiền tố đường dẫn (bài 2.2 đã mô phỏng bằng cây).</li>
<li><strong><code>roleAllows(role, action, plane)</code></strong> — role có cho hành động này không? Mặt phẳng điều khiển (<code>control</code>, quản lý tài nguyên) dùng <code>actions</code> trừ <code>notActions</code>; mặt phẳng dữ liệu (<code>data</code>, đọc nội dung bên trong) dùng <code>dataActions</code> trừ <code>notDataActions</code>. Dấu <code>*</code> khớp mọi chuỗi (hàm <code>matches</code> đã làm sẵn).</li>
<li><strong><code>grants(plan, principal, action, plane, target)</code></strong> — trả về mảng <code>id</code> các gán quyền cho phép người/danh tính này làm hành động đó ở <code>target</code>. Người thuộc nhóm hưởng quyền của nhóm. Quyền cộng dồn: chỉ cần một gán quyền cho phép là đủ, và lab này không có "deny".</li>
<li><strong><code>planProblems(plan)</code></strong> — trả về danh sách phát hiện <code>{ code, subject, text }</code> theo sáu mã ở bảng dưới. Rút từ bài 2.1–2.4: không gán thẳng cho người, chỉ nhóm quản trị được giữ quyền cấp quyền ở phạm vi rộng, danh tính cho máy không được quyền rộng, tài khoản thử nghiệm không giữ quyền và phải có MFA, ứng dụng chạy trong Azure không giữ bí mật.</li>
<li><strong><code>unusedAssignments(plan)</code></strong> — các <code>id</code> gán quyền không phục vụ nhu cầu nào trong danh sách <code>needs</code> có <code>expect: "allow"</code>. Đây là cách máy nói "quyền này không ai cần".</li>
<li><strong><code>whatIfRemove(plan, id)</code></strong> — thử gỡ một gán quyền (chỉ trong bộ nhớ) và trả về <code>{ brokenNeeds, fixedViolations }</code>: những nhu cầu đang đúng nhưng sẽ hỏng, và những nhu cầu đang vi phạm nhưng sẽ được sửa. Giống <code>what-if</code> (thử trước khi làm) của bài 1.3: xem trước hậu quả rồi mới xoá thật.</li>
<li><strong>Mốc dự án 2</strong> — thẻ <code>moc2.yml</code> cho đề tài của bạn, qua <code>check-moc2.mjs</code> (xem mục "🛠 Mốc dự án 2").</li>
</ol>
<table>
<thead><tr><th>Mã phát hiện</th><th>Khi nào bắn</th><th>Rút từ</th></tr></thead>
<tbody>
<tr><td><code>USER_DIRECT</code></td><td>gán quyền có <code>type: "User"</code> (gán thẳng cho người)</td><td>2.2: gán cho nhóm, không gán cho từng người</td></tr>
<tr><td><code>ADMIN_TOO_BROAD</code></td><td>role <em>có quyền ghi role assignment</em> (Owner, User Access Administrator) ở subscription trở lên, mà người nhận không phải <code>adminGroup</code></td><td>2.2: Owner chỉ vài người</td></tr>
<tr><td><code>WORKLOAD_TOO_BROAD</code></td><td>danh tính cho máy (<code>ServicePrincipal</code>) giữ role cấp được quyền, hoặc role <code>*</code> ở subscription trở lên</td><td>2.2, 2.3</td></tr>
<tr><td><code>TEST_ACCOUNT_HAS_ROLE</code></td><td>tài khoản <code>kind: "test"</code> giữ bất kỳ gán quyền nào, kể cả qua nhóm</td><td>2.4</td></tr>
<tr><td><code>NO_MFA</code></td><td>tài khoản có <code>mfa: false</code></td><td>2.1, 2.4</td></tr>
<tr><td><code>SECRET_IN_AZURE</code></td><td>workload chạy trong Azure (<code>runsIn: "azure"</code>) mà vẫn giữ <code>credential: "secret"</code></td><td>2.3</td></tr>
</tbody>
</table>

<h3>Mã khởi đầu — chạy để thấy nó sai ở đâu</h3>
<p>Dùng lại thư mục <code>azure-lab</code> dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (đã có <code>package.json</code> và <code>js-yaml@4</code>). Tạo ba tệp dưới đây trong đó; tên khác hẳn tên ở các lab 0.2 và 1.6 nên không đè nhau. Cần Node 22 trở lên. Mọi tên, ID subscription (toàn số không) và tài khoản đều là dữ liệu giả.</p>
<p><code>identity-plan.json</code> — kế hoạch của LabFlow. <code>scopes</code> đặt tên ngắn cho từng đường dẫn thật; <code>roles</code> là định nghĩa role <em>rút gọn</em> (bản thật của Contributor có nhiều <code>notActions</code> hơn bản ở đây, xem bài 2.2); <code>needs</code> là việc mỗi bên phải làm được (<code>allow</code>) hoặc phải bị chặn (<code>deny</code>):</p>
<pre><code class="language-json">{
  "adminGroup": "grp-labflow-admins",
  "scopes": {
    "sub": "/subscriptions/00000000-0000-0000-0000-000000000000",
    "rgDev": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-dev-sea",
    "rgDevOld": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-dev-sea-old",
    "rgProd": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-prod-sea",
    "appDev": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-dev-sea/providers/Microsoft.Web/sites/app-labflow-dev",
    "kvDev": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-dev-sea/providers/Microsoft.KeyVault/vaults/kv-labflow-dev",
    "appProd": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-prod-sea/providers/Microsoft.Web/sites/app-labflow-prod",
    "kvProd": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-prod-sea/providers/Microsoft.KeyVault/vaults/kv-labflow-prod",
    "appOld": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-dev-sea-old/providers/Microsoft.Web/sites/app-labflow-old"
  },
  "roles": {
    "Owner": { "actions": ["*"], "notActions": [] },
    "Contributor": { "actions": ["*"], "notActions": ["Microsoft.Authorization/*/Delete", "Microsoft.Authorization/*/Write", "Microsoft.Authorization/elevateAccess/Action"] },
    "Reader": { "actions": ["*/read"], "notActions": [] },
    "User Access Administrator": { "actions": ["*/read", "Microsoft.Authorization/*", "Microsoft.Support/*"], "notActions": [] },
    "Key Vault Secrets User": { "actions": ["Microsoft.Authorization/*/read"], "notActions": [],
      "dataActions": ["Microsoft.KeyVault/vaults/secrets/getSecret/action", "Microsoft.KeyVault/vaults/secrets/readMetadata/action"], "notDataActions": [] },
    "LabFlow Deployer (custom)": { "actions": ["Microsoft.Web/sites/read", "Microsoft.Web/sites/write", "Microsoft.Web/sites/slots/*", "Microsoft.Web/sites/restart/Action"], "notActions": [] }
  },
  "groups": {
    "grp-labflow-admins": ["cuong"],
    "grp-labflow-dev": ["an", "binh", "test-legacy"],
    "grp-labflow-viewers": ["chi", "khach"]
  },
  "accounts": [
    { "name": "cuong", "kind": "staff", "mfa": true },
    { "name": "an", "kind": "staff", "mfa": true },
    { "name": "binh", "kind": "staff", "mfa": true },
    { "name": "chi", "kind": "staff", "mfa": true },
    { "name": "khach", "kind": "guest", "mfa": true },
    { "name": "test-legacy", "kind": "test", "mfa": false }
  ],
  "workloads": [
    { "name": "app-labflow-dev", "runsIn": "azure", "credential": "managed-identity" },
    { "name": "pipeline-labflow", "runsIn": "azure-devops", "credential": "federated" },
    { "name": "report-job", "runsIn": "azure", "credential": "secret" }
  ],
  "assignments": [
    { "id": "a1", "who": "grp-labflow-admins", "type": "Group", "role": "Owner", "scope": "sub" },
    { "id": "a2", "who": "grp-labflow-dev", "type": "Group", "role": "Contributor", "scope": "rgDev" },
    { "id": "a3", "who": "grp-labflow-viewers", "type": "Group", "role": "Reader", "scope": "rgDev" },
    { "id": "a4", "who": "binh", "type": "User", "role": "Owner", "scope": "sub" },
    { "id": "a5", "who": "app-labflow-dev", "type": "ServicePrincipal", "role": "Key Vault Secrets User", "scope": "kvDev" },
    { "id": "a6", "who": "pipeline-labflow", "type": "ServicePrincipal", "role": "Contributor", "scope": "sub" },
    { "id": "a7", "who": "report-job", "type": "ServicePrincipal", "role": "Reader", "scope": "rgDev" },
    { "id": "a8", "who": "app-labflow-dev", "type": "ServicePrincipal", "role": "Contributor", "scope": "rgDev" },
    { "id": "a9", "who": "pipeline-labflow", "type": "ServicePrincipal", "role": "LabFlow Deployer (custom)", "scope": "appDev" },
    { "id": "a10", "who": "chi", "type": "User", "role": "Reader", "scope": "rgProd" }
  ],
  "needs": [
    { "id": "n1", "who": "an", "action": "Microsoft.Web/sites/write", "plane": "control", "scope": "appDev", "expect": "allow", "why": "dev deploys to dev" },
    { "id": "n2", "who": "chi", "action": "Microsoft.Web/sites/read", "plane": "control", "scope": "appDev", "expect": "allow", "why": "viewer looks at the dev app" },
    { "id": "n3", "who": "app-labflow-dev", "action": "Microsoft.KeyVault/vaults/secrets/getSecret/action", "plane": "data", "scope": "kvDev", "expect": "allow", "why": "the app reads its secret" },
    { "id": "n4", "who": "pipeline-labflow", "action": "Microsoft.Web/sites/slots/write", "plane": "control", "scope": "appDev", "expect": "allow", "why": "pipeline deploys to a slot" },
    { "id": "n5", "who": "report-job", "action": "Microsoft.Web/sites/read", "plane": "control", "scope": "appDev", "expect": "allow", "why": "job reads the web app properties" },
    { "id": "n6", "who": "an", "action": "Microsoft.Authorization/roleAssignments/write", "plane": "control", "scope": "rgDev", "expect": "deny", "why": "a dev must not grant roles" },
    { "id": "n7", "who": "pipeline-labflow", "action": "Microsoft.Web/sites/delete", "plane": "control", "scope": "appProd", "expect": "deny", "why": "the pipeline must not delete prod" },
    { "id": "n8", "who": "an", "action": "Microsoft.KeyVault/vaults/secrets/getSecret/action", "plane": "data", "scope": "kvDev", "expect": "deny", "why": "Contributor does not read secret values" },
    { "id": "n9", "who": "cuong", "action": "Microsoft.KeyVault/vaults/secrets/getSecret/action", "plane": "data", "scope": "kvProd", "expect": "deny", "why": "Owner does not read secret values" },
    { "id": "n10", "who": "test-legacy", "action": "Microsoft.Web/sites/write", "plane": "control", "scope": "appDev", "expect": "deny", "why": "a test account must hold nothing" },
    { "id": "n11", "who": "app-labflow-dev", "action": "Microsoft.Web/sites/delete", "plane": "control", "scope": "appProd", "expect": "deny", "why": "dev app must not touch prod" },
    { "id": "n12", "who": "cuong", "action": "Microsoft.Authorization/roleAssignments/write", "plane": "control", "scope": "rgDev", "expect": "allow", "why": "the admin grants roles" }
  ]
}</code></pre>
<p>Hai lưu ý để đọc dữ liệu. Thứ nhất, <code>app-labflow-old</code> nằm trong một resource group tên chỉ dài hơn <code>rg-labflow-dev-sea</code> một đoạn <code>-old</code>: đó là cái bẫy cố ý. Thứ hai, <code>test-legacy</code> không hề được gán quyền trực tiếp, nhưng đứng trong nhóm <code>grp-labflow-dev</code> — quyền chảy qua nhóm.</p>
<p>Cây phạm vi của kế hoạch, và hai gán quyền để bạn thấy "chảy xuống" nghĩa là gì:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">sub — subscription</div><div class="lz-nsub">a1: nhóm admins giữ Owner ở đây, nên chảy xuống TẤT CẢ phía dưới.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">rgDev, rgDevOld, rgProd — ba resource group anh em</div><div class="lz-nsub">a2: nhóm dev giữ Contributor ở rgDev. Quyền KHÔNG sang rgDevOld dù tên bắt đầu giống nhau, và không sang rgProd.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">appDev, kvDev (trong rgDev); appProd, kvProd (trong rgProd); appOld (trong rgDevOld)</div><div class="lz-nsub">a5: danh tính của ứng dụng giữ Key Vault Secrets User chỉ ở kvDev — phạm vi nhỏ nhất đủ dùng.</div></div></div>
</div>
<p><code>access.mjs</code> — bản khởi đầu. Mọi hàm đã "chạy được" nhưng đều làm tắt. Đọc kỹ để thấy chỗ nào làm tắt:</p>
<pre><code class="language-javascript">// access.mjs — STARTER: helpers are done, six functions need your work.
export const path = (plan, key) =&gt; plan.scopes[key] ?? key;

// Azure resource IDs are compared without regard to case.
export function levelOf(scope) {
  const s = scope.toLowerCase().replace(/&#92;/+$/, '');
  if (/^&#92;/subscriptions&#92;/[^/]+$/.test(s)) return 'sub';
  if (/^&#92;/subscriptions&#92;/[^/]+&#92;/resourcegroups&#92;/[^/]+$/.test(s)) return 'rg';
  if (s.startsWith('/subscriptions/')) return 'resource';
  return 'other'; // management group, root, anything wider than a subscription
}

// "*" matches any run of characters (including "/"), case-insensitive.
export function matches(pattern, action) {
  const re = pattern.replace(/[.+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;').replace(/&#92;*/g, '.*');
  return new RegExp('^' + re + '$', 'i').test(action);
}

// 1. Does an assignment at assignScope reach target?
export function coversScope(assignScope, target) {
  return target.startsWith(assignScope);
}

// 2. Does this role definition allow the action on that plane ('control' or 'data')?
export function roleAllows(role, action, plane) {
  return role.actions.some((p) =&gt; matches(p, action));
}

// 3. Which assignment ids let &#96;principal&#96; do &#96;action&#96; on &#96;target&#96; (a scope key or a path)?
export function grants(plan, principal, action, plane, target) {
  return plan.assignments
    .filter((a) =&gt; a.who === principal
      &amp;&amp; coversScope(path(plan, a.scope), path(plan, target))
      &amp;&amp; roleAllows(plan.roles[a.role], action, plane))
    .map((a) =&gt; a.id);
}

// 4. Findings: [{ code, subject, text }]. Only the first rule is written.
export function planProblems(plan) {
  const out = [];
  for (const a of plan.assignments) {
    if (a.type === 'User') out.push({ code: 'USER_DIRECT', subject: a.id, text: a.who + ' has ' + a.role + ' directly: use a group' });
  }
  return out;
}

// Given: status of every need = what the plan allows vs what we expect.
export function needsReport(plan) {
  return plan.needs.map((n) =&gt; {
    const by = grants(plan, n.who, n.action, n.plane, n.scope);
    return { id: n.id, who: n.who, expect: n.expect, by, ok: (by.length &gt; 0) === (n.expect === 'allow') };
  });
}

// 5. Assignment ids that serve none of the needs with expect "allow".
export function unusedAssignments(plan) {
  return [];
}

// 6. What happens if assignment &#96;id&#96; is removed? { brokenNeeds: [ids], fixedViolations: [ids] }
export function whatIfRemove(plan, id) {
  return { brokenNeeds: [], fixedViolations: [] };
}</code></pre>
<p><code>check-access.mjs</code> — bộ kiểm (quy ước của khoá, không phải công cụ Azure). Nó nạp tệp bạn đưa vào và chạy 28 phép thử. Bạn không sửa nó:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node check-access.mjs [access file]
const file = process.argv[2] ?? './access.mjs';
const m = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL('./identity-plan.json', import.meta.url), 'utf8'));
const P = plan.scopes;
const same = (a, b) =&gt; JSON.stringify(a) === JSON.stringify(b);
const codes = (c) =&gt; m.planProblems(plan).filter((p) =&gt; p.code === c).map((p) =&gt; p.subject);
const tests = [
  ['scope: subscription covers its resource group', () =&gt; m.coversScope(P.sub, P.rgDev) === true],
  ['scope: resource group covers a resource inside it', () =&gt; m.coversScope(P.rgDev, P.appDev) === true],
  ['scope: rg-labflow-dev-sea does NOT cover rg-labflow-dev-sea-old', () =&gt; m.coversScope(P.rgDev, P.rgDevOld) === false],
  ['scope: a child does not cover its parent', () =&gt; m.coversScope(P.appDev, P.rgDev) === false],
  ['scope: IDs compare without regard to case', () =&gt; m.coversScope(P.rgDev.toUpperCase(), P.appDev) === true],
  ['role: Reader allows a read', () =&gt; m.roleAllows(plan.roles.Reader, 'Microsoft.Web/sites/read', 'control') === true],
  ['role: Reader does not allow a write', () =&gt; m.roleAllows(plan.roles.Reader, 'Microsoft.Web/sites/write', 'control') === false],
  ['role: Contributor allows a write', () =&gt; m.roleAllows(plan.roles.Contributor, 'Microsoft.Web/sites/write', 'control') === true],
  ['role: Contributor cannot write role assignments (notActions)', () =&gt; m.roleAllows(plan.roles.Contributor, 'Microsoft.Authorization/roleAssignments/write', 'control') === false],
  ['role: Owner can write role assignments', () =&gt; m.roleAllows(plan.roles.Owner, 'Microsoft.Authorization/roleAssignments/write', 'control') === true],
  ['role: Owner cannot read a secret value (data plane)', () =&gt; m.roleAllows(plan.roles.Owner, 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data') === false],
  ['role: Key Vault Secrets User reads a secret value (data plane)', () =&gt; m.roleAllows(plan.roles['Key Vault Secrets User'], 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data') === true],
  ['grants: a group member writes the dev app through the group', () =&gt; same(m.grants(plan, 'an', 'Microsoft.Web/sites/write', 'control', 'appDev'), ['a2'])],
  ['grants: the same member cannot write the prod app', () =&gt; same(m.grants(plan, 'an', 'Microsoft.Web/sites/write', 'control', 'appProd'), [])],
  ['grants: a rule on rg-labflow-dev-sea does not reach the app in the -old group', () =&gt; same(m.grants(plan, 'app-labflow-dev', 'Microsoft.Web/sites/write', 'control', 'appOld'), [])],
  ['grants: the app identity reads its secret through a5 only', () =&gt; same(m.grants(plan, 'app-labflow-dev', 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data', 'kvDev'), ['a5'])],
  ['grants: an Owner has no data-plane access to prod secrets', () =&gt; same(m.grants(plan, 'cuong', 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data', 'kvProd'), [])],
  ['problems: USER_DIRECT finds a4 and a10 only', () =&gt; same(codes('USER_DIRECT'), ['a4', 'a10'])],
  ['problems: ADMIN_TOO_BROAD finds a4 (not the admin group a1)', () =&gt; same(codes('ADMIN_TOO_BROAD'), ['a4'])],
  ['problems: WORKLOAD_TOO_BROAD finds a6 only', () =&gt; same(codes('WORKLOAD_TOO_BROAD'), ['a6'])],
  ['problems: the test account holds a role through a group', () =&gt; same(codes('TEST_ACCOUNT_HAS_ROLE'), ['test-legacy'])],
  ['problems: NO_MFA finds test-legacy', () =&gt; same(codes('NO_MFA'), ['test-legacy'])],
  ['problems: SECRET_IN_AZURE finds report-job', () =&gt; same(codes('SECRET_IN_AZURE'), ['report-job'])],
  ['problems: exactly 7 findings, no false alarms', () =&gt; m.planProblems(plan).length === 7],
  ['unused: a4, a8 and a10 serve no need', () =&gt; same(m.unusedAssignments(plan), ['a4', 'a8', 'a10'])],
  ['what-if: removing a5 breaks need n3', () =&gt; same(m.whatIfRemove(plan, 'a5').brokenNeeds, ['n3'])],
  ['what-if: removing a6 breaks nothing and fixes n7', () =&gt; { const r = m.whatIfRemove(plan, 'a6'); return same(r.brokenNeeds, []) &amp;&amp; same(r.fixedViolations, ['n7']); }],
  ['what-if: removing a2 breaks n1 and fixes n10', () =&gt; { const r = m.whatIfRemove(plan, 'a2'); return same(r.brokenNeeds, ['n1']) &amp;&amp; same(r.fixedViolations, ['n10']); }],
];
let pass = 0;
for (const [name, fn] of tests) {
  let ok = false;
  try { ok = fn() === true; } catch (e) { ok = false; }
  if (ok) pass += 1;
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
}
console.log(pass + '/' + tests.length + ' passed');
process.exitCode = pass === tests.length ? 0 : 1;</code></pre>
<p>Chạy bản khởi đầu (chạy thật trên máy soạn: macOS arm64, Node 26.8.1):</p>
<pre><code class="language-bash">node check-access.mjs ./access.mjs</code></pre>
<div class="out">PASS scope: subscription covers its resource group
PASS scope: resource group covers a resource inside it
FAIL scope: rg-labflow-dev-sea does NOT cover rg-labflow-dev-sea-old
PASS scope: a child does not cover its parent
FAIL scope: IDs compare without regard to case
PASS role: Reader allows a read
PASS role: Reader does not allow a write
PASS role: Contributor allows a write
FAIL role: Contributor cannot write role assignments (notActions)
PASS role: Owner can write role assignments
FAIL role: Owner cannot read a secret value (data plane)
FAIL role: Key Vault Secrets User reads a secret value (data plane)
FAIL grants: a group member writes the dev app through the group
PASS grants: the same member cannot write the prod app
FAIL grants: a rule on rg-labflow-dev-sea does not reach the app in the -old group
FAIL grants: the app identity reads its secret through a5 only
PASS grants: an Owner has no data-plane access to prod secrets
PASS problems: USER_DIRECT finds a4 and a10 only
FAIL problems: ADMIN_TOO_BROAD finds a4 (not the admin group a1)
FAIL problems: WORKLOAD_TOO_BROAD finds a6 only
FAIL problems: the test account holds a role through a group
FAIL problems: NO_MFA finds test-legacy
FAIL problems: SECRET_IN_AZURE finds report-job
FAIL problems: exactly 7 findings, no false alarms
FAIL unused: a4, a8 and a10 serve no need
FAIL what-if: removing a5 breaks need n3
FAIL what-if: removing a6 breaks nothing and fixes n7
FAIL what-if: removing a2 breaks n1 and fixes n10
10/28 passed
exit 1</div>
<p>Mười phép thử xanh, và vài cái trong đó xanh chỉ vì lỗi chưa lộ ra chứ không phải vì code đúng. Để thấy từng lối tắt sai thế nào, hỏi bốn câu dưới đây cho cả bản khởi đầu lẫn bản lời giải (<code>access.solution.mjs</code>, ở cuối bài — đừng mở vội; chạy thật):</p>
<pre><code class="language-javascript">// Runs the SAME three questions against the starter and the solution, to show what each naive shortcut gets wrong.
import { readFileSync } from 'node:fs';
import * as starter from './access.mjs';
import * as solution from './access.solution.mjs';

const plan = JSON.parse(readFileSync(new URL('./identity-plan.json', import.meta.url), 'utf8'));
const rows = [
  ['1. does the rule on rg-labflow-dev-sea reach the app in rg-labflow-dev-sea-old?', (m) =&gt; m.coversScope(plan.scopes.rgDev, plan.scopes.appOld)],
  ['2. may Contributor write role assignments?', (m) =&gt; m.roleAllows(plan.roles.Contributor, 'Microsoft.Authorization/roleAssignments/write', 'control')],
  ['3. may Owner read a secret VALUE (data plane)?', (m) =&gt; m.roleAllows(plan.roles.Owner, 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data')],
  ['4. who may read the dev secret value? (app-labflow-dev)', (m) =&gt; m.grants(plan, 'app-labflow-dev', 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data', 'kvDev').join(',') || '(nobody)'],
];
for (const [q, f] of rows) console.log(q + '&#92;n   starter: ' + f(starter) + '   solution: ' + f(solution));</code></pre>
<div class="out">1. does the rule on rg-labflow-dev-sea reach the app in rg-labflow-dev-sea-old?
   starter: true   solution: false
2. may Contributor write role assignments?
   starter: true   solution: false
3. may Owner read a secret VALUE (data plane)?
   starter: true   solution: false
4. who may read the dev secret value? (app-labflow-dev)
   starter: a8   solution: a5</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tên bắt đầu giống nhau" không có nghĩa là "nằm trong nhau".</strong> <code>startsWith</code> trên chuỗi cho kết quả <code>true</code> ở câu 1: quyền của <code>rg-labflow-dev-sea</code> tràn sang <code>rg-labflow-dev-sea-old</code>. Cùng kiểu, hai lối tắt kế bên còn nguy hiểm hơn: bỏ <code>notActions</code> khiến Contributor tự cấp được quyền (câu 2), và bỏ phân biệt mặt phẳng khiến Owner "đọc được" giá trị bí mật (câu 3) — rồi câu 4 cho thấy hệ quả: ứng dụng được ghi nhận là "đọc bí mật nhờ <code>a8</code>" (một role Contributor, không có quyền dữ liệu nào), tức bộ kiểm khởi đầu duyệt nhầm một kế hoạch sai thành đúng. Cách tránh: so sánh theo đoạn đường dẫn (<code>t === a || t.startsWith(a + '/')</code>), và luôn viết phép thử cho cả chiều "không được".</p></div>

<h3>Gợi ý — từng tầng một, tự làm trước</h3>
<p>Chạy bộ kiểm, sửa một hàm, chạy lại. Kẹt thật mới mở gợi ý 1, rồi 2, rồi 3.</p>
<h4>Gợi ý 1 — hướng nghĩ</h4>
<p>Với <code>coversScope</code>: hai đường dẫn, nối thêm dấu <code>/</code> vào cuối đường dẫn của gán quyền trước khi so tiền tố, và so không phân biệt hoa thường. Với <code>roleAllows</code>: "được phép" và "không bị loại" là hai điều kiện cùng đúng. Với <code>grants</code>: người dùng có thêm mọi nhóm họ thuộc về; hỏi "ai đang giữ" trước, rồi mới lọc phạm vi và role. Với <code>whatIfRemove</code>: tính <code>needsReport</code> hai lần, trước và sau khi bỏ một gán quyền, rồi so từng nhu cầu một.</p>
<h4>Gợi ý 2 — cấu trúc</h4>
<p><code>planProblems</code>: một vòng qua <code>assignments</code> (<code>USER_DIRECT</code>, <code>ADMIN_TOO_BROAD</code>, <code>WORKLOAD_TOO_BROAD</code>), một vòng qua <code>accounts</code> (<code>TEST_ACCOUNT_HAS_ROLE</code>, <code>NO_MFA</code>), một vòng qua <code>workloads</code> (<code>SECRET_IN_AZURE</code>). "Role cấp được quyền" không cần danh sách tên: chính là role mà <code>roleAllows</code> cho hành động <code>Microsoft.Authorization/roleAssignments/write</code> ở mặt phẳng điều khiển — Owner có, Contributor không (vì <code>notActions</code>). <code>unusedAssignments</code>: gom mọi id mà <code>grants</code> trả về cho các nhu cầu <code>allow</code>, rồi lấy phần còn lại.</p>
<h4>Gợi ý 3 — gần lời giải</h4>
<p>Một hàm phụ <code>identitiesOf(plan, principal)</code> trả về <code>[principal, ...các nhóm có principal]</code>; <code>grants</code> lọc gán quyền có <code>who</code> nằm trong danh sách đó. <code>whatIfRemove</code>: <code>const after = needsReport({ ...plan, assignments: plan.assignments.filter((a) =&gt; a.id !== id) })</code>; nhu cầu "hỏng" là <code>before.ok &amp;&amp; !after.ok</code>, nhu cầu "được sửa" là <code>!before.ok &amp;&amp; after.ok</code>. Bắt đầu từ <code>coversScope</code> và <code>roleAllows</code>: sửa xong hai hàm này, cả hàng "grants" cũng xanh theo.</p>
<p>Khi cả 28 phép thử xanh, chạy báo cáo để <em>nhìn</em> kế hoạch (tệp <code>report-access.mjs</code> dưới đây; đây là mô phỏng, nói rõ ở dòng đầu):</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node report-access.mjs [access file] [plan file]
const file = process.argv[2] ?? './access.mjs';
const planFile = process.argv[3] ?? './identity-plan.json';
const m = await import(pathToFileURL(resolve(file)));
const plan = JSON.parse(readFileSync(new URL(planFile, import.meta.url), 'utf8'));

console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang role-based-access-control/overview và role-definitions: quyền cộng dồn, kế thừa theo đường dẫn, actions trừ notActions');
console.log('Bỏ qua: deny assignment, điều kiện (ABAC), nhóm lồng nhau, PIM, độ trễ lan truyền, management group');

console.log('&#92;n== Phát hiện trong kế hoạch');
const problems = m.planProblems(plan);
for (const p of problems) console.log('[' + p.code + '] ' + p.subject + ': ' + p.text);
console.log(problems.length + ' phát hiện');

console.log('&#92;n== Nhu cầu: kế hoạch cho phép đúng cái cần, chặn đúng cái cấm?');
let bad = 0;
for (const r of m.needsReport(plan)) {
  if (!r.ok) bad += 1;
  console.log((r.ok ? 'OK        ' : 'VI PHẠM   ') + r.id.padEnd(4) + r.who.padEnd(17) + ('đáng lẽ ' + r.expect).padEnd(16) + (r.by.length ? 'được cấp bởi ' + r.by.join(',') : 'không ai cấp'));
}
console.log(bad + ' nhu cầu vi phạm');

console.log('&#92;n== Gán quyền không phục vụ nhu cầu nào');
console.log(m.unusedAssignments(plan).join(', ') || '(không có)');

console.log('&#92;n== Nếu gỡ thử một gán quyền');
for (const id of ['a2', 'a5', 'a6'].filter((x) =&gt; plan.assignments.some((a) =&gt; a.id === x))) {
  const r = m.whatIfRemove(plan, id);
  console.log('gỡ ' + id + ' -&gt; hỏng: [' + r.brokenNeeds.join(',') + ']  được sửa: [' + r.fixedViolations.join(',') + ']');
}</code></pre>
<pre><code class="language-bash">node report-access.mjs ./access.mjs</code></pre>
<p>Với bản khởi đầu, báo cáo nói dối theo hai cách: chỉ thấy hai phát hiện (đáng ra bảy), và nhìn sai cả danh sách nhu cầu — người dev (<code>n1</code>), người xem (<code>n2</code>) và nhóm quản trị (<code>n12</code>) bị báo "không ai cấp" vì hàm chưa biết nhóm, còn ứng dụng thì được báo là đọc bí mật "nhờ <code>a8</code>" (một role Contributor). Các dòng đáng đọc, cắt từ output thật:</p>
<div class="out">…
== Nhu cầu: kế hoạch cho phép đúng cái cần, chặn đúng cái cấm?
VI PHẠM   n1  an               đáng lẽ allow   không ai cấp
VI PHẠM   n2  chi              đáng lẽ allow   không ai cấp
OK        n3  app-labflow-dev  đáng lẽ allow   được cấp bởi a8
OK        n4  pipeline-labflow đáng lẽ allow   được cấp bởi a6,a9
OK        n5  report-job       đáng lẽ allow   được cấp bởi a7
OK        n6  an               đáng lẽ deny    không ai cấp
VI PHẠM   n7  pipeline-labflow đáng lẽ deny    được cấp bởi a6
OK        n8  an               đáng lẽ deny    không ai cấp
OK        n9  cuong            đáng lẽ deny    không ai cấp
OK        n10 test-legacy      đáng lẽ deny    không ai cấp
OK        n11 app-labflow-dev  đáng lẽ deny    không ai cấp
VI PHẠM   n12 cuong            đáng lẽ allow   không ai cấp
4 nhu cầu vi phạm
…</div>

<h3>Phần B — kiểm trên tài khoản của bạn</h3>
<p>Trước khi tạo gì, mở ngân sách <code>budget-labflow</code> đã đặt ở bài 0.1 và nhìn người nhận cảnh báo. Phần này tạo: một resource group, một <em>managed identity user-assigned</em> (danh tính gắn tài nguyên, vòng đời tách riêng), một Key Vault chế độ RBAC, và một nhóm Entra rỗng. Không máy chủ, không cơ sở dữ liệu. Giá Key Vault và hạn mức tài khoản miễn phí đổi theo thời gian: kiểm trang <a href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">free services</a> trước, đừng tin con số nào bạn nhớ.</p>
<p>Lưu thành <code>lab-2.sh</code> (<code>chmod +x lab-2.sh</code>; trên Windows chạy trong Git Bash hoặc WSL). Cần: đã <code>az login</code>, và tài khoản có quyền gán role ở subscription cá nhân của bạn (Owner của subscription lo được việc này) <em>và</em> có quyền tạo nhóm trong Entra. Đây là hai hệ quyền khác nhau: Owner là role Azure RBAC trên subscription, không cho quyền tạo nhóm Entra, trong khi bước 3 của script chạy <code>az ad group create</code>. Mặc định người dùng thường được tạo security group, nhưng tenant có thể khoá việc đó (nhiều tenant của trường và Azure for Students như vậy). Nếu <code>az ad group create</code> báo thiếu quyền, <em>dừng và hỏi lead</em> — đừng xin Global Administrator cho tiện.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 2, part B — real identities on YOUR account. Usage: ./lab-2.sh &lt;short-suffix, 3-8 lowercase letters or digits&gt;
# Needs: az login done, the budget from lesson 1.4 set, Owner (or Contributor + User Access Administrator) on your subscription
# to assign roles, PLUS the right to create groups in Entra (step 3, az ad group create). If that command is refused, stop and ask your lead.
set -euo pipefail
suffix="&#36;{1:?usage: ./lab-2.sh &lt;short suffix, for example cuong01&gt;}"
rg="rg-labflow-f2-$suffix"
kv="kv-lf-f2-$suffix"
mi="id-labflow-f2-$suffix"
grp="labflow-f2-readers-$suffix"
loc=southeastasia

az group create --name "$rg" --location "$loc" --tags owner=cuong environment=lab costCenter=learning
rg_id=$(az group show --name "$rg" --query id -o tsv)

# 1) a user-assigned managed identity (the "badge" of the app) and a vault that uses RBAC
az identity create --name "$mi" --resource-group "$rg" --location "$loc"
mi_pid=$(az identity show --name "$mi" --resource-group "$rg" --query principalId -o tsv)
az keyvault create --name "$kv" --resource-group "$rg" --location "$loc" --enable-rbac-authorization true
kv_id=$(az keyvault show --name "$kv" --resource-group "$rg" --query id -o tsv)

# 2) the identity may READ secret values, in THIS vault only
az role assignment create --assignee-object-id "$mi_pid" --assignee-principal-type ServicePrincipal &#92;
  --role "Key Vault Secrets User" --scope "$kv_id"

# 3) a group (not a person) gets Reader on the resource group
gid=$(az ad group create --display-name "$grp" --mail-nickname "$grp" --query id -o tsv)
az role assignment create --assignee-object-id "$gid" --assignee-principal-type Group &#92;
  --role Reader --scope "$rg_id"

# 4) export what Azure really holds, shaped like assignments.sample.json
az role assignment list --all &#92;
  --query "[?contains(scope, '$rg')].{who:principalId, type:principalType, role:roleDefinitionName, scope:scope}" &#92;
  -o json &gt; assignments.raw.json
echo "wrote assignments.raw.json ($(wc -c &lt; assignments.raw.json) bytes) - do NOT commit it"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> chạy <code>./lab-2.sh cuong01</code> (đổi hậu tố của bạn: 3–8 ký tự thường hoặc số, vì tên Key Vault là duy nhất toàn cầu và tối đa 24 ký tự). Các lệnh tạo resource group, danh tính, vault và hai lệnh gán role, mỗi lệnh in một khối JSON mô tả thứ vừa tạo; ở hai lệnh gán role có <code>roleDefinitionName</code> và <code>scope</code> đúng như bạn đưa. Nếu lệnh gán role báo không tìm thấy principal, lý do thường là độ trễ lan truyền trong Microsoft Graph; tham số <code>--assignee-principal-type</code> có mặt chính để tránh lỗi đó (help của lệnh ghi đúng như vậy), nên đợi vài chục giây rồi chạy lại. Cuối cùng có tệp <code>assignments.raw.json</code> (không commit nó). Vào portal, mở nhóm tài nguyên → Access control (IAM) → Role assignments để đối chiếu bằng mắt. <strong>Đạt khi:</strong> trong tệp JSON thấy một dòng <code>Key Vault Secrets User</code> với <code>type</code> là <code>ServicePrincipal</code> và <code>scope</code> kết thúc bằng tên vault của bạn, và một dòng <code>Reader</code> với <code>type</code> là <code>Group</code>.</p></div>
<p>Cú pháp của các lệnh dùng ở đây (chạy thật, <code>az</code> 2.93.0, không đăng nhập — chỉ in phần help):</p>
<div class="out">azure-cli 2.93.0
$ az identity create --help
    --name --resource-name -n [Required] : The name of the identity resource.
$ az keyvault create --help
    --enable-rbac-authorization       : Property that controls how data actions are authorized. When
                                        true, the key vault will use Role Based Access Control
                                        (RBAC) for authorization of data actions, and the access
                                        policies specified in vault properties will be ignored. When
$ az role assignment create --help
    --assignee-principal-type     : Use with --assignee-object-id to avoid errors caused by
                                    propagation latency in Microsoft Graph.  Allowed values:
                                    ForeignGroup, Group, ServicePrincipal, User.
$ az role assignment list --help
    --all                       : Show all assignments under the current subscription.
$ az role assignment list --help
    --include-inherited         : Include assignments applied on parent scopes.
$ az ad group delete --help
    --group -g  [Required] : Group's object id or display name(prefix also works if there is a
                             unique match).
$ az group delete --help
    --no-wait                                : Do not wait for the long-running operation to finish.</div>
<p>Tệp <code>audit-real-access.mjs</code> đọc đúng hình dạng JSON mà <code>--query</code> trong <code>lab-2.sh</code> tạo ra, rồi gọi <code>planProblems</code> của chính bạn. Nó chỉ cần ba trường: <code>who</code>, <code>type</code>, <code>role</code>, cộng <code>scope</code>:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// usage: node audit-real-access.mjs &lt;assignments.json from az&gt; [access file]
const [input, file = './access.mjs'] = process.argv.slice(2);
if (!input) throw new Error('usage: node audit-real-access.mjs &lt;assignments.json&gt; [access file]');
const { planProblems } = await import(pathToFileURL(resolve(file)));
const base = JSON.parse(readFileSync(new URL('./identity-plan.json', import.meta.url), 'utf8'));
const rows = JSON.parse(readFileSync(input, 'utf8'));

const known = rows.filter((r) =&gt; base.roles[r.role]);
const unknown = rows.filter((r) =&gt; !base.roles[r.role]);
const plan = {
  adminGroup: '', scopes: {}, roles: base.roles, groups: {}, accounts: [], workloads: [],
  assignments: known.map((r, i) =&gt; ({ id: 'r' + (i + 1), who: r.who, type: r.type, role: r.role, scope: r.scope })),
};
console.log('MÔ PHỎNG (không phải Azure thật) — đọc tệp JSON bạn đưa vào, áp các luật USER_DIRECT, ADMIN_TOO_BROAD, WORKLOAD_TOO_BROAD của access.mjs');
console.log('gán quyền đọc được: ' + rows.length + ', có định nghĩa role trong identity-plan.json: ' + known.length);
for (const r of unknown) console.log('BỎ QUA role lạ "' + r.role + '" (chưa có định nghĩa trong identity-plan.json): ' + r.who);
const found = planProblems(plan);
for (const p of found) console.log('[' + p.code + '] ' + p.subject + ': ' + p.text);
console.log(found.length + ' phát hiện');
process.exitCode = found.length ? 1 : 0;</code></pre>
<p>Thử trước trên một tệp giả (<code>assignments.sample.json</code>; GUID toàn số lặp, rõ ràng là giả). Tệp này cố ý chứa một người được gán thẳng, một danh tính cho máy giữ Owner, và một role mà <code>identity-plan.json</code> chưa biết:</p>
<pre><code class="language-json">[
  { "who": "11111111-1111-1111-1111-111111111111", "type": "Group", "role": "Reader", "scope": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f2-demo" },
  { "who": "22222222-2222-2222-2222-222222222222", "type": "ServicePrincipal", "role": "Key Vault Secrets User", "scope": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f2-demo/providers/Microsoft.KeyVault/vaults/kv-lf-f2-demo" },
  { "who": "33333333-3333-3333-3333-333333333333", "type": "User", "role": "Contributor", "scope": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f2-demo" },
  { "who": "44444444-4444-4444-4444-444444444444", "type": "ServicePrincipal", "role": "Owner", "scope": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f2-demo" },
  { "who": "55555555-5555-5555-5555-555555555555", "type": "ServicePrincipal", "role": "AcrPush", "scope": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f2-demo" }
]</code></pre>
<pre><code class="language-bash">node audit-real-access.mjs assignments.sample.json ./access.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — đọc tệp JSON bạn đưa vào, áp các luật USER_DIRECT, ADMIN_TOO_BROAD, WORKLOAD_TOO_BROAD của access.mjs
gán quyền đọc được: 5, có định nghĩa role trong identity-plan.json: 4
BỎ QUA role lạ "AcrPush" (chưa có định nghĩa trong identity-plan.json): 55555555-5555-5555-5555-555555555555
[USER_DIRECT] r3: 33333333-3333-3333-3333-333333333333 has Contributor directly: use a group
[WORKLOAD_TOO_BROAD] r4: 44444444-4444-4444-4444-444444444444 holds Owner at /subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-f2-demo
2 phát hiện
exit 1</div>
<p>Rồi chạy lên tệp thật: <code>node audit-real-access.mjs assignments.raw.json ./access.mjs</code>. Danh tính gắn ứng dụng (type <code>ServicePrincipal</code>) với <code>Key Vault Secrets User</code> ở vault <em>không</em> bị gắn cờ: đó là mẫu đúng. Nếu có gắn cờ nào, đọc dòng đó trước khi sửa code — có thể kế hoạch đúng và đời thật lệch (ví dụ bạn đã gán thêm gì trong portal).</p>

<h3>🛠 Mốc dự án 2 — nộp kế hoạch danh tính của đề tài bạn</h3>
<p>Sản phẩm nộp là kho LabFlow (hoặc đề tài bạn đã đăng ký) có <code>moc2.yml</code> cạnh các thẻ <code>moc0.yml</code>, <code>moc1.yml</code>. Thẻ trả lời: đăng nhập bảo vệ bằng gì (MFA); có những nhóm nào; ai (nhóm hoặc workload) giữ role nào ở scope nào và vì sao; mỗi workload dùng danh tính gì (managed identity hoặc federated, không bí mật dài hạn); dọn bằng lệnh nào. Bộ kiểm dùng chính <code>planProblems</code> và <code>roleAllows</code> của Phần A — nên Mốc 2 chỉ qua khi Phần A đúng. Thẻ chỉ ghi <em>số lượng</em> thành viên, không ghi tên người hay email.</p>
<table>
<thead><tr><th>Đề tài</th><th>Danh tính cho máy cần nghĩ tới (ngoài các dòng chung)</th></tr></thead>
<tbody>
<tr><td>LabFlow (mẫu)</td><td>dịch vụ nhận dữ liệu cảm biến chỉ <em>ghi</em> vào nơi lưu; ứng dụng đọc bí mật từ Key Vault</td></tr>
<tr><td>Thư viện</td><td>tác vụ gửi email nhắc trả sách chỉ đọc danh sách quá hạn; kho ảnh bìa sách chỉ đọc cho web</td></tr>
<tr><td>Cửa hàng nhỏ</td><td>nơi nhận thông báo thanh toán: khoá cổng thanh toán chỉ nằm trong Key Vault, chỉ ứng dụng đó đọc</td></tr>
<tr><td>Nộp bài và chấm điểm</td><td>bộ chấm tự động có danh tính riêng, chỉ ghi vào nơi lưu kết quả, chỉ đọc bài của đợt chấm hiện tại</td></tr>
<tr><td>Đồ án SWP391 của nhóm / đề tài tự chọn</td><td>tự liệt kê; hỏi nhóm trước khi ghi bất cứ thứ gì vào kho</td></tr>
</tbody>
</table>
<p>Role không có trong <code>identity-plan.json</code> (ví dụ role đọc blob của Storage) thì bộ kiểm báo "chưa có trong identity-plan.json": bạn tự thêm định nghĩa vào mục <code>roles</code>, lấy <code>actions</code>, <code>dataActions</code> từ trang role của Azure hoặc từ <code>az role definition list --name "&lt;tên role&gt;"</code> (lệnh này cho người học, chưa chạy ở máy soạn). Đây là thẻ chưa hoàn thành, điền vào chỗ trống:</p>
<pre><code class="language-yaml">topic: LabFlow
mfa: none
testAccounts: none
adminGroup: ""
groups: []
assignments: []
workloads: []
cleanup: ""</code></pre>
<p>Một bản đã điền để thấy hình dạng. Lưu thành <code>moc2.example.yml</code>. Tên trong đó là giả — đừng chép nguyên vào thẻ của bạn:</p>
<pre><code class="language-yaml">topic: LabFlow
mfa: security-defaults
testAccounts: none
adminGroup: grp-labflow-admins
groups:
  - { name: grp-labflow-admins, purpose: keeps Owner on the subscription, members: 1 }
  - { name: grp-labflow-dev, purpose: the developers who deploy to dev, members: 3 }
  - { name: grp-labflow-viewers, purpose: teacher and guests who only look, members: 2 }
assignments:
  - { who: grp-labflow-admins, type: Group, role: Owner, level: sub, scope: sub-labflow, why: only this group may grant roles }
  - { who: grp-labflow-dev, type: Group, role: Contributor, level: rg, scope: rg-labflow-dev-sea, why: devs deploy to the dev group and nowhere else }
  - { who: grp-labflow-viewers, type: Group, role: Reader, level: rg, scope: rg-labflow-dev-sea, why: viewers look but never change }
  - { who: app-labflow-dev, type: ServicePrincipal, role: Key Vault Secrets User, level: resource, scope: kv-labflow-dev, why: the app reads its own secrets, only in its own vault }
  - { who: pipeline-labflow, type: ServicePrincipal, role: LabFlow Deployer (custom), level: resource, scope: app-labflow-dev, why: the pipeline deploys to one app and cannot delete it }
workloads:
  - { name: app-labflow-dev, runsIn: azure, credential: managed-identity, touches: key-vault }
  - { name: pipeline-labflow, runsIn: azure-devops, credential: federated, touches: app-service }
cleanup: az group delete --name rg-labflow-dev-sea ; az ad group delete --group grp-labflow-dev</code></pre>
<p>Bộ kiểm <code>check-moc2.mjs</code> (quy ước của khoá, không phải công cụ Azure). Nó đọc thẻ bằng <code>js-yaml</code>, kiểm cấu trúc, rồi dựng một "kế hoạch tổng hợp" từ thẻ và đưa cho <code>planProblems</code> của bạn:</p>
<pre><code class="language-javascript">import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

// usage: node check-moc2.mjs [card] [access file]
const [cardFile = 'moc2.yml', file = './access.mjs'] = process.argv.slice(2);
const { planProblems, roleAllows } = await import(pathToFileURL(resolve(file)));
const base = JSON.parse(readFileSync(new URL('./identity-plan.json', import.meta.url), 'utf8'));
const text = readFileSync(cardFile, 'utf8');
const card = yaml.load(text);
const errors = [];
const need = (ok, message) =&gt; { if (!ok) errors.push(message); };

// 1. how people sign in
need(['security-defaults', 'conditional-access'].includes(card.mfa), 'mfa: ghi security-defaults hoặc conditional-access (hiện: ' + card.mfa + ')');
need(card.testAccounts === 'none' || (Array.isArray(card.testAccounts) &amp;&amp; card.testAccounts.every((t) =&gt; t.expires)), 'testAccounts: ghi none, hoặc mỗi tài khoản thử nghiệm có ngày hết hạn expires');

// 2. groups
const groups = card.groups ?? [];
need(groups.length &gt;= 3, 'groups: cần ít nhất 3 nhóm (có ' + groups.length + ')');
for (const g of groups) {
  need(String(g.purpose ?? '').trim().length &gt;= 15, 'nhóm ' + g.name + ': purpose quá ngắn');
  need(Number.isInteger(g.members) &amp;&amp; g.members &gt;= 1, 'nhóm ' + g.name + ': members là số nguyên &gt;= 1 (chỉ đếm, không ghi tên người)');
}
const admin = groups.find((g) =&gt; g.name === card.adminGroup);
need(Boolean(admin), 'adminGroup: phải là tên một nhóm đã khai trong groups');
need(!admin || admin.members &lt;= 3, 'adminGroup: tối đa 3 thành viên (khuyến nghị trang best-practices của Azure RBAC)');

// 3. assignments and workloads
const workloads = card.workloads ?? [];
const names = new Set([...groups.map((g) =&gt; g.name), ...workloads.map((w) =&gt; w.name)]);
const assignments = card.assignments ?? [];
need(assignments.length &gt;= 4, 'assignments: cần ít nhất 4 gán quyền (có ' + assignments.length + ')');
for (const a of assignments) {
  need(base.roles[a.role], 'gán quyền của ' + a.who + ': role "' + a.role + '" chưa có trong identity-plan.json');
  need(['sub', 'rg', 'resource'].includes(a.level), 'gán quyền của ' + a.who + ': level phải là sub, rg hoặc resource');
  need(names.has(a.who), 'gán quyền: ' + a.who + ' chưa khai là nhóm hoặc workload');
  need(String(a.why ?? '').trim().length &gt;= 20, 'gán quyền của ' + a.who + ': why quá ngắn');
}
for (const w of workloads) {
  need(['managed-identity', 'federated'].includes(w.credential), 'workload ' + w.name + ': credential phải là managed-identity hoặc federated, không bí mật dài hạn');
  if (w.touches === 'key-vault') {
    const ok = assignments.some((a) =&gt; a.who === w.name &amp;&amp; a.level === 'resource' &amp;&amp; base.roles[a.role]
      &amp;&amp; roleAllows(base.roles[a.role], 'Microsoft.KeyVault/vaults/secrets/getSecret/action', 'data'));
    need(ok, 'workload ' + w.name + ': chạm Key Vault nhưng chưa có role đọc bí mật (data plane) ở phạm vi tài nguyên');
  }
}

// 4. reuse the Part A rules on the card
const S = '/subscriptions/00000000-0000-0000-0000-000000000000';
const scopeOf = (a) =&gt; (a.level === 'sub' ? S : a.level === 'rg' ? S + '/resourceGroups/' + a.scope : S + '/resourceGroups/rg-x/providers/Microsoft.Fake/things/' + a.scope);
const plan = {
  adminGroup: card.adminGroup, scopes: {}, roles: base.roles, groups: {}, accounts: [], workloads,
  assignments: assignments.filter((a) =&gt; base.roles[a.role]).map((a, i) =&gt; ({ id: 'c' + (i + 1), who: a.who, type: a.type, role: a.role, scope: scopeOf(a) })),
};
for (const p of planProblems(plan)) errors.push('luật Phần A [' + p.code + '] ' + p.subject + ': ' + p.text);

// 5. cleanup and privacy
need(/az group delete/.test(card.cleanup ?? '') &amp;&amp; /az ad group delete/.test(card.cleanup ?? ''), 'cleanup: ghi cả az group delete và az ad group delete (nhóm Entra không nằm trong resource group)');
need(!/[&#92;w.+-]+@[&#92;w-]+&#92;.&#92;w+/.test(text), 'tệp chứa địa chỉ email: bỏ ra khỏi repo');
need(!/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.test(text), 'tệp chứa GUID: bỏ ra khỏi repo');

console.log('kiểm ' + cardFile);
for (const e of errors) console.log('  - ' + e);
console.log(errors.length ? 'CHƯA ĐẠT: ' + errors.length + ' lỗi' : 'ĐẠT');
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>Thẻ trống thì phải đỏ (chạy thật):</p>
<pre><code class="language-bash">node check-moc2.mjs moc2.yml ./access.mjs</code></pre>
<div class="out">kiểm moc2.yml
  - mfa: ghi security-defaults hoặc conditional-access (hiện: none)
  - groups: cần ít nhất 3 nhóm (có 0)
  - adminGroup: phải là tên một nhóm đã khai trong groups
  - assignments: cần ít nhất 4 gán quyền (có 0)
  - cleanup: ghi cả az group delete và az ad group delete (nhóm Entra không nằm trong resource group)
CHƯA ĐẠT: 5 lỗi
exit 1</div>
<p>Thẻ mẫu qua khi Phần A đã đúng (chạy với tệp lời giải), và vẫn đỏ nếu bạn nộp thẻ đẹp trên bộ hàm chưa sửa (chạy với bản khởi đầu): đó là lý do Mốc 2 không "gian lận" được bằng cách chỉ điền YAML:</p>
<div class="out">kiểm moc2.example.yml
ĐẠT
exit 0</div>
<div class="out">kiểm moc2.example.yml
  - workload app-labflow-dev: chạm Key Vault nhưng chưa có role đọc bí mật (data plane) ở phạm vi tài nguyên
CHƯA ĐẠT: 1 lỗi
exit 1</div>
<p>Cuối cùng là một thẻ có ba lỗi thật hay gặp: ai đó gán thẳng role cho một người "cho kịp tối thứ Sáu", pipeline được nâng lên Owner "cho đỡ lỗi quyền", và ứng dụng chạy trong Azure quay lại dùng bí mật. Tôi sửa ba chỗ này bằng tay trên bản sao của thẻ mẫu; bộ kiểm bắt cả ba (chạy thật; đường dẫn dài trong dòng thứ tư là đường dẫn tổng hợp bộ kiểm tự dựng):</p>
<div class="out">kiểm moc2.bad.yml
  - gán quyền: binh chưa khai là nhóm hoặc workload
  - workload app-labflow-dev: credential phải là managed-identity hoặc federated, không bí mật dài hạn
  - luật Phần A [USER_DIRECT] c6: binh has Contributor directly: use a group
  - luật Phần A [WORKLOAD_TOO_BROAD] c5: pipeline-labflow holds Owner at /subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-x/providers/Microsoft.Fake/things/app-labflow-dev
  - luật Phần A [SECRET_IN_AZURE] app-labflow-dev: app-labflow-dev runs in Azure but keeps a secret: use a managed identity
CHƯA ĐẠT: 5 lỗi</div>

<h3>Phần C — để pipeline chấm lại</h3>
<p>Xanh trên máy bạn chưa đủ: người khác cũng phải lặp lại được. <code>azure-pipelines.yml</code> dưới đây <em>thay</em> tệp của lab 1.6 và thêm hai bước cuối (tám bước, theo đúng thứ tự):</p>
<pre><code class="language-yaml">trigger:
  branches:
    include: [main]

pool:
  vmImage: ubuntu-24.04

steps:
  - task: UseNode@1
    inputs:
      version: '22.x'
  - script: npm ci
    displayName: Install js-yaml from the lock file
  - script: node check.mjs ./audit.mjs
    displayName: Lab 0 rules
  - script: node check-moc0.mjs moc0.yml
    displayName: Milestone 0 card
  - script: node check-foundation.mjs ./foundation.mjs
    displayName: Lab 1 rules
  - script: node check-moc1.mjs moc1.yml
    displayName: Milestone 1 card
  - script: node check-access.mjs ./access.mjs
    displayName: Lab 2 rules
  - script: node check-moc2.mjs moc2.yml
    displayName: Milestone 2 card</code></pre>
<p>Đọc lại bằng js-yaml để chắc thụt lề đúng (chạy thật):</p>
<div class="out">top-level keys: trigger, pool, steps
branches: main | image: ubuntu-24.04
step 1: UseNode@1
step 2: npm ci  (Install js-yaml from the lock file)
step 3: node check.mjs ./audit.mjs  (Lab 0 rules)
step 4: node check-moc0.mjs moc0.yml  (Milestone 0 card)
step 5: node check-foundation.mjs ./foundation.mjs  (Lab 1 rules)
step 6: node check-moc1.mjs moc1.yml  (Milestone 1 card)
step 7: node check-access.mjs ./access.mjs  (Lab 2 rules)
step 8: node check-moc2.mjs moc2.yml  (Milestone 2 card)</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">push main</span><span class="lz-t">Trigger</span><span class="lz-d">Đẩy lên <code>main</code> thì pipeline chạy.</span></div>
  <div class="lz-step"><span class="lz-k">agent</span><span class="lz-t">Node 22 + npm ci</span><span class="lz-d">Một máy sạch, chỉ có những gì trong kho.</span></div>
  <div class="lz-step"><span class="lz-k">cửa 1–4</span><span class="lz-t">Lab 0 và Lab 1</span><span class="lz-d">Bốn bộ kiểm cũ chạy lại, như tuần trước.</span></div>
  <div class="lz-step"><span class="lz-k">cửa 5–6</span><span class="lz-t">Lab 2</span><span class="lz-d">Bộ kiểm quyền và thẻ Mốc 2. Mã thoát khác 0 làm cả lượt chạy đỏ.</span></div>
</div>
<pre><code class="language-bash"># từ thư mục azure-lab, sau khi cả hai bộ kiểm mới đã đạt trên máy bạn
cp access.mjs identity-plan.json check-access.mjs check-moc2.mjs moc2.yml azure-pipelines.yml LabFlow/
printf 'assignments.raw.json&#92;n' &gt;&gt; LabFlow/.gitignore
git -C LabFlow add .
git -C LabFlow status          # đọc danh sách trước khi commit: không có assignments.raw.json
git -C LabFlow commit -m "feat: milestone 2 identity checks"
git -C LabFlow push</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> <code>git status</code> không liệt kê <code>assignments.raw.json</code>; push khởi động một lượt pipeline với tám bước theo đúng thứ tự trên. Nếu nhận thông báo thiếu parallel job (việc chạy song song chưa được cấp cho tổ chức), đó là chuyện cấp phát agent đã nói ở bài 0.1: vẫn chạy hai bộ kiểm trên máy và ghi lý do vào thẻ như các lab trước. <strong>Đạt khi:</strong> lượt chạy xanh, hoặc cả hai bộ kiểm trên máy thoát với 0 và thẻ trong kho nêu lý do thật.</p></div>

<h3>Dọn dẹp và đóng Mốc 2</h3>
<p>Lưu <code>lab-2-down.sh</code> (<code>chmod +x</code>). Nó xoá cả resource group lẫn nhóm Entra:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 2 cleanup. Usage: ./lab-2-down.sh &lt;the same suffix&gt;
set -euo pipefail
suffix="&#36;{1:?usage: ./lab-2-down.sh &lt;suffix&gt;}"
rg="rg-labflow-f2-$suffix"
grp="labflow-f2-readers-$suffix"

# one command removes the group, the identity, the vault and the role assignments scoped inside the group
az group delete --name "$rg" --yes --no-wait
# the Entra group lives in the TENANT, not in the resource group: delete it separately
az ad group delete --group "$grp"
# the local export is a leftover too (it lists real principal ids): remove it
rm -f assignments.raw.json
echo "The vault is only soft-deleted: it stays in the deleted list and its name stays reserved."
echo "See it (after the group delete finishes): az keyvault list-deleted -o table"
echo "Free the name now:  az keyvault purge --name kv-lf-f2-$suffix --location southeastasia   (fails if purge protection is on)"
echo "Or just use a NEW suffix next time."
echo "Check later: az group exists --name $rg   (false = gone)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> sau <code>./lab-2-down.sh cuong01</code>, lệnh <code>az group exists --name rg-labflow-f2-cuong01</code> in <code>false</code> (xoá nhóm chạy nền nên có thể phải đợi một lúc và chạy lại), và <code>az ad group list --display-name labflow-f2-readers-cuong01 -o table</code> không còn dòng nào. Vault xoá mềm vẫn nằm trong <code>az keyvault list-deleted -o table</code> là điều <em>bình thường</em> (sau khi lệnh xoá nhóm chạy xong); nó biến mất sau khi purge, hoặc khi hết thời hạn lưu giữ. Script cũng xoá luôn tệp cục bộ <code>assignments.raw.json</code>. Vào Cost Management xem lại: hoá đơn tạm tính không có khoản lạ. <strong>Đạt khi:</strong> hai lệnh kiểm đầu cho kết quả như vậy, <code>ls assignments.raw.json</code> báo tệp không tồn tại, <code>az keyvault list-deleted -o table</code> hoặc còn vault của bạn (đã xoá mềm, không sao) hoặc không còn gì sau khi bạn purge, và <code>moc2.yml</code> trong kho có dòng <code>cleanup</code> đúng lệnh bạn vừa chạy.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xoá resource group" không xoá nhóm Entra, và Key Vault chưa mất hẳn.</strong> Nhóm Entra, người dùng, đăng ký ứng dụng là đối tượng của <em>tenant</em> (toà nhà), không nằm trong resource group (thùng đồ của dự án). Quên lệnh <code>az ad group delete</code> thì nhóm mồ côi ở lại, và nếu nhóm đó từng giữ quyền ở nơi khác thì quyền vẫn còn. Còn Key Vault: <em>soft-delete</em> (xoá mềm) hiện luôn bật và không tắt được, nên vault vừa xoá vẫn được giữ (khôi phục được) hết thời hạn lưu giữ và tên của nó vẫn bị chiếm; chạy lại lab với đúng hậu tố cũ sẽ báo tên đã tồn tại hoặc đang ở trạng thái đã xoá. Cách xử lý: (1) xem vault đang bị giữ bằng <code>az keyvault list-deleted -o table</code> (lệnh xoá chạy nền nên vault có thể hiện sau vài phút); (2) nếu thật sự muốn lấy lại tên, xoá hẳn bằng <code>az keyvault purge --name kv-lf-f2-cuong01 --location southeastasia</code> — chỉ làm được khi vault không bật <em>purge protection</em> (chống xoá vĩnh viễn) và không hoàn tác được; lab này không bật purge protection; (3) hoặc đơn giản là mỗi lần dùng một hậu tố mới. Đọc trang tài liệu <a href="https://learn.microsoft.com/en-us/azure/key-vault/" target="_blank" rel="noopener">Key Vault</a> mục soft-delete trước khi purge thứ gì không phải đồ bỏ.</p></div>

<h3>Bảng chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách kiểm</th></tr></thead>
<tbody>
<tr><td>Yêu cầu 1–2: <code>coversScope</code>, <code>roleAllows</code> đúng cả chiều "được" lẫn "không được" (đoạn đường dẫn, hoa thường, <code>notActions</code>, hai mặt phẳng)</td><td>1,5</td><td>mười hai phép thử đầu của <code>check-access.mjs</code> xanh</td></tr>
<tr><td>Yêu cầu 3: <code>grants</code> đi qua nhóm, trả đúng id</td><td>1,5</td><td>năm phép thử "grants" xanh</td></tr>
<tr><td>Yêu cầu 4: <code>planProblems</code> bắt đủ sáu mã, không báo nhầm</td><td>2</td><td>phép thử "exactly 7 findings" xanh</td></tr>
<tr><td>Yêu cầu 5–6: <code>unusedAssignments</code>, <code>whatIfRemove</code></td><td>1,5</td><td>bốn phép thử cuối xanh</td></tr>
<tr><td>Phần B: danh tính + vault + nhóm thật, <code>audit-real-access.mjs</code> chạy được trên tệp thật, không commit <code>assignments.raw.json</code></td><td>1</td><td>mô tả trong thẻ + <code>git status</code></td></tr>
<tr><td>Mốc 2: <code>moc2.yml</code> của đề tài bạn qua <code>check-moc2.mjs</code>; mỗi dòng <code>why</code> nói được lý do thật</td><td>2</td><td>"ĐẠT" + mentor đọc ba dòng <code>why</code></td></tr>
<tr><td>Dọn đủ (nhóm tài nguyên và nhóm Entra) và pipeline hoặc lý do ghi rõ</td><td>0,5</td><td>hai lệnh kiểm ở trên</td></tr>
</tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm mã <code>GUEST_CAN_WRITE</code> vào <code>planProblems</code>: tài khoản <code>kind: "guest"</code> (người ngoài tổ chức) mà qua bất kỳ gán quyền nào có hành động không kết thúc bằng <code>/read</code>. Sửa <code>identity-plan.json</code> để thêm một khách giữ Contributor, viết phép thử cho nó, rồi chạy lại cả hai chiều.</li>
<li>Dạy bộ kiểm về management group: thêm trường <code>parents</code> vào kế hoạch (cây cha–con như bài 2.2) và viết <code>coversScope</code> mới đi theo cây thay vì theo tiền tố. Giữ phép thử cũ xanh.</li>
<li>Viết một role tuỳ chỉnh "LabFlow Dev" gồm <code>actions: ["*"]</code> và <code>notActions</code> có thêm <code>Microsoft.Web/sites/delete</code>; đưa nó vào <code>roles</code>, thêm một nhu cầu <code>deny</code> và chứng minh bằng <code>whatIfRemove</code> rằng đổi Contributor của nhóm dev sang role này sửa được một nhu cầu mà không làm hỏng nhu cầu nào.</li>
</ul>

<h3>So với cuongthai.com — và khi nào chưa cần thứ này</h3>
<p>Ở cuongthai.com, "ai được làm gì" hiện được trả lời bằng ít lớp hơn nhiều: bí mật nằm trong tệp <code>.env</code> trên VPS, và việc deploy là chạy script <code>deploy-nha.sh</code> từ máy nhà. Một cửa vào, một người giữ chìa — gần như một "Owner" duy nhất, và với một người vận hành thì điều đó hợp lý: không ai cần thẻ riêng. Chuyện xảy ra ngày 10/10/2026 cho thấy giới hạn của cách này: chạy test ở máy cá nhân với khoá R2 thật khiến rác test nằm trên bucket production và một lượt chạy tự động gửi email báo cáo thật ra ngoài. Cách sửa của cuongthai.com là "hộp cát" (sandbox) bằng mã: khi không phải production thì lưu trữ và email tự chuyển sang chế độ an toàn. Đó là một lớp bảo vệ nằm <em>trong ứng dụng</em>. RBAC làm điều tương tự ở <em>tầng nền</em>: danh tính của môi trường dev đơn giản là không có quyền chạm tài nguyên prod, dù mã có sai.</p>
<p>Khi nào chưa cần: một người, một VPS, một tệp <code>.env</code> thì Entra ID và RBAC là thừa; thứ đáng làm là khoá SSH tốt, sao lưu và giữ bí mật ra khỏi kho mã. Khi nào đáng dùng: có từ hai người trở lên với việc khác nhau (dev, người xem, pipeline), khách hàng đòi dấu vết "ai đã làm gì", hoặc bí mật cần xoay vòng mà không muốn nhắn nhau qua chat. Đó chính là thế giới của dự án outsourcing — nên bạn học cách đọc và kiểm kế hoạch quyền ngay từ lúc còn thực tập.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Quyền gán cho nhóm, không gán cho từng người.</strong> Người vào/ra đội chỉ đổi thành viên nhóm; bảng gán quyền không phải sửa. Đó là lý do <code>USER_DIRECT</code> là luật đầu tiên.</li>
<li><strong>Intern thường nhận Reader hoặc Contributor ở <em>một resource group</em> của tenant khách hàng</strong>, không phải Owner ở subscription. Tuần đầu, việc hữu ích là tự kiểm quyền của mình (<code>az role assignment list --assignee &lt;tài khoản của bạn&gt; --all -o table</code>, lệnh cho người học) và hỏi lead qua work item khi thiếu, thay vì xin quyền rộng.</li>
<li><strong>Máy dùng danh tính, không dùng bí mật.</strong> Ứng dụng trên Azure dùng managed identity; pipeline dùng service connection với workload identity federation (bài 9). <code>SECRET_IN_AZURE</code> là kiểu luật mà đội DevSecOps đặt thành cổng kiểm.</li>
<li><strong>Role dữ liệu tách khỏi role quản trị.</strong> Người triển khai ứng dụng không nên đọc được giá trị bí mật của production; người đọc bí mật là danh tính của ứng dụng.</li>
<li><strong>Quyền nâng cao có điều kiện và có hạn.</strong> Với quyền cao như Owner, tổ chức lớn dùng Privileged Identity Management (PIM) để cấp tạm thời khi cần. Lab này chưa mô phỏng PIM; xem trang best-practices của Azure RBAC.</li>
<li><strong>Khách hàng outsourcing hay hỏi bằng chứng truy vết.</strong> Một tệp kế hoạch quyền nằm trong kho, đi qua pull request và được pipeline kiểm, chính là loại bằng chứng đó.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern) "Một người có Contributor ở resource group. Họ cấp được quyền cho bạn không? Họ đọc được giá trị bí mật trong Key Vault chế độ RBAC không?"</strong><br>Mẫu trả lời: Không cấp được: role Contributor có <code>notActions</code> loại các thao tác ghi gán quyền. Không đọc được giá trị bí mật: đọc nội dung là hành động <em>dữ liệu</em>, cần một role dữ liệu như Key Vault Secrets User; Contributor chỉ có quyền điều khiển. Đào sâu: "Vì sao Owner cũng không đọc trực tiếp?" — vì Owner cũng thiếu <code>dataActions</code>; nhưng Owner có thể <em>tự gán</em> role dữ liệu cho mình, nên trong thực tế "không đọc trực tiếp" không phải là rào chắn nếu Owner không được kiểm soát. Lỗi hay gặp: nói "Owner làm được mọi thứ" và quên hai mặt phẳng; hoặc nói "notActions là lệnh cấm", trong khi chỉ là "không cấp qua role này" — nếu một role khác cấp, quyền vẫn có.</li>
<li><strong>(Fresher) "Pipeline cần deploy lên Azure. Làm sao không phải lưu bí mật trong pipeline?"</strong><br>Mẫu: dùng service connection kiểu workload identity federation: pipeline xin token ngắn hạn từ Azure DevOps, Entra ID đã được khai trước là tin nguồn phát và danh tính đó, nên đổi lấy token truy cập Azure; không có khoá dài hạn để lộ hay hết hạn. Đào sâu: "Ai sửa được file pipeline thì sao?" — người chạy được pipeline dùng service connection ấy sẽ nhận quyền ấy, nên gán quyền cho connection ở <em>resource group</em> cần thiết, và bảo vệ nhánh, bắt duyệt trước khi deploy production. Lỗi hay gặp: nghĩ "federation = pipeline không cần quyền gì" (vẫn cần role assignment cho danh tính đó).</li>
<li><strong>(1–2 năm) "Bạn nhận một tenant người trước để lại. Tuần đầu bạn kiểm gì và gỡ gì trước?"</strong><br>Mẫu: liệt kê gán quyền ở subscription; tìm người gán thẳng, Owner thừa, service principal quyền rộng hoặc giữ bí mật cũ, tài khoản thử nghiệm không MFA, quyền không ai dùng (loại kiểm giống <code>planProblems</code> và <code>unusedAssignments</code>). Gỡ từng cái, có thử trước (what-if) và biết cách tạo lại gán quyền. Đào sâu: "Làm sao biết một quyền không ai dùng?" — nhìn nhật ký hoạt động và nhật ký đăng nhập trong một khoảng thời gian đủ dài, hỏi chủ dịch vụ; một lab như bài này chỉ có "nhu cầu khai báo", đời thật phải kiểm chứng bằng log. Lỗi hay gặp: gỡ hàng loạt vào chiều thứ Sáu mà không có kế hoạch hoàn tác.</li>
<li><strong>(3+ năm) "Thiết kế phân quyền cho 20 đội, mỗi đội ba môi trường, sao cho không ai tự nâng quyền cho mình."</strong><br>Mẫu: nhóm Entra theo đội và môi trường; role gán ở resource group của đội, prod chỉ cho pipeline và nhóm trực; role tuỳ chỉnh không chứa quyền ghi gán quyền; chỉ một nhóm quản trị nhỏ giữ Owner/User Access Administrator, dùng PIM; Azure Policy và management group đặt hàng rào chung; kiểm kê định kỳ bằng chương trình như bộ kiểm của bài này. Đào sâu: "Vì sao không cho mọi dev Contributor ở subscription?" — phạm vi ảnh hưởng (blast radius) quá lớn: một thông tin đăng nhập bị lộ là lộ cả subscription. Lỗi hay gặp: một role to cho tiện, rồi dựa vào "đội sẽ tự giác".</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><code>access.solution.mjs</code> — cùng tên export với <code>access.mjs</code>, nên <code>check-access.mjs ./access.solution.mjs</code> chạy được. Đây chỉ là <em>một</em> cách làm; cách của bạn khác mà qua đủ phép thử vẫn đúng:</p>
<pre><code class="language-javascript">// access.solution.mjs — reference answer. Same exports as access.mjs.
export const path = (plan, key) =&gt; plan.scopes[key] ?? key;

export function levelOf(scope) {
  const s = scope.toLowerCase().replace(/&#92;/+$/, '');
  if (/^&#92;/subscriptions&#92;/[^/]+$/.test(s)) return 'sub';
  if (/^&#92;/subscriptions&#92;/[^/]+&#92;/resourcegroups&#92;/[^/]+$/.test(s)) return 'rg';
  if (s.startsWith('/subscriptions/')) return 'resource';
  return 'other';
}

export function matches(pattern, action) {
  const re = pattern.replace(/[.+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;').replace(/&#92;*/g, '.*');
  return new RegExp('^' + re + '$', 'i').test(action);
}

// compare whole path segments, not characters
export function coversScope(assignScope, target) {
  const a = assignScope.toLowerCase().replace(/&#92;/+$/, '');
  const t = target.toLowerCase().replace(/&#92;/+$/, '');
  return t === a || t.startsWith(a + '/');
}

// actions minus notActions on the control plane; dataActions minus notDataActions on the data plane
export function roleAllows(role, action, plane) {
  const allow = (plane === 'data' ? role.dataActions : role.actions) ?? [];
  const not = (plane === 'data' ? role.notDataActions : role.notActions) ?? [];
  return allow.some((p) =&gt; matches(p, action)) &amp;&amp; !not.some((p) =&gt; matches(p, action));
}

// the principal plus every group it belongs to (no nested groups in this lab)
export function identitiesOf(plan, principal) {
  const groups = Object.entries(plan.groups ?? {}).filter(([, m]) =&gt; m.includes(principal)).map(([g]) =&gt; g);
  return [principal, ...groups];
}

export function grants(plan, principal, action, plane, target) {
  const who = identitiesOf(plan, principal);
  return plan.assignments
    .filter((a) =&gt; who.includes(a.who)
      &amp;&amp; coversScope(path(plan, a.scope), path(plan, target))
      &amp;&amp; roleAllows(plan.roles[a.role], action, plane))
    .map((a) =&gt; a.id);
}

export function planProblems(plan) {
  const out = [];
  const add = (code, subject, text) =&gt; out.push({ code, subject, text });
  const canAssign = (name) =&gt; roleAllows(plan.roles[name], 'Microsoft.Authorization/roleAssignments/write', 'control');
  const broad = (a) =&gt; ['sub', 'other'].includes(levelOf(path(plan, a.scope)));
  for (const a of plan.assignments) {
    if (a.type === 'User') add('USER_DIRECT', a.id, a.who + ' has ' + a.role + ' directly: use a group');
  }
  for (const a of plan.assignments) {
    if (canAssign(a.role) &amp;&amp; broad(a) &amp;&amp; a.who !== plan.adminGroup) add('ADMIN_TOO_BROAD', a.id, a.who + ' can grant roles at ' + a.scope + ' (' + a.role + ')');
  }
  for (const a of plan.assignments) {
    if (a.type !== 'ServicePrincipal') continue;
    if (canAssign(a.role) || (broad(a) &amp;&amp; plan.roles[a.role].actions.includes('*'))) add('WORKLOAD_TOO_BROAD', a.id, a.who + ' holds ' + a.role + ' at ' + a.scope);
  }
  for (const acc of plan.accounts ?? []) {
    const mine = plan.assignments.filter((a) =&gt; identitiesOf(plan, acc.name).includes(a.who));
    if (acc.kind === 'test' &amp;&amp; mine.length) add('TEST_ACCOUNT_HAS_ROLE', acc.name, 'test account holds ' + mine.map((a) =&gt; a.id).join(','));
    if (!acc.mfa) add('NO_MFA', acc.name, acc.name + ' has no MFA');
  }
  for (const w of plan.workloads ?? []) {
    if (w.runsIn === 'azure' &amp;&amp; w.credential === 'secret') add('SECRET_IN_AZURE', w.name, w.name + ' runs in Azure but keeps a secret: use a managed identity');
  }
  return out;
}

export function needsReport(plan) {
  return plan.needs.map((n) =&gt; {
    const by = grants(plan, n.who, n.action, n.plane, n.scope);
    return { id: n.id, who: n.who, expect: n.expect, by, ok: (by.length &gt; 0) === (n.expect === 'allow') };
  });
}

export function unusedAssignments(plan) {
  const used = new Set();
  for (const n of plan.needs.filter((x) =&gt; x.expect === 'allow')) for (const id of grants(plan, n.who, n.action, n.plane, n.scope)) used.add(id);
  return plan.assignments.filter((a) =&gt; !used.has(a.id)).map((a) =&gt; a.id);
}

export function whatIfRemove(plan, id) {
  const before = needsReport(plan);
  const after = needsReport({ ...plan, assignments: plan.assignments.filter((a) =&gt; a.id !== id) });
  const pick = (f) =&gt; before.filter((b, i) =&gt; f(b, after[i])).map((b) =&gt; b.id);
  return { brokenNeeds: pick((b, a) =&gt; b.ok &amp;&amp; !a.ok), fixedViolations: pick((b, a) =&gt; !b.ok &amp;&amp; a.ok) };
}</code></pre>
<p>Ba chỗ đáng nhìn kỹ. <code>coversScope</code> so <code>t === a || t.startsWith(a + '/')</code>: chính cái dấu <code>/</code> đó diệt lỗi "-old". <code>roleAllows</code> trừ <code>notActions</code> ở mỗi mặt phẳng riêng: lối tắt ở bản khởi đầu mắc cả hai lỗi ở câu 2 và 3 của phần bẫy. <code>whatIfRemove</code> không sửa dữ liệu thật: nó dựng một kế hoạch mới bằng <code>{ ...plan, assignments: ... }</code> rồi so hai bản báo cáo, đúng tinh thần "xem trước khi xoá".</p>
<p>Chạy bộ kiểm với bản lời giải (chạy thật):</p>
<pre><code class="language-bash">node check-access.mjs ./access.solution.mjs</code></pre>
<div class="out">PASS scope: subscription covers its resource group
PASS scope: resource group covers a resource inside it
PASS scope: rg-labflow-dev-sea does NOT cover rg-labflow-dev-sea-old
PASS scope: a child does not cover its parent
PASS scope: IDs compare without regard to case
PASS role: Reader allows a read
PASS role: Reader does not allow a write
PASS role: Contributor allows a write
PASS role: Contributor cannot write role assignments (notActions)
PASS role: Owner can write role assignments
PASS role: Owner cannot read a secret value (data plane)
PASS role: Key Vault Secrets User reads a secret value (data plane)
PASS grants: a group member writes the dev app through the group
PASS grants: the same member cannot write the prod app
PASS grants: a rule on rg-labflow-dev-sea does not reach the app in the -old group
PASS grants: the app identity reads its secret through a5 only
PASS grants: an Owner has no data-plane access to prod secrets
PASS problems: USER_DIRECT finds a4 and a10 only
PASS problems: ADMIN_TOO_BROAD finds a4 (not the admin group a1)
PASS problems: WORKLOAD_TOO_BROAD finds a6 only
PASS problems: the test account holds a role through a group
PASS problems: NO_MFA finds test-legacy
PASS problems: SECRET_IN_AZURE finds report-job
PASS problems: exactly 7 findings, no false alarms
PASS unused: a4, a8 and a10 serve no need
PASS what-if: removing a5 breaks need n3
PASS what-if: removing a6 breaks nothing and fixes n7
PASS what-if: removing a2 breaks n1 and fixes n10
28/28 passed
exit 0</div>
<p>Và báo cáo trên kế hoạch có lỗi (mô phỏng — dòng đầu nói rõ). Đọc ba cụm: "7 phát hiện", hai nhu cầu <em>vi phạm</em> (<code>n7</code>: pipeline xoá được ứng dụng production; <code>n10</code>: tài khoản thử nghiệm ghi được vào dev), và danh sách gán quyền không ai cần:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo trang role-based-access-control/overview và role-definitions: quyền cộng dồn, kế thừa theo đường dẫn, actions trừ notActions
Bỏ qua: deny assignment, điều kiện (ABAC), nhóm lồng nhau, PIM, độ trễ lan truyền, management group

== Phát hiện trong kế hoạch
[USER_DIRECT] a4: binh has Owner directly: use a group
[USER_DIRECT] a10: chi has Reader directly: use a group
[ADMIN_TOO_BROAD] a4: binh can grant roles at sub (Owner)
[WORKLOAD_TOO_BROAD] a6: pipeline-labflow holds Contributor at sub
[TEST_ACCOUNT_HAS_ROLE] test-legacy: test account holds a2
[NO_MFA] test-legacy: test-legacy has no MFA
[SECRET_IN_AZURE] report-job: report-job runs in Azure but keeps a secret: use a managed identity
7 phát hiện

== Nhu cầu: kế hoạch cho phép đúng cái cần, chặn đúng cái cấm?
OK        n1  an               đáng lẽ allow   được cấp bởi a2
OK        n2  chi              đáng lẽ allow   được cấp bởi a3
OK        n3  app-labflow-dev  đáng lẽ allow   được cấp bởi a5
OK        n4  pipeline-labflow đáng lẽ allow   được cấp bởi a6,a9
OK        n5  report-job       đáng lẽ allow   được cấp bởi a7
OK        n6  an               đáng lẽ deny    không ai cấp
VI PHẠM   n7  pipeline-labflow đáng lẽ deny    được cấp bởi a6
OK        n8  an               đáng lẽ deny    không ai cấp
OK        n9  cuong            đáng lẽ deny    không ai cấp
VI PHẠM   n10 test-legacy      đáng lẽ deny    được cấp bởi a2
OK        n11 app-labflow-dev  đáng lẽ deny    không ai cấp
OK        n12 cuong            đáng lẽ allow   được cấp bởi a1
2 nhu cầu vi phạm

== Gán quyền không phục vụ nhu cầu nào
a4, a8, a10

== Nếu gỡ thử một gán quyền
gỡ a2 -&gt; hỏng: [n1]  được sửa: [n10]
gỡ a5 -&gt; hỏng: [n3]  được sửa: []
gỡ a6 -&gt; hỏng: []  được sửa: [n7]</div>
<p>Cuối cùng là bản kế hoạch đã sửa: gỡ <code>a4</code>, <code>a6</code>, <code>a8</code>, <code>a10</code>, đưa <code>test-legacy</code> ra khỏi nhóm dev và xoá hẳn tài khoản đó, đổi <code>report-job</code> sang <code>managed-identity</code>. Đọc lại thấy: không phát hiện nào, không nhu cầu vi phạm, không quyền thừa (dòng đầu giống lần trước nên cắt đi):</p>
<div class="out">…
== Phát hiện trong kế hoạch
0 phát hiện

== Nhu cầu: kế hoạch cho phép đúng cái cần, chặn đúng cái cấm?
OK        n1  an               đáng lẽ allow   được cấp bởi a2
OK        n2  chi              đáng lẽ allow   được cấp bởi a3
OK        n3  app-labflow-dev  đáng lẽ allow   được cấp bởi a5
OK        n4  pipeline-labflow đáng lẽ allow   được cấp bởi a9
OK        n5  report-job       đáng lẽ allow   được cấp bởi a7
OK        n6  an               đáng lẽ deny    không ai cấp
OK        n7  pipeline-labflow đáng lẽ deny    không ai cấp
OK        n8  an               đáng lẽ deny    không ai cấp
OK        n9  cuong            đáng lẽ deny    không ai cấp
OK        n10 test-legacy      đáng lẽ deny    không ai cấp
OK        n11 app-labflow-dev  đáng lẽ deny    không ai cấp
OK        n12 cuong            đáng lẽ allow   được cấp bởi a1
0 nhu cầu vi phạm

== Gán quyền không phục vụ nhu cầu nào
(không có)
…</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node check-access.mjs ./access.mjs</code> trên bản khởi đầu và ghi lại số phép thử xanh (như phần trên: 10/28).</li>
<li>Sửa <code>coversScope</code> theo đoạn đường dẫn rồi chạy lại. Phép thử nào chuyển xanh? Dự đoán trước, rồi đối chiếu.</li>
<li>Sửa nốt năm hàm còn lại cho tới khi bộ kiểm báo 28/28. Chạy <code>node report-access.mjs ./access.mjs</code> và tìm hai nhu cầu vi phạm.</li>
<li>Sửa <code>identity-plan.json</code> như bản "đã sửa" ở phần Lời giải: gỡ <code>a4</code>, <code>a6</code>, <code>a8</code>, <code>a10</code>; bỏ <code>test-legacy</code> khỏi nhóm dev và khỏi <code>accounts</code>; đổi <code>report-job</code> sang <code>managed-identity</code>. Chạy lại báo cáo.</li>
<li>Thêm một nhu cầu <code>n13</code> thuộc đề tài của bạn (ví dụ: <code>an</code> không được xoá <code>kvProd</code>: <code>action</code> là <code>Microsoft.KeyVault/vaults/delete</code>, <code>plane</code> là <code>control</code>) với <code>expect: "deny"</code> và xem báo cáo.</li>
</ol><p><strong>Đạt khi:</strong> <code>check-access.mjs</code> in <code>28/28 passed</code>, và báo cáo trên kế hoạch đã sửa in <code>0 phát hiện</code>, <code>0 nhu cầu vi phạm</code> và <code>(không có)</code> ở mục gán quyền không phục vụ nhu cầu nào.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Scope (phạm vi)</span><span class="v">Chỗ một gán quyền có hiệu lực: subscription, resource group hoặc một tài nguyên; quyền chảy xuống mọi tầng dưới.</span></div>
<div class="kv"><span class="k">Role assignment (gán quyền)</span><span class="v">Một bộ ba: ai nhận, role nào, ở scope nào.</span></div>
<div class="kv"><span class="k">Control plane / data plane (mặt phẳng điều khiển / dữ liệu)</span><span class="v">Quản lý tài nguyên so với đọc nội dung bên trong; Key Vault chế độ RBAC cần role dữ liệu để đọc giá trị bí mật.</span></div>
<div class="kv"><span class="k">notActions (hành động bị loại khỏi role)</span><span class="v">Trừ khỏi actions của <em>chính role đó</em>; không phải lệnh cấm, role khác vẫn cấp được.</span></div>
<div class="kv"><span class="k">Least privilege (quyền tối thiểu)</span><span class="v">Chỉ cấp đủ cho việc cần làm, ở scope nhỏ nhất đủ dùng.</span></div>
<div class="kv"><span class="k">Managed identity (danh tính được quản lý)</span><span class="v">Danh tính gắn tài nguyên Azure, app xin token mà không cầm khoá.</span></div>
<div class="kv"><span class="k">What-if (thử trước khi làm)</span><span class="v">Xem hậu quả của một thay đổi mà chưa thực hiện nó; ở đây là <code>whatIfRemove</code>.</span></div>
<div class="kv"><span class="k">Blast radius (phạm vi ảnh hưởng)</span><span class="v">Một danh tính bị lộ hay bị dùng sai gây hại được tới đâu; scope nhỏ thì phạm vi hẹp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kế hoạch quyền kiểm được bằng mã: ai, role nào, scope nào, và hai danh sách "phải được" và "phải bị chặn".</li>
<li>Kế thừa đi theo từng đoạn đường dẫn; so tiền tố bằng chuỗi thô làm quyền tràn sang tài nguyên không liên quan.</li>
<li>Role là actions trừ notActions, tính riêng cho mặt phẳng điều khiển và mặt phẳng dữ liệu; Owner không tự động đọc được bí mật.</li>
<li>Gán cho nhóm, không gán cho người; danh tính cho máy thì nhỏ và không giữ bí mật khi chạy trong Azure.</li>
<li>Thử gỡ trước khi gỡ: <code>whatIfRemove</code> cho biết quyền nào hỏng và lỗi nào được sửa.</li>
<li>Dọn cả hai nơi: resource group và nhóm Entra của tenant; vault bị xoá mềm vẫn nằm trong <code>az keyvault list-deleted</code> và giữ tên cho tới khi bạn purge (khi không có purge protection) hoặc hết thời hạn lưu giữ.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure RBAC — tổng quan</span><span class="lc-sub">Đọc phần về scope, cộng dồn quyền và cách Azure quyết định cho phép: nguồn của mọi luật trong bộ kiểm.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Managed identities cho tài nguyên Azure</span><span class="lc-sub">So sánh system-assigned và user-assigned, dịch vụ nào hỗ trợ; đọc trước khi chọn danh tính cho ứng dụng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/whatis" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Microsoft Entra ID là gì</span><span class="lc-sub">Nền tảng danh tính của tenant: người, nhóm, ứng dụng, MFA.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — Chapter 2 quiz (8 questions)|||2.6 — Kiểm tra chương 2 (8 câu)",
      slug: "azd-2-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "8 câu tình huống ôn Chương 2: secret hết hạn, service principal, kế thừa RBAC, NotActions, mặt phẳng dữ liệu, managed identity, sự cố Storm-0558/Midnight Blizzard và lỗi so tiền tố scope.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · Quiz</span>
<h2>You can tell who a request is, what it may do, and where a secret should not be</h2>
<p class="lead">Eight situations from Lessons 2.1 to 2.5, the kind an intern meets in the first weeks on a customer's Azure: an expired secret at night, a wrong GUID, a permission that does not flow where you expect, a 403 from Key Vault. You have 12 minutes. Read the command or message in each question before you choose, then read every explanation, including those you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what error an expired client secret gives (AADSTS7000222), and the three GUIDs of one application (client ID, app registration object ID, service principal object ID) and which one a role assignment needs.</li>
<li>I can read a role assignment as principal + role + scope, and say which way a permission flows in the tree (down, never sideways).</li>
<li>I can explain why NotActions is not a Deny, and why Azure RBAC has no Deny the way AWS IAM does.</li>
<li>I can say why the owner of a Key Vault still cannot read a secret, and the difference between control plane (Actions) and data plane (DataActions).</li>
<li>I can tell system-assigned from user-assigned managed identity, and which one survives deleting and recreating the app.</li>
<li>I can retell Storm-0558 and Midnight Blizzard using only what each source page says, and name which page says it.</li>
</ul>
<p>Unsure about a line? Reopen that lesson first: <a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">2.1 Microsoft Entra ID</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2 Azure RBAC</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3 Managed identity</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">2.4 Identity incidents</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-5-lab">2.5 Chapter lab</a>.</p>
<h3>The thread of the chapter in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">2.1</span><span class="lz-t">Who are you</span><span class="lz-d">Entra ID (the HR office) issues identities; app registration versus service principal; secrets expire.</span></div><div class="lz-step"><span class="lz-k">2.2</span><span class="lz-t">What may you do</span><span class="lz-d">Role + scope; permissions flow down and add up; no Deny; Actions versus DataActions.</span></div><div class="lz-step"><span class="lz-k">2.3</span><span class="lz-t">No key in the app</span><span class="lz-d">Managed identity asks for a token; 401 is fixed at the token, 403 at the role.</span></div><div class="lz-step"><span class="lz-k">2.4</span><span class="lz-t">When identity breaks</span><span class="lz-d">Storm-0558 and Midnight Blizzard, retold only as far as the sources go.</span></div><div class="lz-step"><span class="lz-k">2.5</span><span class="lz-t">Prove it with code</span><span class="lz-d">A checker for an access plan; inheritance by path segments, not string prefixes.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — fixing a 403 by handing out a bigger role.</strong> "Owner at the subscription so nothing can be missing" feels like a safe cure, but Owner has no data actions, and if the token ever leaks it opens everything that role allows. Before you change anything, ask three questions: who is calling (which identity, which GUID), at which scope, on which plane (control or data). Then give the narrowest role at the narrowest scope that answers all three.</p></div>
<h3>How to use your score</h3>
<p>This is a study check, not a certification exam. For each wrong answer, write one sentence saying why the option you picked is false, then redo the matching step of the lesson. At work or in an interview, "I would check the identity, the scope and the plane first" plus the command name (<code>az role assignment list</code>) beats a guess. Next comes Chapter 3, where the same identities start to sit behind networks.</p>
<p>📌 Read the official pages behind this chapter:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/whatis" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — What is Microsoft Entra ID?</span><span class="lc-sub">The official starting page for tenants, users, applications and service principals.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — What is Azure RBAC?</span><span class="lc-sub">Roles, scopes and assignments in the words of the documentation; reread it with your wrong answers in mind.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (19/01/2024)</span><span class="lc-sub">The primary source for question 7; check for yourself what it says and what it leaves to other pages.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · Kiểm tra</span>
<h2>Bạn nói được một request là ai, được làm gì, và bí mật không nên nằm ở đâu</h2>
<p class="lead">Tám tình huống rút từ các bài 2.1 đến 2.5, đúng loại chuyện một intern (thực tập sinh) gặp trong vài tuần đầu ở dự án chạy trên Azure của khách: secret (bí mật) hết hạn lúc nửa đêm, dán nhầm GUID, quyền không chảy đúng chỗ bạn nghĩ, lỗi 403 từ Key Vault. Bạn có 12 phút. Đọc kỹ lệnh hoặc thông báo trong câu hỏi rồi mới chọn, làm xong đọc mọi phần giải thích, kể cả câu đã đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được client secret (bí mật của ứng dụng) hết hạn báo lỗi gì (AADSTS7000222), và ba GUID của cùng một ứng dụng (client ID, object ID của app registration, object ID của service principal) cái nào dùng để gán role.</li>
<li>Tôi đọc được một gán quyền (role assignment) thành chủ thể + role + phạm vi (scope), và nói được quyền chảy theo hướng nào trong cây (xuống, không bao giờ ngang).</li>
<li>Tôi giải thích được vì sao NotActions không phải Deny (từ chối), và vì sao Azure RBAC không có Deny như AWS IAM.</li>
<li>Tôi nói được vì sao chủ của một Key Vault (két bí mật) vẫn không đọc được secret, và khác nhau giữa mặt phẳng điều khiển (Actions) với mặt phẳng dữ liệu (DataActions).</li>
<li>Tôi phân biệt được managed identity (danh tính được quản lý) system-assigned (gắn theo tài nguyên) với user-assigned (độc lập), và loại nào sống sót khi xoá rồi tạo lại app.</li>
<li>Tôi kể lại được Storm-0558 và Midnight Blizzard chỉ bằng điều từng trang nguồn nói, và nêu được trang nào nói điều gì.</li>
</ul>
<p>Dòng nào còn ngờ ngợ thì mở lại bài đó trước: <a href="/courses/azure-devops/learn?lessonSlug=azd-2-1-entra">2.1 Microsoft Entra ID</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2 Azure RBAC</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">2.3 Managed identity</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">2.4 Sự cố danh tính</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-2-5-lab">2.5 Lab chương</a>.</p>
<h3>Mạch của cả chương trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">2.1</span><span class="lz-t">Bạn là ai</span><span class="lz-d">Entra ID (phòng nhân sự) cấp danh tính; app registration khác service principal; secret có hạn.</span></div><div class="lz-step"><span class="lz-k">2.2</span><span class="lz-t">Bạn được làm gì</span><span class="lz-d">Role + phạm vi; quyền chảy xuống và cộng dồn; không có Deny; Actions khác DataActions.</span></div><div class="lz-step"><span class="lz-k">2.3</span><span class="lz-t">Không khoá trong app</span><span class="lz-d">Managed identity tự xin token; 401 sửa ở token, 403 sửa ở role.</span></div><div class="lz-step"><span class="lz-k">2.4</span><span class="lz-t">Khi danh tính vỡ</span><span class="lz-d">Storm-0558 và Midnight Blizzard, chỉ kể đến đâu nguồn nói tới đó.</span></div><div class="lz-step"><span class="lz-k">2.5</span><span class="lz-t">Chứng minh bằng mã</span><span class="lz-d">Bộ kiểm cho kế hoạch quyền; kế thừa theo từng đoạn đường dẫn, không theo tiền tố chuỗi.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa lỗi 403 bằng cách đưa một role to hơn.</strong> "Gán Owner ở subscription cho chắc" nghe như thuốc an toàn, nhưng Owner không có quyền dữ liệu nào, và nếu token bị lộ thì nó mở được mọi thứ role đó cho phép. Trước khi sửa, hãy hỏi ba câu: ai đang gọi (danh tính nào, GUID nào), ở phạm vi nào, ở mặt phẳng nào (điều khiển hay dữ liệu). Rồi gán role hẹp nhất ở phạm vi hẹp nhất trả lời đủ cả ba.</p></div>
<h3>Dùng điểm số thế nào</h3>
<p>Đây là bài tự kiểm để học, không phải đề thi chứng chỉ. Mỗi câu sai, viết một câu nói vì sao phương án bạn chọn là sai, rồi làm lại bước tương ứng trong bài. Đi làm hay phỏng vấn, trả lời "em sẽ kiểm danh tính, phạm vi và mặt phẳng trước" kèm đúng tên lệnh (<code>az role assignment list</code>) tốt hơn là đoán. Tiếp theo là Chương 3, nơi những danh tính này bắt đầu đứng sau mạng.</p>
<p>📌 Đọc các trang chính thức đứng sau chương này:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/entra/fundamentals/whatis" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Microsoft Entra ID là gì?</span><span class="lc-sub">Trang mở đầu chính thức về tenant, user, ứng dụng và service principal.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure RBAC là gì?</span><span class="lc-sub">Role, phạm vi và gán quyền bằng lời của tài liệu; đọc lại với những câu bạn đã sai trong đầu.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC — Midnight Blizzard (19/01/2024)</span><span class="lc-sub">Nguồn gốc cho câu 7; tự kiểm xem trang nói gì và để phần nào cho trang khác.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Your pipeline authenticates to Azure with an app's client secret. It worked for months, then tonight the log says AADSTS7000222 (InvalidClientSecretExpiredKeysProvided). What is the right diagnosis and fix?|||Pipeline đăng nhập Azure bằng client secret của một ứng dụng. Chạy tốt nhiều tháng, đêm nay log báo AADSTS7000222 (InvalidClientSecretExpiredKeysProvided). Chẩn đoán và cách sửa đúng là gì?",
            "options": [
              "Someone mistyped the secret; reset the pipeline owner's password and rerun|||Ai đó gõ sai secret; đặt lại mật khẩu của chủ pipeline rồi chạy lại",
              "The tenant was deleted; create a new tenant and a new subscription|||Tenant đã bị xoá; tạo tenant và subscription mới",
              "The client secret expired; create a new one, update the pipeline, and consider a federated credential|||Client secret đã hết hạn; tạo cái mới, cập nhật pipeline, và cân nhắc federated credential",
              "Conditional Access is asking for MFA; have the pipeline owner approve the push notification, then rerun the job|||Conditional Access đang đòi MFA; cho chủ pipeline bấm duyệt thông báo đẩy trên điện thoại rồi chạy lại"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "AADSTS7000222 means the client secret keys are expired. The tempting option A fits AADSTS7000215 (a wrong secret was provided), not an expired one. A secret with an end date is a scheduled incident: keep one inventory of expiry dates, warn early, and prefer a federated credential or managed identity so there is nothing to expire.|||AADSTS7000222 nghĩa là client secret đã hết hạn. Phương án A hấp dẫn vì nó hợp với AADSTS7000215 (đưa secret sai), không phải secret hết hạn. Secret có ngày hết hạn là một sự cố đã được hẹn giờ: giữ một danh sách hạn duy nhất, cảnh báo sớm, và ưu tiên federated credential hoặc managed identity để không còn gì để hết hạn."
          },
          {
            "question": "You must give a pipeline's application the Reader role. You run: az role assignment create --assignee-object-id <GUID> --assignee-principal-type ServicePrincipal --role Reader --scope <scope>. Which GUID goes in <GUID>?|||Bạn cần gán role Reader cho ứng dụng của pipeline. Bạn gõ: az role assignment create --assignee-object-id <GUID> --assignee-principal-type ServicePrincipal --role Reader --scope <phạm vi>. GUID nào đặt vào <GUID>?",
            "options": [
              "The object ID of the service principal, from az ad sp show --id <appId> --query id|||Object ID của service principal, lấy từ az ad sp show --id <appId> --query id",
              "The object ID shown on the App registrations page, because the app registration is the principal|||Object ID hiện ở trang App registrations, vì app registration mới là chủ thể nhận role",
              "The tenant ID, because the role is granted to the whole directory|||Tenant ID, vì role được gán cho cả thư mục",
              "The client ID (appId), because it is the application's name everywhere|||Client ID (appId), vì đó là tên của ứng dụng ở mọi nơi"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A role is assigned to the service principal (the copy used in a tenant), and --assignee-object-id wants its object ID. The client ID, the app registration's object ID and the service principal's object ID are three different GUIDs; pasting the wrong one gives not-found errors or a wrong target. Option D is tempting because the client ID is the visible name, but it does not belong in this parameter.|||Role được gán cho service principal (bản dùng trong từng tenant), và --assignee-object-id cần object ID của nó. Client ID, object ID của app registration và object ID của service principal là ba GUID khác nhau; dán nhầm thì báo không tìm thấy hoặc gán sai đối tượng. Phương án D hấp dẫn vì client ID là cái tên dễ thấy, nhưng nó không thuộc tham số này."
          },
          {
            "question": "An is in group grp-labflow-readers (Reader at the management group) and in grp-labflow-dev (Contributor at rg-labflow-dev). He tries to restart the web app in rg-labflow-prod. What happens?|||An thuộc nhóm grp-labflow-readers (Reader ở management group) và nhóm grp-labflow-dev (Contributor ở rg-labflow-dev). Anh thử khởi động lại web app ở rg-labflow-prod. Chuyện gì xảy ra?",
            "options": [
              "It works: assignments add up, so Contributor from rg-labflow-dev applies to every resource group|||Được: các gán quyền cộng dồn nên Contributor ở rg-labflow-dev áp cho mọi resource group",
              "It is refused: there he only inherits Reader; Contributor on dev does not flow sideways|||Bị từ chối: ở đó anh chỉ thừa hưởng Reader; Contributor ở dev không chảy ngang",
              "It works because Reader at the top is enough to restart apps|||Được vì Reader ở tầng trên đủ để khởi động lại ứng dụng",
              "It is refused only if he is also removed from grp-labflow-readers|||Chỉ bị từ chối nếu anh cũng bị gỡ khỏi grp-labflow-readers"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Permissions flow down the tree, never sideways. Assignments add up only for the same scope path: at rg-labflow-prod An holds Reader inherited from the management group, which can read but not restart. Option A confuses adding up with spreading to unrelated scopes.|||Quyền chảy xuống cây, không bao giờ chảy ngang. Các gán quyền chỉ cộng dồn trên cùng đường dẫn phạm vi: ở rg-labflow-prod An chỉ có Reader thừa hưởng từ management group, đọc được nhưng không khởi động lại được. Phương án A nhầm giữa cộng dồn với lan sang phạm vi không liên quan."
          },
          {
            "question": "A custom role has Actions * and NotActions Microsoft.Web/sites/delete. The same person is also Contributor at the subscription. Can they delete a web app in it?|||Một role tuỳ chỉnh có Actions * và NotActions Microsoft.Web/sites/delete. Cũng người đó còn là Contributor ở subscription. Họ có xoá được web app trong subscription không?",
            "options": [
              "No: NotActions is a Deny and Deny always wins|||Không: NotActions là Deny và Deny luôn thắng",
              "No: the narrower custom role overrides the broader Contributor|||Không: role tuỳ chỉnh hẹp hơn ghi đè Contributor rộng hơn",
              "Only if the person is also Owner, because only Owner can ignore the NotActions of another role|||Chỉ khi người đó còn là Owner, vì chỉ Owner mới bỏ qua được NotActions của role khác",
              "Yes: NotActions only trims its own role; Contributor still allows the delete|||Có: NotActions chỉ trừ trong chính role đó; Contributor vẫn cho phép xoá"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Azure RBAC roles contain no Deny; NotActions is just 'minus this from this role'. If any assignment allows the action, it is allowed. The AWS habit 'explicit Deny wins' (option A) does not carry over. To block, remove the assignment, use Azure Policy, or a resource lock.|||Role Azure RBAC không có Deny; NotActions chỉ là 'trừ cái này khỏi role này'. Chỉ cần một gán quyền cho phép là hành động được phép. Thói quen AWS 'Deny tường minh thắng' (phương án A) không áp dụng được. Muốn chặn thì bỏ gán quyền, dùng Azure Policy hoặc resource lock."
          },
          {
            "question": "A web app reads a Key Vault secret through its managed identity. The vault uses Azure RBAC and the identity holds only the role Key Vault Reader. The app gets 403 when it reads the secret value. What is the most precise fix?|||Một web app đọc secret trong Key Vault bằng managed identity. Vault dùng Azure RBAC và danh tính chỉ có role Key Vault Reader. App nhận 403 khi đọc giá trị secret. Cách sửa chính xác nhất là gì?",
            "options": [
              "Assign Key Vault Secrets User to that identity on the vault, then wait a few minutes|||Gán Key Vault Secrets User cho danh tính đó ở phạm vi vault, rồi chờ vài phút",
              "Request a new token for another resource, because 403 means a wrong audience|||Xin token mới cho resource khác, vì 403 nghĩa là sai audience",
              "Assign Owner at the subscription so nothing can be missing|||Gán Owner ở subscription để không thiếu gì nữa",
              "Put the secret value straight into the app settings so that the app no longer needs the vault at all|||Đưa thẳng giá trị secret vào app settings để app khỏi phải gọi tới vault thêm lần nào nữa"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Key Vault Reader lets you see metadata of the vault and its objects, not secret values; reading a secret value is a separate data-plane action that Key Vault Secrets User grants. 403 means the identity is known but not allowed, so you fix roles; a wrong audience gives 401 (option B). Owner is too broad and carries no data actions anyway, and option D puts the secret back into configuration.|||Key Vault Reader chỉ cho xem metadata của vault và của các object bên trong, không xem được giá trị secret; đọc giá trị secret là hành động mặt phẳng dữ liệu riêng mà Key Vault Secrets User cấp. 403 nghĩa là danh tính đã được nhận ra nhưng chưa được phép nên sửa role; sai audience mới ra 401 (phương án B). Owner quá rộng mà cũng không có quyền dữ liệu, còn phương án D đưa bí mật quay lại cấu hình."
          },
          {
            "question": "Your IaC deletes and recreates a web app that used a system-assigned managed identity. The role assignment from last week is still listed, but the new app gets 403 and the portal shows 'Identity not found' on that assignment. Why, and how do you avoid it?|||IaC của bạn xoá rồi tạo lại một web app dùng system-assigned managed identity. Gán role tuần trước vẫn còn trong danh sách, nhưng app mới nhận 403 và portal hiện 'Identity not found' ở gán đó. Vì sao, và tránh thế nào?",
            "options": [
              "Roles expire after seven days; renew the assignment every week|||Role hết hạn sau bảy ngày; phải gia hạn gán quyền mỗi tuần",
              "The new app uses the old identity but its token is cached; restart the vault|||App mới dùng danh tính cũ nhưng token bị cache; hãy khởi động lại vault",
              "The new app has a new principal ID; use a user-assigned identity or assign the role in the same deployment|||App mới có principalId mới; dùng user-assigned, hoặc để IaC gán role trong cùng đợt triển khai",
              "The same name means the same identity; the portal message is only a display bug, so wait until the portal refreshes itself|||Cùng tên là cùng danh tính; thông báo portal chỉ là lỗi hiển thị, cứ chờ portal tự làm mới là app đọc được"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The system-assigned identity is created and deleted with the resource, so a recreated app gets a new principal ID and the old assignment points at a dead identity. A user-assigned identity lives on its own and keeps its roles. Option D is tempting because the name looks the same, but Azure tracks the ID, not the name.|||System-assigned được tạo và xoá cùng tài nguyên, nên app tạo lại có principalId mới còn gán quyền cũ trỏ vào một danh tính đã chết. User-assigned sống độc lập và giữ nguyên role. Phương án D hấp dẫn vì tên trông giống nhau, nhưng Azure theo dõi ID chứ không theo tên."
          },
          {
            "question": "A teammate writes an incident summary. Which sentence matches what the cited Microsoft pages actually say?|||Đồng đội viết bản tóm tắt sự cố. Câu nào khớp với điều các trang Microsoft được dẫn thật sự nói?",
            "options": [
              "Storm-0558: the MSRC post of 11/07/2023 says the signing key was taken from a crash dump left on a corporate network|||Storm-0558: bài MSRC 11/07/2023 nói khoá ký bị lấy từ một crash dump nằm trên mạng nội bộ của công ty",
              "Midnight Blizzard: the MSRC post of 19/01/2024 says the test account had no MFA|||Midnight Blizzard: bài MSRC 19/01/2024 nói tài khoản test không bật MFA",
              "Midnight Blizzard: the attackers used a stolen token signing key|||Midnight Blizzard: kẻ tấn công dùng khoá ký token bị lấy",
              "Midnight Blizzard: MSRC (19/01/2024) says password spray on a legacy non-production test account|||Midnight Blizzard: MSRC (19/01/2024) nói password spray vào một tài khoản test cũ, phi sản xuất"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Each claim must come from the page that says it. The 11/07/2023 MSRC post describes forged tokens signed with an acquired MSA consumer signing key and does not say how the key was obtained (A). The 'no MFA' fact is on the 25/01/2024 blog, not on the MSRC post (B). A stolen signing key belongs to Storm-0558, not Midnight Blizzard (C).|||Mỗi khẳng định phải đến từ đúng trang nói điều đó. Bài MSRC 11/07/2023 mô tả token giả ký bằng khoá ký MSA consumer bị lấy và không nói khoá bị lấy bằng cách nào (A). Chi tiết 'không MFA' nằm ở blog 25/01/2024, không ở bài MSRC (B). Khoá ký bị lấy là chuyện của Storm-0558, không phải Midnight Blizzard (C)."
          },
          {
            "question": "A chapter-lab checker decides inheritance with: scope.startsWith(assignmentScope). A role is assigned at .../resourceGroups/rg-labflow-dev-sea, and the checker is asked about a resource in .../resourceGroups/rg-labflow-dev-sea-old. What is wrong?|||Bộ kiểm của lab chương quyết định kế thừa bằng: scope.startsWith(assignmentScope). Một role được gán ở .../resourceGroups/rg-labflow-dev-sea, và bộ kiểm được hỏi về một tài nguyên ở .../resourceGroups/rg-labflow-dev-sea-old. Lỗi ở đâu?",
            "options": [
              "Nothing: a shared prefix means the second group sits inside the first, so the role should apply there too|||Không có lỗi: chung tiền tố nghĩa là nhóm thứ hai nằm trong nhóm thứ nhất",
              "The match is true although the groups are siblings; compare whole path segments instead|||Phép khớp ra true dù hai nhóm là anh em; phải so từng đoạn đường dẫn",
              "startsWith ignores case, so the scopes never match|||startsWith không phân biệt hoa thường nên hai scope không bao giờ khớp",
              "Azure itself would also let the role spill into rg-labflow-dev-sea-old|||Chính Azure cũng sẽ để role tràn sang rg-labflow-dev-sea-old"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Names that start the same are not nested: the two resource groups are siblings under the subscription. A raw prefix test returns true and grants access that the real rule (inheritance only along the path from parent to child) does not. Option D is wrong: real Azure RBAC inherits by the scope tree, so this bug lives in the checker, not in Azure.|||Tên bắt đầu giống nhau không có nghĩa là nằm trong nhau: hai resource group là anh em dưới subscription. Phép so tiền tố thô trả true và cấp quyền mà luật thật (kế thừa chỉ đi dọc đường từ cha xuống con) không cấp. Phương án D sai: Azure RBAC thật kế thừa theo cây phạm vi, nên lỗi này nằm ở bộ kiểm, không phải ở Azure."
          }
        ]
      },
    },
  ],
};
