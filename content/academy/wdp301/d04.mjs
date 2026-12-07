/**
 * WDP301 — chương 4 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WDP301) 2026-12-07T03:10.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 4,
  lessons: [
    {
      title: "4.2 — Structuring the React front end for a team: theme, shared components & routing|||4.2 — Cấu trúc front end React cho cả nhóm: theme, component dùng chung & route bảo vệ",
      slug: "wdp301-d4-2-cau-truc-frontend",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Tổ chức front end React cho nhóm WDP301: chọn theme React-Bootstrap, cây thư mục theo feature, 4 component dùng chung, React Router lồng nhau có ProtectedRoute theo role và ESLint/Prettier.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 4 · Lesson 4.2 · Iteration 1–2 (FLM Sessions 11–30 · CLO2, CLO3, CLO4)</span>
<h2>Structuring the React front end for a team: theme, shared components, routing and protected routes</h2>
<p class="lead">Building a solo React demo is easy; building a 15-screen front end with four to six teammates across four WDP301 iterations without merge conflicts, mismatched buttons, or broken role navigation takes deliberate structure. In this lesson you will lock down one React-Bootstrap theme, organize your codebase by feature with shared primitives, wire nested layouts and role-based protected routes, and verify your routing guard with real runnable Node.js tests.</p>

<div class="callout ok"><strong>Where this fits in the WDP301 syllabus (FLM sylID 12037):</strong> This lesson maps to <strong>Sessions 11–30</strong> (Construction phase, <strong>Iteration 1–2</strong> — designing and implementing the front-end UI layer alongside your REST API). It targets <strong>CLO3</strong> (building React + Bootstrap web interfaces to industry standards), reinforced by <strong>CLO2</strong> (modular design) and <strong>CLO4</strong> (shared team discipline). It directly answers constructive questions <strong>CQ4.1</strong> (UI theme/template and shared components) and <strong>CQ4.3</strong> (folder organization, module roles, and naming conventions), and sets up <strong>CQ6.1</strong> (per-screen data, components, and events). You already learned React fundamentals in <a href="/academy/courses/front-end-web-development-with-react">FER202</a> and saw a starter axios snippet in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Lesson 4.1</a>; here we focus strictly on <em>team architecture</em>. API interceptors, loading/error states, forms, and shared server state come next in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a>.</div>

<h3>1. Why a 5-person React front end turns into a flea market after two weeks</h3>
<p>Picture a typical WDP301 team walking into their 45-minute On-going Assessment 1 review. Five students split the eleven screens of <strong>ClinicBook (Team G03)</strong> from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Lesson 1.4</a> and start coding immediately without agreeing on structure:</p>
<ul>
  <li>Member A builds the doctor list with plain CSS and dark blue buttons.</li>
  <li>Member B copies an admin template from the internet with green buttons and a different font.</li>
  <li>Member C pastes the same 90-line HTML <code>&lt;table&gt;</code> into three screens, each with slightly different column spacing.</li>
  <li>Members D and E dump 35 JSX files into a single flat <code>src/components/</code> folder and edit the same <code>App.jsx</code> file every night, triggering painful Git merge conflicts right before the deadline.</li>
</ul>
<p>Think of it like five contractors building townhouses on the same street without a master facade blueprint: one uses red bricks, another uses glass walls, and nobody lines up the roof height. Individually each house has walls and a door; side by side they look amateurish and hard to maintain.</p>
<p>This also relates directly to how WDP301 is evaluated. Under FLM sylID 12037 (see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>), lecturers evaluate <strong>LOC</strong> (rated Lines of Code) based on <strong>screen/feature complexity and quality</strong> (180 rated LOC per student per On-going Assessment; 720 rated LOC at the Final Presentation — ask your lecturer for your class's specific conversion rubric). Because FLM evaluates LOC by complexity and quality, copy-pasting five identical tables and five confirmation dialogs is likely to be rated poorly on design quality, multiplies bugs, and is hard to defend when answering CQ4.1.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d4-2-cau-truc-frontend-a1.webp" alt="Illustration of a team React front-end architecture: shared theme tokens and four reusable UI building blocks feeding three browser layout shells, followed by a role-based route guard gate that redirects guests to login, blocks unauthorized roles, and opens authorized views"></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">One UI kit + central theme tokens (CQ4.1)</div><div class="lz-nsub">Standardize on React-Bootstrap with one <code>theme.css</code> file so every screen shares the exact same colors, typography, spacing, and status badge palette.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Feature folders + unidirectional imports (CQ4.3)</div><div class="lz-nsub">Group pages by domain feature (<code>auth</code>, <code>doctors</code>, <code>appointments</code>, <code>admin</code>) so teammates own clear folders and rarely collide on GitLab.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Four domain-agnostic shared components (CQ4.1)</div><div class="lz-nsub">Write <code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, and <code>ConfirmModal</code> once in <code>components/common/</code> and reuse them across every list and form.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Central route tree + pure ProtectedRoute + linter</div><div class="lz-nsub">Drive layouts, role guards, 403/404 fallbacks, and navigation menus from one source of truth, backed by shared ESLint and Prettier configs.</div></div></div>
</div>

<h3>2. Choosing one UI library and theme: React-Bootstrap (per FLM), Tailwind or MUI? (CQ4.1)</h3>
<p>Look closely at the official WDP301 syllabus description (FLM sylID 12037): it explicitly names <strong>React and Bootstrap</strong> for front-end development. That is not an accident. In a single-semester project with four iterations, you do not get extra points for hand-crafting a CSS modal from scratch — you earn points for clean business flows, solid integration, and consistent usability.</p>
<p>Still, your lecturer or an OJT interviewer may ask why you chose Bootstrap over Tailwind CSS or Material UI (MUI). Know the real trade-offs:</p>

<table>
  <thead>
    <tr><th>Criteria</th><th>Bootstrap 5 + React-Bootstrap</th><th>Tailwind CSS</th><th>MUI (Material UI)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Learning curve for a mixed-skill team</strong></td><td>Lowest — familiar 12-column grid and semantic classes (<code>Container</code>, <code>Row</code>, <code>Col</code>, <code>Table</code>, <code>Modal</code>)</td><td>Medium — fast once memorized, but utility-heavy JSX gets messy without strict component extraction</td><td>Medium — rich props API and <code>sx</code>/theme system require reading docs carefully</td></tr>
    <tr><td><strong>Ready-made CRUD widgets</strong></td><td>Strong — Navbar, Table, Pagination, Modal, Form validation feedback, Alert, Spinner out of the box</td><td>None by default — you must pair with a headless library or build modals/dropdowns yourself</td><td>Very strong — full component suite, DataGrid, Dialog, Snackbar</td></tr>
    <tr><td><strong>Visual customization</strong></td><td>Clean via CSS variables (<code>--bs-primary</code> plus component variables like <code>--bs-btn-*</code>) in one theme file, or by compiling Bootstrap Sass (<code>&#36;primary</code>)</td><td>Highest freedom — ideal when implementing a bespoke Figma design</td><td>Strong Material Design aesthetic; heavy overrides needed to look non-Google</td></tr>
    <tr><td><strong>Fit for WDP301 (1 semester)</strong></td><td><strong>Recommended default</strong> — matches FLM directly and gets 5 teammates aligned on Day 1</td><td>Great if the whole team already knows Tailwind well (and agrees on component wrappers)</td><td>Good for admin-heavy dashboards if the whole team has MUI experience</td></tr>
  </tbody>
</table>

<p>Whichever library you pick, enforce <strong>one rule on Day 1</strong>: never let teammates write raw hex colors like <code>#1976d2</code> or <code>#0a58ca</code> inside feature pages. Define your <strong>Design Tokens</strong> (named CSS custom properties for colors, fonts, borders, and status badges) in a single <code>client/src/styles/theme.css</code> imported once in <code>main.jsx</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// client/src/main.jsx — load Bootstrap CSS first, then team theme overrides</span>
import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/theme.css';
import App from './app/App';

ReactDOM.createRoot(document.getElementById('root')).render(
  &lt;React.StrictMode&gt;
    &lt;App /&gt;
  &lt;/React.StrictMode&gt;
);

<span class="tok-comment">/* client/src/styles/theme.css — single source of truth for ClinicBook G03 colors &amp; typography
:root {
  --bs-primary: #0f766e;
  --bs-primary-rgb: 15, 118, 110;
  --bs-link-color: #0f766e;
  --bs-link-hover-color: #115e59;
  --bs-body-font-family: 'Inter', system-ui, -apple-system, sans-serif;
  --bs-border-radius: 0.5rem;
  --cb-sidebar-width: 240px;
  --cb-status-pending: #d97706;
  --cb-status-confirmed: #0f766e;
  --cb-status-cancelled: #dc2626;
}
/* Bootstrap 5.3 sets button colors on component-scoped --bs-btn-* variables,
   so overriding --bs-primary alone will NOT recolor &lt;Button variant="primary" /&gt; */
.btn-primary {
  --bs-btn-bg: #0f766e;
  --bs-btn-border-color: #0f766e;
  --bs-btn-hover-bg: #115e59;
  --bs-btn-hover-border-color: #115e59;
  --bs-btn-active-bg: #134e4a;
  --bs-btn-active-border-color: #134e4a;
  --bs-btn-disabled-bg: #0f766e;
  --bs-btn-disabled-border-color: #0f766e;
}
.cb-page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
}
*/</span></code></pre>

<p><strong>Important Bootstrap 5.3 detail:</strong> overriding <code>--bs-primary</code> and <code>--bs-primary-rgb</code> alone updates utilities such as <code>text-primary</code>, <code>bg-primary</code>, links, and <code>Spinner</code>, <strong>not</strong> primary buttons! Precompiled Bootstrap 5.3 CSS hardcodes <code>#0d6efd</code> inside <code>.btn-primary</code>'s own <code>--bs-btn-bg</code>, <code>--bs-btn-border-color</code>, <code>--bs-btn-hover-bg</code>, and <code>--bs-btn-active-bg</code> variables. To make every <code>&lt;Button variant="primary" /&gt;</code> truly match your team's brand color, either override those <code>--bs-btn-*</code> variables on <code>.btn-primary</code> (and <code>.btn-outline-primary</code> if used) in <code>theme.css</code> as shown above, or compile Bootstrap from Sass with <code>&#36;primary: #0f766e;</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — importing <code>bootstrap.bundle.min.js</code> alongside React.</strong> Plain Bootstrap JavaScript manipulates the browser DOM directly (toggling <code>.show</code> classes, appending modal backdrops, attaching event listeners outside React). That fights React's Virtual DOM: a modal can get stuck open, leave a gray backdrop freezing the page after route navigation, or lose state on re-render. Always import <strong>only</strong> <code>bootstrap/dist/css/bootstrap.min.css</code> and render interactive widgets through <code>react-bootstrap</code> (<code>&lt;Modal&gt;</code>, <code>&lt;Dropdown&gt;</code>, <code>&lt;Navbar.Collapse&gt;</code>) controlled by React state.</p></div>

<p>To go deeper into CSS Modules vs. Tailwind CSS trade-offs for larger React apps, see <a href="/courses/react/learn?lessonSlug=rx-13-2-hook-styling">React Lesson 13.2</a>.</p>

<h3>3. Feature-based folder structure + components/common + layouts and unidirectional dependencies (CQ4.3)</h3>
<p>In small FER202 exercises, grouping files <strong>by type</strong> (<code>src/pages/</code>, <code>src/components/</code>, <code>src/hooks/</code>, <code>src/services/</code>) feels natural. Once a team builds 11+ screens across 4 iterations, grouping by type slows everyone down: to fix one bug in the appointment booking flow, you have to jump across four distant folders, and two teammates working on different features constantly edit the same shared folders.</p>
<p>Think of organizing a restaurant kitchen by <strong>cooking station</strong> (noodle station, rice station, grill station, plus one shared pantry) instead of dumping all spoons, bowls, and spices for every dish into three giant bins. In a team React app, we combine <strong>feature folders</strong> (<code>src/features/&lt;domain&gt;/</code>) with clean shared infrastructure (<code>components/common/</code>, <code>layouts/</code>, <code>app/routes/</code>, <code>lib/</code>):</p>

<pre><code class="language-text">client/
├── eslint.config.js               # Shared ESLint 9 Flat Config
├── .prettierrc                    # Shared Prettier formatting rules
├── .env.example                   # VITE_API_BASE_URL=http://localhost:5000/api/v1
└── src/
    ├── main.jsx                   # Entry point (Bootstrap CSS + theme.css + App)
    ├── app/
    │   ├── App.jsx                # AuthProvider + BrowserRouter + AppRoutes
    │   └── routes/
    │       ├── ProtectedRoute.jsx # Role guard wrapper around &lt;Outlet /&gt;
    │       ├── GuestOnlyRoute.jsx # Redirects logged-in users away from /login
    │       └── AppRoutes.jsx      # Nested React Router tree (layouts + 403 + 404)
    ├── components/
    │   └── common/                # Domain-agnostic UI primitives (reused everywhere)
    │       ├── DataTable.jsx
    │       ├── PaginationBar.jsx
    │       ├── FormField.jsx
    │       ├── ConfirmModal.jsx
    │       ├── PageHeader.jsx
    │       └── FullPageSpinner.jsx
    ├── layouts/                   # Page shells rendered around &lt;Outlet /&gt;
    │   ├── PublicLayout.jsx       # Top Navbar + Footer (SCR-01, 02, 04, 05, 06)
    │   ├── AuthLayout.jsx         # Centered card shell (SCR-03 /login, /register)
    │   ├── DashboardLayout.jsx    # Sidebar + Topbar (SCR-07..11 for Staff/Admin)
    │   └── SystemLayout.jsx       # Minimal shell for 403 Forbidden &amp; 404 Not Found
    ├── features/                  # Vertical slices aligned with ClinicBook SRS
    │   ├── auth/                  # SCR-03: LoginPage, RegisterPage, AuthContext, authApi
    │   ├── doctors/               # SCR-01, SCR-02: DoctorListPage, DoctorDetailPage, DoctorCard
    │   ├── appointments/          # SCR-04..08: BookingConfirmPage, MyAppointmentsPage, ReceptionQueuePage
    │   └── admin/                 # SCR-09..11: AdminDoctorsPage, AdminSchedulesPage, AdminUsersPage
    ├── lib/                       # Pure utilities: apiClient.js (Lesson 4.3), formatDate.js, routeConfig.js, routeGuard.js
    └── styles/                    # theme.css, global.css</code></pre>

<p>A clean folder tree only stays clean if the team enforces <strong>unidirectional dependencies</strong> (imports only flow downward — never upward or sideways into another feature's private files). Notice why pure modules like <code>routeConfig.js</code> and <code>routeGuard.js</code> live in <code>lib/</code> instead of <code>app/routes/</code>: that way both <code>app/routes/ProtectedRoute.jsx</code>, <code>layouts/DashboardLayout.jsx</code>, and <code>features/auth/LoginPage.jsx</code> can import them cleanly downward without ever importing upward from <code>app/</code>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. App &amp; Routes</span><span class="lz-v"><code>src/app/</code> (including <code>AppRoutes.jsx</code>) is the top composition layer: it imports <code>layouts/</code>, page components from <code>features/*</code>, and helpers from <code>lib/</code> to wire the app. Nothing below imports from <code>app/</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Layouts &amp; Features</span><span class="lz-v"><code>layouts/</code> and <code>features/&lt;name&gt;/</code> contain shells, domain screens, feature API calls, and feature-only sub-components. They import downward from <code>components/common/</code> and <code>lib/</code>. <code>features/*</code> must <strong>not</strong> cross-import another <code>features/&lt;other&gt;</code>; extract shared UI or helpers down into <code>components/common/</code> or <code>lib/</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Shared UI Primitives</span><span class="lz-v"><code>components/common/</code> contains pure UI building blocks (<code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, <code>ConfirmModal</code>). They import only from <code>lib/</code> and <strong>never</strong> from <code>features/</code> or <code>app/</code> (prevents circular dependencies).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Foundation Utilities</span><span class="lz-v"><code>lib/</code> and <code>styles/</code> hold low-level helpers (HTTP client, date formatters, <code>routeConfig.js</code>, pure <code>routeGuard.js</code>) and design tokens with zero dependency on React screens or <code>features/</code>.</span></div>
</div>

<p><strong>How to split ownership in a 4–6 student team (or Solo Mode):</strong> Assign one teammate to bootstrap the shared foundation (<code>styles/theme.css</code>, <code>components/common/</code>, <code>layouts/</code>, <code>app/routes/</code>) in the first two days of Iteration 1 while each teammate owns one vertical feature folder (for example: Member 1 owns <code>features/auth</code> + shared layouts, Member 2 owns <code>features/doctors</code>, Member 3 owns patient booking in <code>features/appointments</code>, Member 4 owns staff queue, Member 5 owns <code>features/admin</code>). If you are studying <strong>solo</strong>, keep the exact same folder boundaries and wear two hats: build the shared foundation in one Git branch first, merge it, then build each feature in its own branch so your portfolio repo looks like a real team project. For deeper React project architecture patterns, see <a href="/courses/react/learn?lessonSlug=rx-7-3-cau-truc">React Lesson 7.3</a> and compare with our backend folder layout in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Lesson 2.2</a>.</p>

<h3>4. Write once, reuse everywhere: four shared components (DataTable, PaginationBar, FormField, ConfirmModal) (CQ4.1)</h3>
<p>Almost every screen in a WDP301 project boils down to four UI patterns: displaying a tabular list, switching pages, collecting validated input, and asking the user to confirm a destructive action. If your team builds these four components cleanly in <code>components/common/</code> using React-Bootstrap, every new screen takes half the time and looks visually unified.</p>
<p>Notice the golden design rule: <strong>keep shared components domain-agnostic</strong>. <code>DataTable</code> should never know what an "appointment" or "doctor" is. It receives <code>columns</code> (each with an optional <code>render(row)</code> callback), <code>rows</code>, <code>rowKey</code>, <code>loading</code>, and <code>emptyMessage</code>. And <code>PaginationBar</code> accepts <code>page</code> and <code>totalPages</code> matching the exact <code>{ data, meta }</code> pagination contract we built in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Lesson 3.3</a>:</p>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/components/common/DataTable.jsx (React-Bootstrap illustration)</span>
import { Spinner, Table } from 'react-bootstrap';

export function DataTable({
  columns,
  rows,
  rowKey = '_id',
  loading = false,
  emptyMessage = 'Khong co du lieu phu hop.',
}) {
  if (loading) {
    return (
      &lt;div className="text-center py-5"&gt;
        &lt;Spinner animation="border" role="status" variant="primary" /&gt;
      &lt;/div&gt;
    );
  }

  if (!rows || rows.length === 0) {
    return &lt;p className="text-muted text-center py-4 mb-0"&gt;{emptyMessage}&lt;/p&gt;;
  }

  return (
    &lt;Table responsive hover className="align-middle mb-0"&gt;
      &lt;thead className="table-light"&gt;
        &lt;tr&gt;
          {columns.map((col) =&gt; (
            &lt;th key={col.key} className={col.headerClassName}&gt;
              {col.label}
            &lt;/th&gt;
          ))}
        &lt;/tr&gt;
      &lt;/thead&gt;
      &lt;tbody&gt;
        {rows.map((row) =&gt; (
          &lt;tr key={typeof rowKey === 'function' ? rowKey(row) : row[rowKey]}&gt;
            {columns.map((col) =&gt; (
              &lt;td key={col.key} className={col.cellClassName}&gt;
                {col.render ? col.render(row) : row[col.key]}
              &lt;/td&gt;
            ))}
          &lt;/tr&gt;
        ))}
      &lt;/tbody&gt;
    &lt;/Table&gt;
  );
}

<span class="tok-comment">// client/src/components/common/PaginationBar.jsx</span>
import { Pagination } from 'react-bootstrap';

export function PaginationBar({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages &lt;= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, idx) =&gt; idx + 1);
  return (
    &lt;Pagination className="justify-content-end mt-3 mb-0"&gt;
      &lt;Pagination.Prev disabled={page &lt;= 1} onClick={() =&gt; onPageChange(page - 1)} /&gt;
      {pages.map((p) =&gt; (
        &lt;Pagination.Item key={p} active={p === page} onClick={() =&gt; onPageChange(p)}&gt;
          {p}
        &lt;/Pagination.Item&gt;
      ))}
      &lt;Pagination.Next disabled={page &gt;= totalPages} onClick={() =&gt; onPageChange(page + 1)} /&gt;
    &lt;/Pagination&gt;
  );
}</code></pre>

<p>Next, standardize form inputs and destructive confirmations. Wrapping React-Bootstrap's <code>Form.Group</code> inside <code>FormField</code> guarantees every input across the app has a connected <code>&lt;label&gt;</code> (good accessibility), a required marker, and a consistent red error message. Wrapping <code>Modal</code> inside <code>ConfirmModal</code> replaces ugly browser <code>window.confirm()</code> popups and disables the confirm button while <code>submitting</code> is true so users cannot accidentally fire two cancel requests:</p>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/components/common/FormField.jsx</span>
import { Form } from 'react-bootstrap';

export function FormField({
  id,
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  hint,
  required = false,
  ...rest
}) {
  return (
    &lt;Form.Group controlId={id || name} className="mb-3"&gt;
      &lt;Form.Label&gt;
        {label} {required &amp;&amp; &lt;span className="text-danger"&gt;*&lt;/span&gt;}
      &lt;/Form.Label&gt;
      &lt;Form.Control
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        isInvalid={Boolean(error)}
        {...rest}
      /&gt;
      {hint &amp;&amp; !error &amp;&amp; &lt;Form.Text className="text-muted"&gt;{hint}&lt;/Form.Text&gt;}
      &lt;Form.Control.Feedback type="invalid"&gt;{error}&lt;/Form.Control.Feedback&gt;
    &lt;/Form.Group&gt;
  );
}

<span class="tok-comment">// client/src/components/common/ConfirmModal.jsx</span>
import { Button, Modal, Spinner } from 'react-bootstrap';

export function ConfirmModal({
  show,
  title,
  message,
  confirmLabel = 'Xac nhan',
  cancelLabel = 'Dong',
  variant = 'danger',
  submitting = false,
  onConfirm,
  onCancel,
}) {
  return (
    &lt;Modal show={show} onHide={submitting ? undefined : onCancel} centered&gt;
      &lt;Modal.Header closeButton={!submitting}&gt;
        &lt;Modal.Title&gt;{title}&lt;/Modal.Title&gt;
      &lt;/Modal.Header&gt;
      &lt;Modal.Body&gt;{message}&lt;/Modal.Body&gt;
      &lt;Modal.Footer&gt;
        &lt;Button variant="outline-secondary" disabled={submitting} onClick={onCancel}&gt;
          {cancelLabel}
        &lt;/Button&gt;
        &lt;Button variant={variant} disabled={submitting} onClick={onConfirm}&gt;
          {submitting &amp;&amp; &lt;Spinner size="sm" animation="border" className="me-2" /&gt;}
          {confirmLabel}
        &lt;/Button&gt;
      &lt;/Modal.Footer&gt;
    &lt;/Modal&gt;
  );
}</code></pre>

<table>
  <thead>
    <tr><th>Shared component</th><th>ClinicBook screens that reuse it</th><th>What the feature screen passes in</th></tr>
  </thead>
  <tbody>
    <tr><td><code>DataTable</code></td><td><code>SCR-05</code>, <code>SCR-07</code>, <code>SCR-09</code>, <code>SCR-11</code></td><td>Column definitions with custom <code>render(row)</code> for status badges and action buttons</td></tr>
    <tr><td><code>PaginationBar</code></td><td><code>SCR-01</code>, <code>SCR-05</code>, <code>SCR-07</code>, <code>SCR-09</code>, <code>SCR-11</code></td><td><code>meta.page</code>, <code>meta.totalPages</code>, and a handler that updates the URL query string</td></tr>
    <tr><td><code>FormField</code></td><td><code>SCR-03</code>, <code>SCR-04</code>, <code>SCR-09</code>, <code>SCR-10</code>, <code>SCR-11</code></td><td>Field name, label, controlled value, validation error from client/server</td></tr>
    <tr><td><code>ConfirmModal</code></td><td><code>SCR-06</code> (cancel booking), <code>SCR-08</code> (check-in/cancel), <code>SCR-11</code> (lock user)</td><td>Action title, consequence message, <code>variant="danger"</code>, and async <code>onConfirm</code></td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — turning a shared component into a "God Component" (over-abstraction).</strong> As features grow, teammates often feel tempted to add flags like <code>isAppointmentTable</code>, <code>showDoctorSpecialtyBadge</code>, or <code>hideCancelButtonForReceptionist</code> directly inside <code>DataTable.jsx</code>. Within three weeks, one tiny tweak for Admin breaks the Patient table. Keep <code>components/common/</code> blind to business rules: pass custom JSX through <code>col.render(row)</code> or <code>children</code> (composition) so domain logic stays inside its own feature folder.</p></div>

<h3>5. React Router for a multi-role app: layout routes, nested routes, ProtectedRoute and 403/404 pages</h3>
<p>Think of ClinicBook as a real medical clinic building with three architectural zones:</p>
<ul>
  <li><strong>Public lobby (<code>PublicLayout</code>):</strong> top navigation bar and footer for browsing doctors (<code>/</code>, <code>/doctors/:id</code>) and patient self-service pages (<code>/book/:doctorId</code>, <code>/my-appointments</code>, <code>/my-appointments/:id</code>).</li>
  <li><strong>Check-in kiosk (<code>AuthLayout</code>):</strong> clean centered card with no distracting sidebar or menu for <code>/login</code> and <code>/register</code>.</li>
  <li><strong>Staff &amp; Admin operations wing (<code>DashboardLayout</code>):</strong> left sidebar + compact topbar for Receptionist (<code>/staff/*</code>) and Admin (<code>/admin/*</code>) screens.</li>
</ul>
<p>In React Router, you do <strong>not</strong> repeat <code>&lt;Navbar /&gt;</code> and <code>&lt;Sidebar /&gt;</code> inside every single page file. You declare a <strong>layout route</strong> whose component renders the shared chrome plus <code>&lt;Outlet /&gt;</code> — the slot where the matched child route appears. When an Admin clicks from <code>/admin/doctors</code> to <code>/admin/schedules</code>, the sidebar stays mounted and only the inner <code>&lt;Outlet /&gt;</code> swaps.</p>
<p>Now place a <strong>role guard</strong> (<code>ProtectedRoute</code>) between the router and the protected nested routes. Every incoming navigation must pass through five clear, unambiguous decisions:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">Session still loading?</span><span class="lz-d">If <code>authStatus === 'loading'</code> (right after F5 refresh), return <code>WAIT</code> and render <code>&lt;FullPageSpinner /&gt;</code>. Never redirect prematurely!</span></div>
  <div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">Guest-only route?</span><span class="lz-d">If the route is <code>/login</code> or <code>/register</code> and <code>user</code> is already logged in, <code>REDIRECT</code> to <code>ROLE_HOME_PATH[user.role]</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">Not logged in?</span><span class="lz-d">If <code>user === null</code> on a protected route, <code>REDIRECT</code> to <code>/login?next=&lt;safeEncodedPath&gt;</code> using <code>replace</code> so Back works cleanly.</span></div>
  <div class="lz-step"><span class="lz-k">Check 4</span><span class="lz-t">Wrong role?</span><span class="lz-d">If <code>user.role</code> is not in <code>allowedRoles</code>, send to <code>/forbidden</code> (403 page) with a button back to their own home — do not bounce them to <code>/login</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Check 5</span><span class="lz-t">Authorized or 404</span><span class="lz-d">If allowed, render <code>&lt;Outlet /&gt;</code>. Any unmatched URL hits the final <code>path="*"</code> route and renders a helpful <code>NotFoundPage</code> (404).</span></div>
</div>

<p>Here is how cleanly those layout routes, nested routes, and guards wire together in React Router (v6/v7 browser routing API — illustration for your Vite React app):</p>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/app/routes/ProtectedRoute.jsx (imports pure helpers downward from lib/)</span>
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { FullPageSpinner } from '../../components/common/FullPageSpinner';
import { ROLE_HOME_PATH } from '../../lib/routeConfig';
import { sanitizeNextPath } from '../../lib/routeGuard';

export function ProtectedRoute({ allowedRoles }) {
  const { user, authStatus } = useAuth();
  const location = useLocation();

  if (authStatus === 'loading') {
    return &lt;FullPageSpinner /&gt;;
  }

  if (!user) {
    const safeNext = sanitizeNextPath(location.pathname + location.search, '/');
    return &lt;Navigate to={&#96;/login?next=&#36;{encodeURIComponent(safeNext)}&#96;} replace /&gt;;
  }

  if (allowedRoles &amp;&amp; !allowedRoles.includes(user.role)) {
    return &lt;Navigate to="/forbidden" replace /&gt;;
  }

  return &lt;Outlet /&gt;;
}

export function GuestOnlyRoute() {
  const { user, authStatus } = useAuth();
  if (authStatus === 'loading') return &lt;FullPageSpinner /&gt;;
  if (user) return &lt;Navigate to={ROLE_HOME_PATH[user.role] || '/'} replace /&gt;;
  return &lt;Outlet /&gt;;
}

<span class="tok-comment">// client/src/app/routes/AppRoutes.jsx — nested layouts + role guards + 403/404</span>
import { Route, Routes } from 'react-router-dom';
import { PublicLayout } from '../../layouts/PublicLayout';
import { AuthLayout } from '../../layouts/AuthLayout';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { SystemLayout } from '../../layouts/SystemLayout';
import { ProtectedRoute, GuestOnlyRoute } from './ProtectedRoute';
<span class="tok-comment">// Page components imported from features/auth, features/doctors, features/appointments, features/admin</span>

export function AppRoutes() {
  return (
    &lt;Routes&gt;
      &lt;Route path="/" element={&lt;PublicLayout /&gt;}&gt;
        &lt;Route index element={&lt;DoctorListPage /&gt;} /&gt;
        &lt;Route path="doctors/:id" element={&lt;DoctorDetailPage /&gt;} /&gt;
        &lt;Route element={&lt;ProtectedRoute allowedRoles={['PATIENT']} /&gt;}&gt;
          &lt;Route path="book/:doctorId" element={&lt;BookingConfirmPage /&gt;} /&gt;
          &lt;Route path="my-appointments" element={&lt;MyAppointmentsPage /&gt;} /&gt;
          &lt;Route path="my-appointments/:id" element={&lt;AppointmentDetailPage /&gt;} /&gt;
        &lt;/Route&gt;
      &lt;/Route&gt;

      &lt;Route element={&lt;GuestOnlyRoute /&gt;}&gt;
        &lt;Route element={&lt;AuthLayout /&gt;}&gt;
          &lt;Route path="/login" element={&lt;LoginPage /&gt;} /&gt;
          &lt;Route path="/register" element={&lt;RegisterPage /&gt;} /&gt;
        &lt;/Route&gt;
      &lt;/Route&gt;

      &lt;Route element={&lt;ProtectedRoute allowedRoles={['RECEPTIONIST']} /&gt;}&gt;
        &lt;Route path="/staff" element={&lt;DashboardLayout /&gt;}&gt;
          &lt;Route path="queue" element={&lt;ReceptionQueuePage /&gt;} /&gt;
          &lt;Route path="appointments/:id" element={&lt;StaffAppointmentDetailPage /&gt;} /&gt;
        &lt;/Route&gt;
      &lt;/Route&gt;

      &lt;Route element={&lt;ProtectedRoute allowedRoles={['ADMIN']} /&gt;}&gt;
        &lt;Route path="/admin" element={&lt;DashboardLayout /&gt;}&gt;
          &lt;Route path="doctors" element={&lt;AdminDoctorsPage /&gt;} /&gt;
          &lt;Route path="schedules" element={&lt;AdminSchedulesPage /&gt;} /&gt;
          &lt;Route path="users" element={&lt;AdminUsersPage /&gt;} /&gt;
        &lt;/Route&gt;
      &lt;/Route&gt;

      &lt;Route element={&lt;SystemLayout /&gt;}&gt;
        &lt;Route path="/forbidden" element={&lt;ForbiddenPage /&gt;} /&gt;
        &lt;Route path="*" element={&lt;NotFoundPage /&gt;} /&gt;
      &lt;/Route&gt;
    &lt;/Routes&gt;
  );
}</code></pre>

<p>Now close the loop on the two pieces that connect directly to <code>ProtectedRoute</code>: (1) <code>client/src/lib/routeConfig.js</code> holds the shared role-home map and route metadata for your Vite React app (the same structure tested by the Node.js demo in Section 6), and (2) <code>LoginPage.jsx</code> reads <code>?next=</code> from <code>useSearchParams()</code> after login succeeds, filters it through <code>sanitizeNextPath()</code>, and redirects with <code>navigate(safeNext, { replace: true })</code>. <strong>That line inside <code>LoginPage.jsx</code> is the exact place where Open Redirect attacks are stopped:</strong></p>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/lib/routeConfig.js — React-side role home map &amp; nav metadata (mirrors Section 6 .mjs)</span>
export const ROLES = Object.freeze({
  GUEST: 'GUEST',
  PATIENT: 'PATIENT',
  RECEPTIONIST: 'RECEPTIONIST',
  ADMIN: 'ADMIN',
});

export const ROLE_HOME_PATH = Object.freeze({
  GUEST: '/',
  PATIENT: '/',
  RECEPTIONIST: '/staff/queue',
  ADMIN: '/admin/doctors',
});

<span class="tok-comment">// client/src/features/auth/LoginPage.jsx — sanitize ?next= right after login succeeds</span>
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { ROLE_HOME_PATH } from '../../lib/routeConfig';
import { sanitizeNextPath } from '../../lib/routeGuard';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  async function handleLoginSubmit(credentials) {
    const loggedInUser = await login(credentials);
    const defaultHome = ROLE_HOME_PATH[loggedInUser.role] || '/';
    const safeNext = sanitizeNextPath(searchParams.get('next'), defaultHome);
    navigate(safeNext, { replace: true });
  }
  <span class="tok-comment">// ... render email/password FormField inputs wired to handleLoginSubmit</span>
}</code></pre>

<div class="callout danger"><strong>Attacker's angle — two classic SPA routing security mistakes:</strong>
<ol>
  <li><strong>Treating <code>ProtectedRoute</code> as real security:</strong> Everything in your React bundle runs on the attacker's browser. Anyone can open DevTools, edit <code>localStorage</code> or React state to view the Admin UI shell, or bypass React completely and send <code>curl -H "Authorization: Bearer &lt;patient-token&gt;" /api/v1/admin/users</code>. <code>ProtectedRoute</code> is strictly a <strong>UX guard</strong>; real access control MUST live in your Express middleware (<code>requireAuth</code> + <code>requireRole</code> + ownership checks from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>).</li>
  <li><strong>Open Redirect via <code>?next=</code> after login:</strong> Suppose a phishing email sends a victim to <code>https://clinicbook.vn/login?next=//evil.example/fake-session</code>. If <code>LoginPage</code> blindly redirects to <code>searchParams.get('next')</code> without validation, the victim logs in on your real domain and immediately lands on the attacker's site! Always pass <code>searchParams.get('next')</code> through <code>sanitizeNextPath()</code> in <code>LoginPage</code> (as well as when building the redirect in <code>ProtectedRoute</code>) so only single-slash internal paths (<code>/book/...</code>) are accepted, rejecting <code>https://</code>, <code>//</code>, <code>/&#92;</code>, and <code>javascript:</code>.</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "F5 kicks me back to <code>/login</code>" and sending 403 errors to <code>/login</code>.</strong> Two routing bugs show up in almost every student demo: (1) When a logged-in user presses F5 on <code>/my-appointments</code>, React starts with <code>user = null</code> while fetching <code>/api/v1/auth/me</code>. If <code>ProtectedRoute</code> does not check <code>authStatus === 'loading'</code> first, it immediately kicks the user to <code>/login</code>. (2) If a logged-in <code>PATIENT</code> visits <code>/admin/users</code> and your guard redirects them to <code>/login</code> instead of <code>/forbidden</code>, <code>GuestOnlyRoute</code> sees they are already signed in and redirects them to <code>ROLE_HOME_PATH.PATIENT</code> (<code>/</code>) — causing confusing silent jumps with no explanation of why access was denied, and potentially an infinite redirect loop if <code>ROLE_HOME_PATH</code> mistakenly points to a route that role cannot enter. Keep 401 (unauthenticated → <code>/login</code>) and 403 (authenticated, wrong role → <code>/forbidden</code>) strictly separate.</p></div>

<p>Note for deployment: once you build your SPA and serve it on a web server like Nginx, refreshing <code>/admin/doctors</code> directly will return a server 404 unless Nginx falls back to <code>index.html</code> — we will configure that in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-2-trien-khai-release">Lesson 7.2</a>. To study React Router mechanics in depth, see <a href="/courses/react/learn?lessonSlug=rx-7-1-router">React Lesson 7.1</a>, <a href="/courses/react/learn?lessonSlug=rx-7-2-layout">React Lesson 7.2</a>, and <a href="/courses/react/learn?lessonSlug=rx-14-1-xac-thuc">React Lesson 14.1</a>.</p>

<h3>6. Live runnable Node.js demo: printing the route tree, role-driven menus and unit-testing the pure ProtectedRoute guard</h3>
<p><strong>Important distinction before reading the code:</strong> the <code>.mjs</code> scripts below are a <strong>standalone Node.js simulation</strong> built solely to unit-test the decision rules of <code>ProtectedRoute</code> without launching a browser. In your real Vite + React application from Section 5, <strong>React Router itself</strong> handles URL matching (using its own route-ranking algorithm) and renders the real <code>ProtectedRoute</code> component — you do not replace React Router with <code>matchRoutePattern</code> in production.</p>
<p>Separating <code>route-config.mjs</code> and <code>route-guard.mjs</code> into plain JavaScript modules with zero React imports gives a team three practical wins: (1) you can audit your route tree against the SRS screens automatically, (2) your navigation menu is generated from the exact same config so users never click a link only to hit a 403 error, and (3) you can unit-test every role and Open Redirect edge case in milliseconds using built-in Node 22 <code>node:assert/strict</code>.</p>
<p>To make <code>matchRoutePattern</code> and <code>resolveRoute</code> easy to follow, trace what happens step by step when a guest opens <code>/doctors/doc-01?tab=slots</code> and the simulator checks it against the pattern <code>/doctors/:id</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Strip query &amp; trailing slash</span><span class="lz-d"><code>resolveRoute</code> drops <code>?tab=slots</code>, leaving <code>pathname = '/doctors/doc-01'</code>; trailing slashes are trimmed so <code>/doctors/doc-01/</code> behaves identically.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Split into segments</span><span class="lz-d">Pattern <code>/doctors/:id</code> splits into <code>['', 'doctors', ':id']</code> (length 3) and URL splits into <code>['', 'doctors', 'doc-01']</code> (length 3). Different lengths return <code>matched: false</code> immediately.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Match static &amp; capture <code>:param</code></span><span class="lz-d">Index 0 (<code>''</code>) and index 1 (<code>'doctors'</code>) match verbatim; index 2 starts with <code>':'</code>, so <code>params.id = 'doc-01'</code> is captured and decoded.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Resolve &amp; run 5 guard checks</span><span class="lz-d"><code>resolveRoute</code> returns <code>{ route: DoctorDetailPage, params: { id: 'doc-01' } }</code> (holding <code>*</code> as 404 fallback if nothing matches), then <code>evaluateRouteAccess</code> evaluates the 5 checks.</span></div>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d4-2-cau-truc-frontend/route-guard.mjs</span>
import { ROLE_HOME_PATH, flattenRoutes } from './route-config.mjs';

<span class="tok-comment">// Allow only relative internal paths starting with a single '/' (blocks Open Redirect)</span>
export function sanitizeNextPath(rawNext, fallback = '/') {
  if (typeof rawNext !== 'string') return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/')) return fallback;
  if (trimmed.startsWith('//') || trimmed.startsWith('/&#92;&#92;')) return fallback;
  if (/[&#92;r&#92;n]/.test(trimmed)) return fallback;
  return trimmed;
}

export function matchRoutePattern(pattern, pathname) {
  if (pattern === '*') return { matched: true, params: {} };
  const cleanPath = pathname.split('?')[0].replace(/&#92;/+&#36;/, '') || '/';
  const cleanPattern = pattern.replace(/&#92;/+&#36;/, '') || '/';
  const pSegs = cleanPattern.split('/');
  const uSegs = cleanPath.split('/');
  if (pSegs.length !== uSegs.length) return { matched: false, params: {} };

  const params = {};
  for (let i = 0; i &lt; pSegs.length; i++) {
    if (pSegs[i].startsWith(':')) {
      if (!uSegs[i]) return { matched: false, params: {} };
      params[pSegs[i].slice(1)] = decodeURIComponent(uSegs[i]);
    } else if (pSegs[i] !== uSegs[i]) {
      return { matched: false, params: {} };
    }
  }
  return { matched: true, params };
}

export function resolveRoute(routes, fullPath) {
  const pathname = fullPath.split('?')[0];
  let fallbackRoute = null;
  for (const route of routes) {
    if (route.path === '*') {
      fallbackRoute = route;
      continue;
    }
    const res = matchRoutePattern(route.path, pathname);
    if (res.matched) return { route, params: res.params };
  }
  return { route: fallbackRoute, params: {} };
}

export function evaluateRouteAccess({ routes, fullPath, user, authStatus = 'ready' }) {
  const { route, params } = resolveRoute(routes, fullPath);
  if (!route || route.access === 'fallback') {
    return {
      decision: 'NOT_FOUND',
      screenId: route ? route.screenId : 'SYS-404',
      layout: route ? route.layout : 'SystemLayout',
      component: route ? route.component : 'NotFoundPage',
      reason: 'No route matched — show 404 page',
    };
  }
  if (authStatus === 'loading' &amp;&amp; (route.access === 'protected' || route.access === 'guestOnly')) {
    return { decision: 'WAIT', component: 'FullPageSpinner', reason: 'Restoring auth session' };
  }
  if (route.access === 'public') {
    return { decision: 'ALLOW', screenId: route.screenId, layout: route.layout, component: route.component, params };
  }
  if (route.access === 'guestOnly') {
    if (user) return { decision: 'REDIRECT', to: ROLE_HOME_PATH[user.role] || '/' };
    return { decision: 'ALLOW', screenId: route.screenId, layout: route.layout, component: route.component, params };
  }
  if (!user) {
    const safeNext = sanitizeNextPath(fullPath, '/');
    return { decision: 'REDIRECT', to: &#96;/login?next=&#36;{encodeURIComponent(safeNext)}&#96; };
  }
  if (!route.allowedRoles.includes(user.role)) {
    return { decision: 'FORBIDDEN', to: '/forbidden' };
  }
  return { decision: 'ALLOW', screenId: route.screenId, layout: route.layout, component: route.component, params };
}

export function getNavItemsForRole(tree, role) {
  return flattenRoutes(tree)
    .filter((r) =&gt; r.navLabel &amp;&amp; Array.isArray(r.navRoles) &amp;&amp; r.navRoles.includes(role))
    .map((r) =&gt; ({ label: r.navLabel, to: r.path, layout: r.layout }));
}</code></pre>

<h4>Demo 1 — Print the nested route tree, audit all 11 SRS screens, and derive menus by role</h4>
<p>Run <code>node chay/wdp301-d4-2-cau-truc-frontend/01-in-cay-route-va-menu.mjs</code> on Node 22. Here is the real output:</p>
<div class="out">=== 1. CAY ROUTE REACT ROUTER CUA CLINICBOOK (NHOM G03) ===
ClinicBook Route Tree (React Router — Team G03)
├─ [PublicLayout] (prefix: /)
│  ├─ /                          (index) | SCR-01  | DoctorListPage             | public    | [GUEST, PATIENT, RECEPTIONIST, ADMIN]
│  ├─ /doctors/:id                       | SCR-02  | DoctorDetailPage           | public    | [GUEST, PATIENT, RECEPTIONIST, ADMIN]
│  ├─ /book/:doctorId                    | SCR-04  | BookingConfirmPage         | protected | [PATIENT]
│  ├─ /my-appointments                   | SCR-05  | MyAppointmentsPage         | protected | [PATIENT]
│  └─ /my-appointments/:id               | SCR-06  | AppointmentDetailPage      | protected | [PATIENT]
├─ [AuthLayout] (prefix: /)
│  ├─ /login                             | SCR-03  | LoginPage                  | guestOnly | [GUEST]
│  └─ /register                          | SCR-03B | RegisterPage               | guestOnly | [GUEST]
├─ [DashboardLayout] (prefix: /staff)
│  ├─ /staff/queue                       | SCR-07  | ReceptionQueuePage         | protected | [RECEPTIONIST]
│  └─ /staff/appointments/:id            | SCR-08  | StaffAppointmentDetailPage | protected | [RECEPTIONIST]
├─ [DashboardLayout] (prefix: /admin)
│  ├─ /admin/doctors                     | SCR-09  | AdminDoctorsPage           | protected | [ADMIN]
│  ├─ /admin/schedules                   | SCR-10  | AdminSchedulesPage         | protected | [ADMIN]
│  └─ /admin/users                       | SCR-11  | AdminUsersPage             | protected | [ADMIN]
└─ [SystemLayout] (prefix: /)
   ├─ /forbidden                         | SYS-403 | ForbiddenPage              | public    | [GUEST, PATIENT, RECEPTIONIST, ADMIN]
   └─ *                                  | SYS-404 | NotFoundPage               | fallback  | [ANY (404)]

=== 2. KIEM TOAN TOAN VEN CAY ROUTE ===
Tong so route khai bao : 14
Du 11 man SRS (SCR-01..SCR-11): OK (thieu: 0)
Khong trung lap path   : OK
Trang he thong 403/404 : OK (/forbidden, *)

=== 3. MENU DIEU HUONG TU SINH THEO VAI TRO (1 NGUON SU THAT) ===
GUEST         -&gt; Bac si (/) | Dang nhap (/login) | Dang ky (/register)
PATIENT       -&gt; Bac si (/) | Lich hen cua toi (/my-appointments)
RECEPTIONIST  -&gt; Bac si (/) | Dieu phoi lich hen (/staff/queue)
ADMIN         -&gt; Bac si (/) | Quan ly bac si (/admin/doctors) | Ca truc &amp; Khung gio (/admin/schedules) | Tai khoan &amp; Quyen (/admin/users)</div>

<h4>Demo 2 — Run 12 role-access scenarios + 5 Open Redirect attack checks</h4>
<p>Now run <code>node chay/wdp301-d4-2-cau-truc-frontend/02-kiem-tra-protected-route.mjs</code>. Every case asserts the exact decision, destination URL, matched layout, and dynamic params:</p>
<div class="out">=== KIEM THU HAM THUAN PROTECTED ROUTE (12 TINH HUONG) ===
PASS | 01. F5 dang khoi phuc phien tai /my-appointments
     | WAIT [App -&gt; FullPageSpinner]
PASS | 02. GUEST vao trang chu /
     | ALLOW [PublicLayout -&gt; DoctorListPage]
PASS | 03. GUEST xem chi tiet bac si /doctors/doc-01
     | ALLOW [PublicLayout -&gt; DoctorDetailPage] params={"id":"doc-01"}
PASS | 04. GUEST bam dat lich /book/doc-01?slot=09:00
     | REDIRECT -&gt; /login?next=%2Fbook%2Fdoc-01%3Fslot%3D09%3A00
PASS | 05. PATIENT da dang nhap nhung mo /login
     | REDIRECT -&gt; /
PASS | 06. RECEPTIONIST da dang nhap nhung mo /login
     | REDIRECT -&gt; /staff/queue
PASS | 07. PATIENT xem chi tiet lich hen /my-appointments/apt-102
     | ALLOW [PublicLayout -&gt; AppointmentDetailPage] params={"id":"apt-102"}
PASS | 08. PATIENT co tinh go /admin/users
     | FORBIDDEN -&gt; /forbidden
PASS | 09. RECEPTIONIST vao /staff/queue
     | ALLOW [DashboardLayout -&gt; ReceptionQueuePage]
PASS | 10. RECEPTIONIST co go /admin/doctors
     | FORBIDDEN -&gt; /forbidden
PASS | 11. ADMIN vao /admin/schedules
     | ALLOW [DashboardLayout -&gt; AdminSchedulesPage]
PASS | 12. ADMIN go duong dan khong ton tai /admin/khong-ton-tai
     | NOT_FOUND [SystemLayout -&gt; NotFoundPage]

=== KIEM THU CHONG OPEN REDIRECT (sanitizeNextPath) ===
PASS | next="/book/doc-01?slot=09:00" =&gt; "/book/doc-01?slot=09:00" (CHAP NHAN)
PASS | next="https://evil.example/phish" =&gt; "/" (CHAN -&gt; VE /)
PASS | next="//evil.example/steal" =&gt; "/" (CHAN -&gt; VE /)
PASS | next="/&#92;evil.example" =&gt; "/" (CHAN -&gt; VE /)
PASS | next="javascript:alert(1)" =&gt; "/" (CHAN -&gt; VE /)

TONG KET: 12 ca route + 5 ca Open Redirect DEU PASS.</div>

<p>Read four subtle details in that output: case 01 keeps the user on <code>/my-appointments</code> during F5 while rendering <code>FullPageSpinner</code>; case 04 preserves the exact slot query string <code>?slot=09:00</code> inside <code>next</code> so the patient lands right back on their chosen slot after login; cases 08 and 10 cleanly return <code>FORBIDDEN</code> instead of kicking logged-in users to <code>/login</code>; and <code>sanitizeNextPath</code> neutralizes all four external/protocol-relative redirect payloads.</p>

<h3>7. Shared naming conventions and ESLint + Prettier setup for the whole team (CQ4.3)</h3>
<p>Imagine five teammates contributing chapters to one report, but one uses single quotes, another uses double quotes, one indents with 2 spaces, and another with 4 spaces. When someone opens a Merge Request on GitLab, the diff lights up 200 lines in red and green even though only 3 lines of logic changed — reviewers miss real bugs in the noise.</p>
<p>Lock down two things in your repository during Iteration 1: (1) a written <strong>naming table</strong> and (2) committed <strong>ESLint + Prettier + VS Code settings</strong> so the editor formats every file identically on save.</p>

<table>
  <thead>
    <tr><th>Artifact type</th><th>Convention</th><th>Good example</th><th>Avoid</th></tr>
  </thead>
  <tbody>
    <tr><td>React component &amp; its file</td><td><code>PascalCase</code></td><td><code>DataTable.jsx</code>, <code>BookingConfirmPage.jsx</code></td><td><code>dataTable.jsx</code>, <code>booking_page.jsx</code></td></tr>
    <tr><td>Custom hook</td><td><code>camelCase</code> starting with <code>use</code></td><td><code>useAuth.js</code>, <code>useDebounce.js</code></td><td><code>AuthHook.js</code>, <code>getPagination.js</code></td></tr>
    <tr><td>Utility, pure helper, API module</td><td><code>camelCase</code> (consistent team-wide)</td><td><code>routeGuard.js</code>, <code>appointmentsApi.js</code></td><td>Mixing <code>RouteGuard.js</code> and <code>date_helper.js</code></td></tr>
    <tr><td>Global constant</td><td><code>UPPER_SNAKE_CASE</code></td><td><code>ROLE_HOME_PATH</code>, <code>MAX_PAGE_SIZE</code></td><td><code>roleHomePath</code></td></tr>
    <tr><td>Route URL &amp; custom CSS class</td><td><code>kebab-case</code></td><td><code>/my-appointments</code>, <code>.cb-page-header</code></td><td><code>/myAppointments</code>, <code>.PageHeader</code></td></tr>
    <tr><td>Event handler prop vs internal handler</td><td><code>on&lt;Event&gt;</code> vs <code>handle&lt;Event&gt;</code></td><td>prop <code>onPageChange</code> → fn <code>handlePageChange</code></td><td><code>clickFn</code>, <code>doStuff</code></td></tr>
  </tbody>
</table>

<p>First, install the runtime UI/routing libraries and the ESLint 9 + Prettier dev tools (including <code>globals</code> so ESLint recognizes browser globals like <code>document</code> and <code>window</code>), and declare the <code>lint</code>, <code>format</code>, and <code>format:check</code> scripts in <code>client/package.json</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Inside client/ — install UI &amp; routing runtime packages</span>
npm install bootstrap react-bootstrap react-router-dom

<span class="tok-comment"># Inside client/ — install ESLint 9 + React plugins + globals + Prettier</span>
npm install -D eslint @eslint/js globals eslint-plugin-react-hooks eslint-plugin-react-refresh prettier eslint-config-prettier

<span class="tok-comment"># client/package.json — add these scripts so teammates and CI run identical checks
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  }
}</span></code></pre>

<p>Next, commit these three configuration files inside <code>client/</code> (illustration for your Vite + React repo using ESLint 9 Flat Config and <code>eslint-config-prettier</code> so ESLint and Prettier never fight over formatting). Pay close attention to <code>languageOptions</code> and <code>varsIgnorePattern: '^[A-Z_]'</code>: without <code>parserOptions.ecmaFeatures.jsx: true</code>, ESLint 9 throws a parse error on every <code>&lt;</code> in JSX files; without <code>globals: globals.browser</code>, <code>document</code> and <code>window</code> fail <code>no-undef</code>; and without <code>varsIgnorePattern: '^[A-Z_]'</code>, imported JSX components like <code>Spinner</code>, <code>Table</code>, and <code>Modal</code> are falsely flagged as unused variables:</p>

<pre><code class="language-javascript"><span class="tok-comment">// client/eslint.config.js (ESLint 9 Flat Config + Vite React JSX + Prettier)</span>
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import prettierConfig from 'eslint-config-prettier';

export default [
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  prettierConfig, <span class="tok-comment">// MUST be last: disables ESLint formatting rules that conflict with Prettier</span>
];

<span class="tok-comment">/* client/.prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
*/</span>

<span class="tok-comment">/* .vscode/settings.json (commit to repo so every teammate's VS Code formats identically)
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  }
}
*/</span></code></pre>

<p><strong>Case-sensitivity warning across OSes:</strong> Windows and macOS default filesystems are case-insensitive, so <code>import { DataTable } from './datatable'</code> works locally on your laptop — then immediately crashes <code>vite build</code> on a Linux GitLab CI runner (which is case-sensitive). Always match exact casing in imports and run <code>npm run lint &amp;&amp; npm run build</code> before opening a Merge Request (covered in detail in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>).</p>

<h3>8. Deliverable artifact: ready-to-adapt Frontend Architecture Spec &amp; pre-review checklist</h3>
<p>Do not keep these decisions in a chat thread that disappears after two days. Copy the full template in <code>chay/wdp301-d4-2-cau-truc-frontend/quy-uoc-frontend-clinicbook-g03.md</code> into your <strong>SDS</strong> document on OneDrive (Frontend Design section) and commit a copy as <code>client/CONTRIBUTING.md</code> on GitLab:</p>

<pre><code class="language-text"># Frontend Architecture &amp; Convention Spec — ClinicBook (Team G03)
1. UI Kit &amp; Theme (CQ4.1):
   - React + Vite + Bootstrap 5 + React-Bootstrap (no bootstrap.bundle.min.js)
   - Central tokens in client/src/styles/theme.css (--bs-primary, .btn-primary --bs-btn-*, --cb-status-*)
2. Folder Layout &amp; Dependency Rule (CQ4.3):
   - app/routes -&gt; layouts &amp; features/{auth,doctors,appointments,admin} -&gt; components/common -&gt; lib
   - Pure routeConfig.js &amp; routeGuard.js live in lib/; forbidden: components/common -&gt; features/* or features/* -&gt; features/other
3. Shared Components (CQ4.1):
   - DataTable, PaginationBar, FormField, ConfirmModal (domain-agnostic props)
4. Route &amp; Access Matrix:
   - PublicLayout (SCR-01,02,04,05,06) | AuthLayout (SCR-03 guestOnly; LoginPage filters ?next= via sanitizeNextPath)
   - DashboardLayout (/staff/* RECEPTIONIST, /admin/* ADMIN) | SystemLayout (/forbidden, *)
   - Security note: ProtectedRoute is UX only; API enforces requireAuth + requireRole + IDOR check
5. Quality Gate &amp; Scripts (client/package.json):
   - Naming: PascalCase components, useCamelCase hooks, UPPER_SNAKE constants, kebab-case URLs
   - Scripts: "lint": "eslint .", "format": "prettier --write .", "format:check": "prettier --check ."
   - Pre-MR check: npm run lint &amp;&amp; npm run format:check &amp;&amp; npm run build &amp;&amp; node route-guard tests</code></pre>

<p><strong>Self-check before your 45-minute On-going Assessment</strong> (note: your class lecturer sets the official grading rubric per FLM sylID 12037 — use this as a practical engineering readiness checklist):</p>
<table>
  <thead>
    <tr><th>Check item</th><th>How to verify in 2 minutes</th></tr>
  </thead>
  <tbody>
    <tr><td>Visual consistency across screens (CQ4.1)</td><td>Click through 4 screens built by different teammates: same navbar/sidebar, button color, font, and table spacing</td></tr>
    <tr><td>Real component reuse (CQ4.1 &amp; LOC quality)</td><td>Search repo for <code>&lt;DataTable</code>, <code>&lt;PaginationBar</code>, <code>&lt;FormField</code>, <code>&lt;ConfirmModal</code> — each appears in multiple feature screens</td></tr>
    <tr><td>Clean folder &amp; naming discipline (CQ4.3)</td><td>No flat dumping ground of 30+ components; zero imports from <code>components/common/</code> back into <code>features/</code></td></tr>
    <tr><td>Route guard edge cases</td><td>F5 on a protected page does not flash <code>/login</code>; wrong role lands on <code>/forbidden</code>; unknown URL lands on 404</td></tr>
    <tr><td>Lint &amp; build clean</td><td><code>npm run lint</code> and <code>npm run build</code> pass with zero errors on a fresh clone</td></tr>
  </tbody>
</table>

<h3>🎯 What the lecturer asks</h3>
<p>During Iteration 1–2 reviews and the 45-minute Final Presentation, lecturers routinely ask CQ4.1, CQ4.3, and CLO3 questions like these:</p>
<ol>
  <li><strong>(CQ4.1) "Which UI template or theme did your team choose, why React-Bootstrap instead of raw CSS, and how do you keep five teammates' screens visually consistent?"</strong>
    <ul>
      <li><em>Strong answer:</em> "We follow the syllabus stack using Bootstrap 5 with React-Bootstrap so we get responsive 12-column grids and accessible Modal/Table/Form primitives without fighting the DOM via Bootstrap's jQuery/JS bundle. All primary colors, typography, and appointment status colors live in one <code>theme.css</code> token file, and every list/form uses our four shared components in <code>components/common/</code>."</li>
      <li><em>Weak answer:</em> "We downloaded a free template from GitHub and each person styled their own pages with inline CSS." — <em>Why it hurts:</em> Shows zero team architecture and explains why your buttons and fonts clash during the live demo.</li>
    </ul>
  </li>
  <li><strong>(CQ4.1 &amp; LOC) "Which shared components did you build? Does reusing one <code>DataTable</code> reduce your individual LOC score?"</strong>
    <ul>
      <li><em>Strong answer:</em> "We extracted <code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, and <code>ConfirmModal</code> into <code>components/common/</code>. Under FLM sylID 12037, LOC is evaluated by complexity and quality, so duplicated code tends to be rated poorly — one well-designed reusable component with loading/empty states demonstrates stronger design quality than five duplicated HTML tables, while freeing teammates to focus on business logic."</li>
      <li><em>Weak answer:</em> "We avoided shared components so each member could have more lines of code." — <em>Why it is weak:</em> Because FLM evaluates LOC by complexity and quality, copy-pasted code is likely to be rated poorly on design quality and does not hold up well under CQ4.1.</li>
    </ul>
  </li>
  <li><strong>(CQ4.3) "Explain your front-end folder structure and naming rules. How does this prevent merge conflicts?"</strong>
    <ul>
      <li><em>Strong answer:</em> "We organize by domain feature (<code>features/auth</code>, <code>doctors</code>, <code>appointments</code>, <code>admin</code>) plus shared layers (<code>components/common</code>, <code>layouts</code>, <code>app/routes</code>) with a one-way dependency rule. Each member owns a vertical feature folder and runs shared ESLint + Prettier on save, so our Merge Requests rarely touch the same files or argue over formatting."</li>
      <li><em>Weak answer:</em> "Everything is inside <code>src/components/</code> and <code>src/pages/</code>; whoever pushes last resolves the conflict." — <em>Why it hurts:</em> Fails CQ4.3 and guarantees painful integration right before assessment day.</li>
    </ul>
  </li>
  <li><strong>(CLO3 Security) "Your team wrapped <code>/admin/users</code> in <code>ProtectedRoute</code>. Does that guarantee a patient cannot access admin user data?"</strong>
    <ul>
      <li><em>Strong answer:</em> "No. <code>ProtectedRoute</code> runs in the browser and only controls UI navigation (UX). A patient could edit local state or call <code>GET /api/v1/admin/users</code> directly with Postman or curl. Real enforcement happens on the Express backend via <code>requireAuth</code>, <code>requireRole('ADMIN')</code>, and ownership checks."</li>
      <li><em>Weak answer:</em> "Yes, because we hid the Admin menu and blocked the <code>/admin/users</code> route in React Router." — <em>Why it hurts:</em> Confusing client-side hiding with server-side authorization is a major security red flag.</li>
    </ul>
  </li>
</ol>
<p><strong>Quick scenario check (test yourself):</strong></p>
<ul>
  <li><strong>Scenario A:</strong> A logged-in Receptionist presses F5 on <code>/staff/queue</code> and gets instantly kicked to <code>/login</code>, even though their session cookie is still valid. What is the most likely bug? <strong>Answer:</strong> <code>ProtectedRoute</code> checks <code>if (!user)</code> before checking <code>if (authStatus === 'loading')</code>, redirecting before the initial session restore request finishes.</li>
  <li><strong>Scenario B:</strong> A teammate imports <code>APPOINTMENT_STATUS_LABELS</code> from <code>features/appointments/constants.js</code> inside <code>components/common/DataTable.jsx</code>. Why should you request a change during code review? <strong>Answer:</strong> It violates unidirectional dependencies and couples a shared primitive to one feature; pass a <code>render(row)</code> function in <code>columns</code> from the appointment page instead.</li>
</ul>

<h3>How teams do it in industry</h3>
<ul>
  <li><strong>Design Systems &amp; Storybook:</strong> Mid-to-large product teams document shared components in Storybook so developers and designers can preview every state (default, loading, error, disabled) in isolation before plugging them into screens.</li>
  <li><strong>TypeScript + Path Aliases:</strong> Instead of fragile relative paths like <code>../../../../components/common/DataTable</code>, Vite/tsconfig configures <code>@/components/common/DataTable</code> and TypeScript catches wrong prop names at compile time before the browser ever opens.</li>
  <li><strong>Route-level Code Splitting:</strong> Admin screens are wrapped in <code>React.lazy()</code> + <code>Suspense</code> so a patient visiting the public homepage does not download heavy admin bundle code (see <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">React Lesson 8.3</a>).</li>
  <li><strong>Automated lint gates &amp; component tests:</strong> Teams pair ESLint/Prettier with pre-commit hooks and CI checks (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>), and verify shared components using Testing Library (<a href="/courses/testing/learn?lessonSlug=tst-6-1-testing-library">Testing Lesson 6.1</a>).</li>
</ul>

<div class="note-ct"><strong>Real-world note — cuongthai.com:</strong> The live <code>cuongthai.com</code> platform runs a Next.js (React) front end talking to its Node.js + Express + TypeScript backend. Keeping shared layouts, navigation shells, and reusable UI components separated from individual feature modules (such as courses, articles, and the built-in <strong>CT Work</strong> project board) is what lets one platform grow across many sections without breaking visual consistency.</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Tell me about how your team structured the React front end in your university project." (OJT STAR question)</strong>
    <p><em>Answer frame (STAR):</em> <strong>Situation:</strong> Four-to-five students building a multi-role MERN app across four iterations. <strong>Task:</strong> Prevent merge conflicts and inconsistent UI across 11 screens. <strong>Action:</strong> Standardized on React-Bootstrap with one <code>theme.css</code>, split code into feature folders with unidirectional imports, extracted <code>DataTable</code>/<code>PaginationBar</code>/<code>FormField</code>/<code>ConfirmModal</code>, and committed shared ESLint + Prettier configs. <strong>Result:</strong> Teammates shipped features in parallel with consistent UI and clean Merge Requests.</p>
  </li>
  <li><strong>"How do you implement role-based protected routes in React Router, and what security limit does it have?"</strong>
    <p><em>Short answer:</em> Cover all five routing checks from Section 5 (where <code>ProtectedRoute</code> itself condenses into three core checks in order: session loading → <code>FullPageSpinner</code> to avoid F5 flashes; unauthenticated → redirect to <code>/login?next=</code> sanitized against Open Redirect in both the guard and <code>LoginPage</code>; and unauthorized role → redirect to <code>/forbidden</code>; paired with <code>GuestOnlyRoute</code> for <code>/login</code> and a <code>*</code> fallback for 404). Always emphasize that client-side route guards are UX only — real authorization is enforced by the backend API.</p>
  </li>
  <li><strong>"How do you design a reusable <code>DataTable</code> or <code>ConfirmModal</code> without it turning into a monster full of boolean flags?"</strong>
    <p><em>Short answer:</em> Keep the shared component domain-agnostic and rely on composition (<code>columns[].render</code> or <code>children</code>) instead of feature-specific boolean props. If a screen needs a custom status badge or action dropdown, the feature screen supplies the render function while the shared table owns only layout, loading, and empty states.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Apply this lesson directly to the capstone project topic you picked in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a> (<strong>Team mode:</strong> split tasks across your 4–6 members on GitLab; <strong>Solo mode:</strong> complete steps 1–5 yourself using separate feature branches):</p>
  <ol>
    <li><strong>Lock your theme &amp; folder tree:</strong> Create <code>client/src/styles/theme.css</code> overriding both <code>--bs-primary</code> and <code>.btn-primary</code> (<code>--bs-btn-*</code>) plus status tokens, and scaffold <code>app/routes/</code>, <code>components/common/</code>, <code>layouts/</code>, <code>lib/</code>, and one <code>features/&lt;domain&gt;/</code> folder per module in your SRS.</li>
    <li><strong>Copy and adapt the route config:</strong> Copy <code>chay/wdp301-d4-2-cau-truc-frontend/route-config.mjs</code> and <code>route-guard.mjs</code> to your workspace, replacing ClinicBook's screens and roles with your own project's screens, layouts, and roles.</li>
    <li><strong>Run the route tree &amp; guard verification:</strong> Run <code>node 01-in-cay-route-va-menu.mjs</code> and <code>node 02-kiem-tra-protected-route.mjs</code> (adapted to your roles) to verify zero duplicate paths, zero missing SRS screens, proper 403/404 handling, and Open Redirect blocking.</li>
    <li><strong>Build your first two shared components:</strong> Implement <code>DataTable.jsx</code> and <code>ConfirmModal.jsx</code> in <code>components/common/</code> using React-Bootstrap and reuse them on at least two different screens.</li>
    <li><strong>Commit shared quality configs &amp; scripts:</strong> Install the packages from Section 7 (including <code>globals</code>), add the <code>lint</code>, <code>format</code>, and <code>format:check</code> scripts to <code>client/package.json</code>, and commit <code>eslint.config.js</code>, <code>.prettierrc</code>, <code>.vscode/settings.json</code>, and your adapted <code>client/CONTRIBUTING.md</code> to GitLab.</li>
  </ol>
  <p><strong>Done when:</strong> Your adapted route-tree script prints every SRS screen with <code>missing: 0</code>, all role-access and Open Redirect assertions print <code>PASS</code>, <code>npm run lint</code> and <code>npm run format:check</code> exit with code <code>0</code>, and at least two feature screens render the shared <code>DataTable</code> and <code>ConfirmModal</code> cleanly.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Design Tokens</span><span class="v">Centralized CSS variables for colors, typography, spacing, and status states shared across all screens.</span></div>
  <div class="kv"><span class="k">Feature-based Structure</span><span class="v">Organizing source files by business domain (<code>features/doctors</code>, <code>features/appointments</code>) rather than flat file types.</span></div>
  <div class="kv"><span class="k">Unidirectional Dependency</span><span class="v">Rule that imports flow only from app/features down to shared primitives and utilities, never backward.</span></div>
  <div class="kv"><span class="k">Domain-agnostic Component</span><span class="v">A reusable UI primitive (like <code>DataTable</code> or <code>ConfirmModal</code>) that knows nothing about specific business entities.</span></div>
  <div class="kv"><span class="k">Layout Route &amp; <code>&lt;Outlet /&gt;</code></span><span class="v">A parent React Router route rendering shared page chrome (navbar/sidebar) with an inner slot for nested child pages.</span></div>
  <div class="kv"><span class="k">ProtectedRoute</span><span class="v">A client-side guard component that checks loading state, authentication, and allowed roles before rendering <code>&lt;Outlet /&gt;</code>.</span></div>
  <div class="kv"><span class="k">Open Redirect</span><span class="v">A vulnerability where an unvalidated <code>?next=</code> redirect parameter sends logged-in users to an attacker's external domain.</span></div>
  <div class="kv"><span class="k">Flat Config (ESLint 9)</span><span class="v">Modern single-file JavaScript ESLint configuration (<code>eslint.config.js</code>) paired with <code>eslint-config-prettier</code>.</span></div>
  <div class="kv"><span class="k">Over-abstraction</span><span class="v">Packing too many screen-specific boolean flags into one shared component until it becomes fragile and hard to change.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Standardizing on <strong>React-Bootstrap</strong> (matching FLM sylID 12037) with one central <code>theme.css</code> token file keeps a 4–6 student team visually consistent from Iteration 1.</li>
  <li>A <strong>feature-based folder structure</strong> paired with unidirectional imports prevents merge conflicts and circular dependencies across iterations.</li>
  <li>Writing <code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, and <code>ConfirmModal</code> once as domain-agnostic primitives improves UX consistency and code quality for LOC evaluation.</li>
  <li>Nested <strong>Layout Routes</strong> (<code>PublicLayout</code>, <code>AuthLayout</code>, <code>DashboardLayout</code>) and a pure-function <strong>ProtectedRoute</strong> guard cleanly handle F5 loading, <code>guestOnly</code>, 401→<code>/login?next=</code> (sanitized against Open Redirect), 403→<code>/forbidden</code>, and 404→<code>*</code>.</li>
  <li><code>ProtectedRoute</code> on the client is <strong>UX only</strong> — real authorization always belongs in your Express API middleware.</li>
  <li>Committing shared <strong>ESLint 9 + Prettier + VS Code settings</strong> and a written <code>CONTRIBUTING.md</code> eliminates formatting noise in GitLab Merge Requests and catches OS case-sensitivity bugs early.</li>
</ul>

<a class="link-card" href="https://react.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">React Official Documentation</span><span class="lc-sub">Reference for component composition, thinking in React, props, and keeping components pure.</span></span>
</a>
<a class="link-card" href="https://reactrouter.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">React Router Official Docs</span><span class="lc-sub">Authoritative guide to nested routes, layout routes with Outlet, Navigate, and fallback 404 routes.</span></span>
</a>
<a class="link-card" href="https://getbootstrap.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🎨</span>
  <span class="lc-body"><span class="lc-title">Bootstrap 5 Documentation</span><span class="lc-sub">Grid system, spacing utilities, and CSS custom properties (--bs-*) for customizing your team theme.</span></span>
</a>
<a class="link-card" href="https://react-bootstrap.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">React-Bootstrap Documentation</span><span class="lc-sub">React-native Bootstrap components (Table, Pagination, Form, Modal, Navbar) that work cleanly with React state.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Why access control must always be enforced on the server API, never relying on client-side route guards alone.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 4 · Bài 4.2 · Iteration 1–2 (Buổi 11–30 FLM · CLO2, CLO3, CLO4)</span>
<h2>Cấu trúc front end React cho cả nhóm: theme, component dùng chung, định tuyến và route bảo vệ</h2>
<p class="lead">Tự code một bài tập React nhỏ thì rất dễ; nhưng cùng 4–6 thành viên xây một ứng dụng web hơn chục màn hình suốt 4 iteration WDP301 mà không xung đột Git liên miên, không lệch tông nút bấm và không hỏng phân luồng theo vai trò thì bắt buộc phải có cấu trúc ngay từ đầu. Trong bài này, bạn sẽ chốt một bộ theme React-Bootstrap thống nhất, tổ chức cây thư mục theo tính năng kèm các component dùng chung, thiết kế route lồng nhau có route bảo vệ theo vai trò, và tự kiểm chứng logic chặn route bằng script Node.js chạy thật.</p>

<div class="callout ok"><strong>Vị trí trong giáo trình WDP301 (FLM sylID 12037):</strong> Bài này ứng với <strong>Buổi 11–30</strong> (Pha <strong>CONSTRUCTION — Iteration 1–2</strong>: thiết kế và lập trình tầng giao diện song song với REST API). Mục tiêu chính là <strong>CLO3</strong> (thành thạo lập trình front end React + Bootstrap theo nhu cầu doanh nghiệp), bổ trợ <strong>CLO2</strong> (thiết kế module mã sạch) và <strong>CLO4</strong> (kỷ luật quy ước nhóm). Bài trả lời trực tiếp hai câu hỏi kiến tạo <strong>CQ4.1</strong> (chọn theme/template UI và component dùng chung) và <strong>CQ4.3</strong> (tổ chức mã thành thư mục, vai trò và quy ước đặt tên), đồng thời mở đường cho <strong>CQ6.1</strong> (dữ liệu, component và sự kiện từng màn). Phần nền React căn bản bạn đã học ở <a href="/academy/courses/front-end-web-development-with-react">FER202</a> và xem mẫu axios cơ bản ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Bài 4.1</a>; ở đây ta dồn toàn lực vào <em>kiến trúc làm dự án nhóm</em>. Phần API client có interceptor, trạng thái tải/lỗi, form và state dùng chung sẽ học ngay ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a>.</div>

<h3>1. Vì sao front end nhóm 5 người hay biến thành "chợ trời" sau 2 tuần?</h3>
<p>Hãy tưởng tượng một nhóm WDP301 bước vào buổi review On-going Assessment 1 (45 phút mỗi nhóm). Năm sinh viên chia nhau 11 màn hình của đề tài mẫu <strong>ClinicBook (Nhóm G03)</strong> từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-4-thu-thap-yeu-cau">Bài 1.4</a> và bắt tay vào code ngay mà chưa thống nhất cấu trúc:</p>
<ul>
  <li>Bạn A dựng danh sách bác sĩ bằng CSS thuần với nút màu xanh dương đậm.</li>
  <li>Bạn B tải một mẫu trang quản trị trên mạng với nút màu xanh lá và phông chữ khác hẳn.</li>
  <li>Bạn C chép-dán (copy-paste) nguyên đoạn <code>&lt;table&gt;</code> dài 90 dòng sang ba màn hình khác nhau, mỗi nơi sửa khoảng cách một kiểu.</li>
  <li>Bạn D và E nhét toàn bộ 35 tệp JSX phẳng lỳ vào một thư mục <code>src/components/</code> rồi tối nào cũng sửa chung một tệp <code>App.jsx</code>, dẫn đến xung đột hợp nhất Git (merge conflict) đỏ rực ngay sát giờ nộp bài.</li>
</ul>
<p>Cảnh đó giống hệt năm đội thợ cùng xây một dãy nhà phố mà không có bản vẽ mặt tiền chung: nhà xây gạch đỏ, nhà ốp kính xanh, mái nhà cao thấp lệch nhau. Nhìn riêng từng căn thì vẫn có tường có cửa, nhưng ghép thành một sản phẩm thì trông chắp vá và rất khó bảo trì.</p>
<p>Điều này liên quan trực tiếp tới tiêu chí đánh giá môn WDP301. Theo FLM sylID 12037 (xem <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>), giảng viên đánh giá <strong>LOC</strong> (Lines of Code — số dòng mã quy đổi) dựa trên <strong>độ phức tạp và chất lượng màn hình/chức năng</strong> (180 LOC quy đổi/sinh viên mỗi lần On-going Assessment; 720 LOC quy đổi cho Thuyết trình cuối — hãy hỏi giảng viên bảng quy đổi cụ thể của lớp). Vì FLM chấm LOC theo độ phức tạp và chất lượng, nên mã lặp chép-dán năm cái bảng và năm hộp thoại xác nhận rất dễ bị đánh giá thấp về chất lượng thiết kế, dễ phát sinh lỗi và khó thuyết phục khi trả lời CQ4.1.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d4-2-cau-truc-frontend-a1.webp" alt="Minh hoạ kiến trúc front end React cho cả nhóm: bộ biến màu theme và bốn component dùng chung cấp cho ba khung vỏ Layout, đi qua cổng bảo vệ route theo vai trò để đẩy khách chưa đăng nhập về trang đăng nhập, chặn vai trò sai quyền và mở đúng màn hình cho vai trò hợp lệ"></p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Một bộ UI + tệp biến màu theme tập trung (CQ4.1)</div><div class="lz-nsub">Thống nhất dùng React-Bootstrap với một tệp <code>theme.css</code> duy nhất để mọi màn hình dùng chung màu chủ đạo, phông chữ, bo góc và màu trạng thái.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thư mục theo tính năng + luật phụ thuộc một chiều (CQ4.3)</div><div class="lz-nsub">Chia màn hình theo miền tính năng (<code>auth</code>, <code>doctors</code>, <code>appointments</code>, <code>admin</code>) để mỗi thành viên làm chủ vùng mã riêng, hạn chế tối đa xung đột trên GitLab.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bốn component dùng chung trung lập nghiệp vụ (CQ4.1)</div><div class="lz-nsub">Viết một lần <code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code> và <code>ConfirmModal</code> trong <code>components/common/</code> rồi tái sử dụng trên toàn dự án.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cây route tập trung + ProtectedRoute thuần + bộ lint</div><div class="lz-nsub">Điều khiển layout, chặn quyền theo vai trò, trang 403/404 và menu từ một nguồn sự thật, khoá chất lượng bằng ESLint và Prettier dùng chung.</div></div></div>
</div>

<h3>2. Chọn bộ UI / Theme thống nhất: React-Bootstrap (đúng FLM), Tailwind hay MUI? (CQ4.1)</h3>
<p>Đọc kỹ mô tả môn WDP301 trong FLM sylID 12037, bạn sẽ thấy giáo trình nêu đích danh <strong>React và Bootstrap</strong> ("front-end (React, Bootstrap) theo nhu cầu doanh nghiệp"). Lý do rất thực tế: trong một đồ án kéo dài 1 học kỳ với 4 iteration, bạn không được cộng điểm vì tự viết hộp thoại (modal) hay thanh điều hướng responsive từ CSS trắng — bạn ăn điểm nhờ luồng nghiệp vụ sạch, giao diện đồng bộ và tích hợp chạy mượt với API.</p>
<p>Tuy nhiên, giảng viên review hoặc phỏng vấn viên OJT vẫn rất hay hỏi vì sao nhóm chọn Bootstrap thay vì Tailwind CSS hay Material UI (MUI). Hãy nắm chắc bảng đánh đổi định tính sau:</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Bootstrap 5 + React-Bootstrap</th><th>Tailwind CSS</th><th>MUI (Material UI)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Độ dễ tiếp cận cho nhóm nhiều trình độ</strong></td><td>Dễ nhất — hệ lưới 12 cột quen thuộc, tên component rõ nghĩa (<code>Container</code>, <code>Row</code>, <code>Col</code>, <code>Table</code>, <code>Modal</code>)</td><td>Trung bình — gõ nhanh khi đã quen, nhưng JSX nhiều class tiện ích rất dễ rối nếu nhóm không tách component kỹ</td><td>Trung bình — hệ props và cú pháp <code>sx</code>/theme phong phú, cần đọc tài liệu kỹ</td></tr>
    <tr><td><strong>Component quản trị có sẵn</strong></td><td>Mạnh — có sẵn Navbar, Table, Pagination, Modal, báo lỗi Form, Alert, Spinner</td><td>Mặc định không có sẵn — phải ghép thêm thư viện headless (chỉ có hành vi, chưa có sẵn giao diện) hoặc tự làm modal/dropdown</td><td>Rất mạnh — đủ bộ component, DataGrid, Dialog, Snackbar</td></tr>
    <tr><td><strong>Khả năng tuỳ biến giao diện</strong></td><td>Gọn gàng qua biến CSS (<code>--bs-primary</code> kèm biến riêng của component như <code>--bs-btn-*</code>) trong một tệp theme, hoặc biên dịch Bootstrap Sass (<code>&#36;primary</code>)</td><td>Tự do cao nhất — rất hợp khi bám bản thiết kế Figma riêng</td><td>Mang đậm phong cách Material Design; muốn đổi hẳn diện mạo phải ghi đè nhiều</td></tr>
    <tr><td><strong>Độ phù hợp cho WDP301 (1 học kỳ)</strong></td><td><strong>Mặc định khuyên dùng</strong> — khớp đúng FLM, cả nhóm 4–6 người vào guồng ngay Ngày 1</td><td>Rất tốt nếu cả nhóm đã quen Tailwind và thống nhất bọc sẵn component dùng chung</td><td>Hợp với đồ án thiên về trang quản trị nếu cả nhóm đã quen MUI</td></tr>
  </tbody>
</table>

<p>Dù chọn bộ UI nào, cả nhóm cần chốt <strong>một kỷ luật ngay từ Ngày 1</strong>: cấm viết mã màu rời rạc như <code>#1976d2</code> hay <code>#0a58ca</code> rải rác trong từng trang. Hãy gom toàn bộ <strong>Design Tokens</strong> (biến thiết kế dùng chung cho màu sắc, phông chữ, bo góc và màu trạng thái lịch hẹn) vào đúng một tệp <code>client/src/styles/theme.css</code> và nạp một lần duy nhất ở <code>main.jsx</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// client/src/main.jsx — nạp CSS của Bootstrap trước, sau đó nạp biến theme của nhóm</span>
import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/theme.css';
import App from './app/App';

ReactDOM.createRoot(document.getElementById('root')).render(
  &lt;React.StrictMode&gt;
    &lt;App /&gt;
  &lt;/React.StrictMode&gt;
);

<span class="tok-comment">/* client/src/styles/theme.css — nguồn sự thật duy nhất về màu &amp; font cho ClinicBook G03
:root {
  --bs-primary: #0f766e;
  --bs-primary-rgb: 15, 118, 110;
  --bs-link-color: #0f766e;
  --bs-link-hover-color: #115e59;
  --bs-body-font-family: 'Inter', system-ui, -apple-system, sans-serif;
  --bs-border-radius: 0.5rem;
  --cb-sidebar-width: 240px;
  --cb-status-pending: #d97706;
  --cb-status-confirmed: #0f766e;
  --cb-status-cancelled: #dc2626;
}
/* Bootstrap 5.3 ghi sẵn màu nút trên biến riêng --bs-btn-* của .btn-primary,
   nên chỉ ghi đè --bs-primary đơn lẻ sẽ KHÔNG đổi màu &lt;Button variant="primary" /&gt; */
.btn-primary {
  --bs-btn-bg: #0f766e;
  --bs-btn-border-color: #0f766e;
  --bs-btn-hover-bg: #115e59;
  --bs-btn-hover-border-color: #115e59;
  --bs-btn-active-bg: #134e4a;
  --bs-btn-active-border-color: #134e4a;
  --bs-btn-disabled-bg: #0f766e;
  --bs-btn-disabled-border-color: #0f766e;
}
.cb-page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
}
*/</span></code></pre>

<p><strong>Lưu ý quan trọng về Bootstrap 5.3:</strong> chỉ ghi đè <code>--bs-primary</code> và <code>--bs-primary-rgb</code> là <strong>chưa đủ</strong> để đổi màu nút chính! Bản CSS biên dịch sẵn của Bootstrap 5.3 chỉ dùng <code>--bs-primary</code> cho các lớp tiện ích như <code>text-primary</code>, <code>bg-primary</code>, liên kết và <code>Spinner</code>, còn nút <code>.btn-primary</code> lại ghi cứng mã màu xanh <code>#0d6efd</code> vào bộ biến riêng <code>--bs-btn-bg</code>, <code>--bs-btn-border-color</code>, <code>--bs-btn-hover-bg</code>, <code>--bs-btn-active-bg</code>. Để mọi nút <code>&lt;Button variant="primary" /&gt;</code> thực sự đồng màu chủ đạo trên toàn dự án, bạn cần ghi đè thêm khối <code>.btn-primary</code> (và <code>.btn-outline-primary</code> nếu dùng) như trên, hoặc biên dịch Bootstrap từ mã nguồn Sass với <code>&#36;primary: #0f766e;</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cài Bootstrap rồi import luôn <code>bootstrap.bundle.min.js</code> chạy chung với React.</strong> JavaScript thuần của Bootstrap tự chọc thẳng vào DOM thật của trình duyệt (tự bật class <code>.show</code>, tự chèn lớp nền mờ modal, tự gắn sự kiện ngoài React). Điều đó xung đột trực tiếp với <strong>Virtual DOM</strong> (DOM ảo) của React: hộp thoại mở ra rồi không đóng được, chuyển trang xong vẫn còn màn xám khoá cứng cả giao diện, hoặc mất trạng thái khi re-render. Hãy <strong>chỉ</strong> import <code>bootstrap/dist/css/bootstrap.min.css</code> và dùng toàn bộ component tương tác qua gói <code>react-bootstrap</code> (<code>&lt;Modal&gt;</code>, <code>&lt;Dropdown&gt;</code>, <code>&lt;Navbar.Collapse&gt;</code>) điều khiển bằng state của React.</p></div>

<p>Muốn học sâu hơn về cách chọn phong cách viết CSS (CSS Modules hay Tailwind) cho dự án React lớn, xem thêm <a href="/courses/react/learn?lessonSlug=rx-13-2-hook-styling">React Bài 13.2</a>.</p>

<h3>3. Cây thư mục theo feature + components/common + layouts và luật phụ thuộc một chiều (CQ4.3)</h3>
<p>Ở các bài lab cá nhân môn FER202, chia thư mục <strong>theo loại tệp</strong> (<code>src/pages/</code>, <code>src/components/</code>, <code>src/hooks/</code>, <code>src/services/</code>) trông rất gọn. Nhưng khi nhóm 5 người xây 11+ màn hình qua 4 iteration, chia theo loại tệp sẽ làm chậm cả đội: muốn sửa một lỗi nhỏ ở luồng đặt lịch, bạn phải mở bốn thư mục cách xa nhau, và hai thành viên làm hai chức năng khác nhau lại cứ chạm mặt nhau trong cùng thư mục.</p>
<p>Hãy liên tưởng tới bếp của một nhà hàng: người ta chia theo <strong>trạm món</strong> (trạm phở, trạm cơm, trạm đồ uống, cộng thêm một kho gia vị dùng chung) chứ không dồn tất cả bát đũa nguyên liệu của mọi món vào ba cái rổ khổng lồ. Với front end React làm nhóm, mô hình thực chiến nhất là <strong>thư mục theo tính năng (feature-based)</strong> kết hợp khu hạ tầng dùng chung (<code>components/common/</code>, <code>layouts/</code>, <code>app/routes/</code>, <code>lib/</code>):</p>

<pre><code class="language-text">client/
├── eslint.config.js               # Cau hinh ESLint 9 (Flat Config) dung chung
├── .prettierrc                    # Quy tac dinh dang Prettier dung chung
├── .env.example                   # VITE_API_BASE_URL=http://localhost:5000/api/v1
└── src/
    ├── main.jsx                   # Diem khoi chay (Bootstrap CSS + theme.css + App)
    ├── app/
    │   ├── App.jsx                # AuthProvider + BrowserRouter + AppRoutes
    │   └── routes/
    │       ├── ProtectedRoute.jsx # Lop chan quyen theo role boc quanh &lt;Outlet /&gt;
    │       ├── GuestOnlyRoute.jsx # Day nguoi da dang nhap khoi /login, /register
    │       └── AppRoutes.jsx      # Cay React Router long nhau (layouts + 403 + 404)
    ├── components/
    │   └── common/                # Component dung chung trung lap nghiep vu
    │       ├── DataTable.jsx
    │       ├── PaginationBar.jsx
    │       ├── FormField.jsx
    │       ├── ConfirmModal.jsx
    │       ├── PageHeader.jsx
    │       └── FullPageSpinner.jsx
    ├── layouts/                   # Khung vo trang boc quanh &lt;Outlet /&gt;
    │   ├── PublicLayout.jsx       # Navbar + Footer (SCR-01, 02, 04, 05, 06)
    │   ├── AuthLayout.jsx         # Khung the giua man hinh (SCR-03 /login, /register)
    │   ├── DashboardLayout.jsx    # Sidebar + Topbar (SCR-07..11 cho Le tan / Admin)
    │   └── SystemLayout.jsx       # Khung gon cho trang 403 va 404
    ├── features/                  # Lat cat doc khop SRS cua ClinicBook
    │   ├── auth/                  # SCR-03: LoginPage, RegisterPage, AuthContext, authApi
    │   ├── doctors/               # SCR-01, SCR-02: DoctorListPage, DoctorDetailPage, DoctorCard
    │   ├── appointments/          # SCR-04..08: BookingConfirmPage, MyAppointmentsPage, ReceptionQueuePage
    │   └── admin/                 # SCR-09..11: AdminDoctorsPage, AdminSchedulesPage, AdminUsersPage
    ├── lib/                       # Tien ich thuan: apiClient.js (Bai 4.3), formatDate.js, routeConfig.js, routeGuard.js
    └── styles/                    # theme.css, global.css</code></pre>

<p>Cây thư mục đẹp chỉ giữ được sạch lâu dài khi cả nhóm tuân thủ <strong>luật phụ thuộc một chiều (Unidirectional Dependency)</strong> — lệnh <code>import</code> chỉ được đi từ trên xuống dưới, tuyệt đối không đi ngược lên để tránh <strong>phụ thuộc vòng (Circular Dependency)</strong>. Để ý vì sao ta đặt hai module thuần <code>routeConfig.js</code> và <code>routeGuard.js</code> trong <code>lib/</code> thay vì <code>app/routes/</code>: nhờ vậy cả <code>app/routes/ProtectedRoute.jsx</code>, <code>layouts/DashboardLayout.jsx</code> lẫn <code>features/auth/LoginPage.jsx</code> đều import xuống <code>lib/</code> rất gọn mà không ai phải import ngược lên <code>app/</code>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. App &amp; Routes</span><span class="lz-v"><code>src/app/</code> (gồm <code>AppRoutes.jsx</code>) là tầng lắp ráp trên cùng: import <code>layouts/</code>, các trang từ <code>features/*</code> và tiện ích từ <code>lib/</code> để dựng cây định tuyến. Không thư mục nào phía dưới được import ngược từ <code>app/</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Layouts &amp; Features</span><span class="lz-v"><code>layouts/</code> và <code>features/&lt;tên&gt;/</code> chứa khung vỏ, trang nghiệp vụ, hàm gọi API và component riêng của tính năng đó. Chúng chỉ import xuống <code>components/common/</code> và <code>lib/</code>. Các thư mục <code>features/*</code> <strong>không import chéo</strong> trực tiếp sang <code>features/khác</code>; phần UI hay tiện ích dùng chung phải đưa xuống <code>components/common/</code> hoặc <code>lib/</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Component dùng chung</span><span class="lz-v"><code>components/common/</code> chứa các khối UI thuần (<code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, <code>ConfirmModal</code>). Chỉ import xuống <code>lib/</code>, tuyệt đối <strong>không</strong> import từ <code>features/</code> hay <code>app/</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Tiện ích nền &amp; Style</span><span class="lz-v"><code>lib/</code> và <code>styles/</code> chứa tiện ích cấp thấp (HTTP client, định dạng ngày, <code>routeConfig.js</code>, hàm guard thuần <code>routeGuard.js</code>) và design tokens, hoàn toàn không phụ thuộc màn hình React hay <code>features/</code>.</span></div>
</div>

<p><strong>Cách chia việc cho nhóm 4–6 người (hoặc chế độ tự học 1 mình):</strong> Ngay 2 ngày đầu Iteration 1, một thành viên dựng khung dùng chung (<code>styles/theme.css</code>, <code>components/common/</code>, <code>layouts/</code>, <code>app/routes/</code>) và mở Merge Request vào nhánh chung trước. Sau đó mỗi người phụ trách trọn một thư mục tính năng (ví dụ: Thành viên 1 lo <code>features/auth</code> + layout, Thành viên 2 lo <code>features/doctors</code>, Thành viên 3 lo luồng đặt lịch bệnh nhân trong <code>features/appointments</code>, Thành viên 4 lo màn điều phối lễ tân, Thành viên 5 lo <code>features/admin</code>). Nếu bạn đang <strong>tự học một mình</strong>, hãy giữ nguyên cây thư mục này và tách nhánh Git theo đúng từng vai: dựng khung dùng chung ở nhánh đầu tiên, merge xong rồi mới làm từng feature trên từng nhánh riêng để kho mã của bạn có lịch sử chuyên nghiệp như làm nhóm thật. Muốn đào sâu thêm về cấu trúc dự án React mở rộng được, xem <a href="/courses/react/learn?lessonSlug=rx-7-3-cau-truc">React Bài 7.3</a> và đối chiếu song song với cấu trúc backend ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-2-thiet-ke-sds-csdl">Bài 2.2</a>.</p>

<h3>4. Viết một lần, dùng khắp dự án: 4 component dùng chung (DataTable, PaginationBar, FormField, ConfirmModal) (CQ4.1)</h3>
<p>Gần như mọi màn hình trong đồ án WDP301 đều xoay quanh đúng bốn khuôn mẫu giao diện: hiển thị bảng dữ liệu, chuyển trang, nhập biểu mẫu có báo lỗi, và hỏi xác nhận trước thao tác quan trọng (huỷ lịch, khoá tài khoản). Khi cả nhóm viết sạch bốn component này một lần trong <code>components/common/</code> bằng React-Bootstrap, các màn hình mới dựng nhanh gấp đôi mà giao diện đồng nhất từ đầu đến cuối.</p>
<p>Quy tắc vàng khi viết <code>components/common/</code> là <strong>trung lập nghiệp vụ (domain-agnostic)</strong>: <code>DataTable</code> tuyệt đối không được biết "lịch hẹn" hay "bác sĩ" là gì. Nó chỉ nhận mảng <code>columns</code> (mỗi cột có thể truyền hàm <code>render(row)</code> tuỳ biến), mảng <code>rows</code>, khoá <code>rowKey</code>, cờ <code>loading</code> và chuỗi <code>emptyMessage</code>. Còn <code>PaginationBar</code> nhận đúng <code>page</code> và <code>totalPages</code> khớp khít với định dạng phản hồi <code>{ data, meta }</code> mà backend đã trả ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-3-tinh-nang-chung">Bài 3.3</a>:</p>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/components/common/DataTable.jsx (minh hoạ React-Bootstrap chuẩn API)</span>
import { Spinner, Table } from 'react-bootstrap';

export function DataTable({
  columns,
  rows,
  rowKey = '_id',
  loading = false,
  emptyMessage = 'Khong co du lieu phu hop.',
}) {
  if (loading) {
    return (
      &lt;div className="text-center py-5"&gt;
        &lt;Spinner animation="border" role="status" variant="primary" /&gt;
      &lt;/div&gt;
    );
  }

  if (!rows || rows.length === 0) {
    return &lt;p className="text-muted text-center py-4 mb-0"&gt;{emptyMessage}&lt;/p&gt;;
  }

  return (
    &lt;Table responsive hover className="align-middle mb-0"&gt;
      &lt;thead className="table-light"&gt;
        &lt;tr&gt;
          {columns.map((col) =&gt; (
            &lt;th key={col.key} className={col.headerClassName}&gt;
              {col.label}
            &lt;/th&gt;
          ))}
        &lt;/tr&gt;
      &lt;/thead&gt;
      &lt;tbody&gt;
        {rows.map((row) =&gt; (
          &lt;tr key={typeof rowKey === 'function' ? rowKey(row) : row[rowKey]}&gt;
            {columns.map((col) =&gt; (
              &lt;td key={col.key} className={col.cellClassName}&gt;
                {col.render ? col.render(row) : row[col.key]}
              &lt;/td&gt;
            ))}
          &lt;/tr&gt;
        ))}
      &lt;/tbody&gt;
    &lt;/Table&gt;
  );
}

<span class="tok-comment">// client/src/components/common/PaginationBar.jsx</span>
import { Pagination } from 'react-bootstrap';

export function PaginationBar({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages &lt;= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, idx) =&gt; idx + 1);
  return (
    &lt;Pagination className="justify-content-end mt-3 mb-0"&gt;
      &lt;Pagination.Prev disabled={page &lt;= 1} onClick={() =&gt; onPageChange(page - 1)} /&gt;
      {pages.map((p) =&gt; (
        &lt;Pagination.Item key={p} active={p === page} onClick={() =&gt; onPageChange(p)}&gt;
          {p}
        &lt;/Pagination.Item&gt;
      ))}
      &lt;Pagination.Next disabled={page &gt;= totalPages} onClick={() =&gt; onPageChange(page + 1)} /&gt;
    &lt;/Pagination&gt;
  );
}</code></pre>

<p>Tiếp theo là chuẩn hoá ô nhập liệu và hộp thoại xác nhận. Bọc <code>Form.Group</code> trong <code>FormField</code> giúp mọi form trên toàn hệ thống đều có nhãn <code>&lt;label&gt;</code> gắn đúng <code>controlId</code> (tốt cho khả năng tiếp cận — accessibility), dấu sao bắt buộc và dòng báo lỗi đỏ nhất quán. Bọc <code>Modal</code> trong <code>ConfirmModal</code> thay thế hoàn toàn <code>window.confirm()</code> xấu xí của trình duyệt, đồng thời khoá nút bấm khi <code>submitting</code> đang bật để người dùng không bấm đúp gửi hai request huỷ lịch liên tiếp:</p>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/components/common/FormField.jsx</span>
import { Form } from 'react-bootstrap';

export function FormField({
  id,
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  hint,
  required = false,
  ...rest
}) {
  return (
    &lt;Form.Group controlId={id || name} className="mb-3"&gt;
      &lt;Form.Label&gt;
        {label} {required &amp;&amp; &lt;span className="text-danger"&gt;*&lt;/span&gt;}
      &lt;/Form.Label&gt;
      &lt;Form.Control
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        isInvalid={Boolean(error)}
        {...rest}
      /&gt;
      {hint &amp;&amp; !error &amp;&amp; &lt;Form.Text className="text-muted"&gt;{hint}&lt;/Form.Text&gt;}
      &lt;Form.Control.Feedback type="invalid"&gt;{error}&lt;/Form.Control.Feedback&gt;
    &lt;/Form.Group&gt;
  );
}

<span class="tok-comment">// client/src/components/common/ConfirmModal.jsx</span>
import { Button, Modal, Spinner } from 'react-bootstrap';

export function ConfirmModal({
  show,
  title,
  message,
  confirmLabel = 'Xac nhan',
  cancelLabel = 'Dong',
  variant = 'danger',
  submitting = false,
  onConfirm,
  onCancel,
}) {
  return (
    &lt;Modal show={show} onHide={submitting ? undefined : onCancel} centered&gt;
      &lt;Modal.Header closeButton={!submitting}&gt;
        &lt;Modal.Title&gt;{title}&lt;/Modal.Title&gt;
      &lt;/Modal.Header&gt;
      &lt;Modal.Body&gt;{message}&lt;/Modal.Body&gt;
      &lt;Modal.Footer&gt;
        &lt;Button variant="outline-secondary" disabled={submitting} onClick={onCancel}&gt;
          {cancelLabel}
        &lt;/Button&gt;
        &lt;Button variant={variant} disabled={submitting} onClick={onConfirm}&gt;
          {submitting &amp;&amp; &lt;Spinner size="sm" animation="border" className="me-2" /&gt;}
          {confirmLabel}
        &lt;/Button&gt;
      &lt;/Modal.Footer&gt;
    &lt;/Modal&gt;
  );
}</code></pre>

<table>
  <thead>
    <tr><th>Component dùng chung</th><th>Các màn hình ClinicBook tái dùng</th><th>Dữ liệu mà màn hình tính năng truyền vào</th></tr>
  </thead>
  <tbody>
    <tr><td><code>DataTable</code></td><td><code>SCR-05</code>, <code>SCR-07</code>, <code>SCR-09</code>, <code>SCR-11</code></td><td>Mảng cấu hình cột kèm hàm <code>render(row)</code> tự vẽ thẻ trạng thái và nút thao tác</td></tr>
    <tr><td><code>PaginationBar</code></td><td><code>SCR-01</code>, <code>SCR-05</code>, <code>SCR-07</code>, <code>SCR-09</code>, <code>SCR-11</code></td><td><code>meta.page</code>, <code>meta.totalPages</code> và hàm cập nhật số trang trên URL</td></tr>
    <tr><td><code>FormField</code></td><td><code>SCR-03</code>, <code>SCR-04</code>, <code>SCR-09</code>, <code>SCR-10</code>, <code>SCR-11</code></td><td>Tên trường, nhãn, giá trị controlled (input do state React kiểm soát) và thông báo lỗi từ client/server</td></tr>
    <tr><td><code>ConfirmModal</code></td><td><code>SCR-06</code> (huỷ lịch), <code>SCR-08</code> (check-in/huỷ), <code>SCR-11</code> (khoá tài khoản)</td><td>Tiêu đề, mô tả hậu quả, <code>variant="danger"</code> và hàm <code>onConfirm</code> bất đồng bộ</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — biến component dùng chung thành "God Component" (trừu tượng hoá quá tay — over-abstraction).</strong> Khi dự án lớn lên, nhiều bạn hay tiện tay nhét thêm các cờ đặc thù như <code>isAppointmentTable</code>, <code>showDoctorSpecialtyBadge</code> hay <code>hideCancelButtonForReceptionist</code> thẳng vào trong <code>DataTable.jsx</code>. Chỉ sau ba tuần, sửa một chi tiết nhỏ cho màn Admin sẽ làm vỡ bảng của Bệnh nhân. Hãy giữ <code>components/common/</code> hoàn toàn "mù" trước luật nghiệp vụ: trao quyền vẽ ô đặc thù cho từng feature qua <code>col.render(row)</code> hoặc <code>children</code> (kỹ thuật ghép — composition).</p></div>

<h3>5. React Router cho ứng dụng nhiều vai trò: Layout Route, Route lồng nhau, ProtectedRoute và trang 403/404</h3>
<p>Hãy hình dung ClinicBook giống một toà nhà phòng khám thật có ba khu vực kiến trúc rõ rệt:</p>
<ul>
  <li><strong>Sảnh công cộng (<code>PublicLayout</code>):</strong> có thanh điều hướng trên cùng (Navbar) và chân trang (Footer) cho khách xem bác sĩ (<code>/</code>, <code>/doctors/:id</code>) và khu tự phục vụ của bệnh nhân (<code>/book/:doctorId</code>, <code>/my-appointments</code>, <code>/my-appointments/:id</code>).</li>
  <li><strong>Quầy làm thủ tục (<code>AuthLayout</code>):</strong> khung thẻ gọn giữa màn hình, không có sidebar gây rối mắt cho <code>/login</code> và <code>/register</code>.</li>
  <li><strong>Khu điều hành nội bộ (<code>DashboardLayout</code>):</strong> có thanh menu bên trái (Sidebar) và thanh trên (Topbar) cho Lễ tân (<code>/staff/*</code>) và Quản trị viên (<code>/admin/*</code>).</li>
</ul>
<p>Trong React Router, bạn <strong>không</strong> lặp lại <code>&lt;Navbar /&gt;</code> hay <code>&lt;Sidebar /&gt;</code> trong từng tệp trang. Bạn khai báo một <strong>Layout Route</strong> (route khung vỏ) chứa giao diện dùng chung và đặt thẻ <code>&lt;Outlet /&gt;</code> — đúng vị trí để React Router nhét trang con đang khớp vào. Khi Admin bấm chuyển từ <code>/admin/doctors</code> sang <code>/admin/schedules</code>, phần Sidebar giữ nguyên trạng thái, chỉ phần ruột bên trong <code>&lt;Outlet /&gt;</code> đổi.</p>
<p>Tiếp theo, đặt cổng <strong>ProtectedRoute</strong> (route bảo vệ theo vai trò) bọc ngoài các nhóm route lồng nhau (nested routes). Mọi lượt điều hướng phải đi qua đúng năm chốt quyết định mạch lạc:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1</span><span class="lz-t">Phiên đang khôi phục?</span><span class="lz-d">Nếu <code>authStatus === 'loading'</code> (vừa bấm F5 tải lại trang), trả <code>WAIT</code> và hiện <code>&lt;FullPageSpinner /&gt;</code>. Tuyệt đối không đá sớm về <code>/login</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 2</span><span class="lz-t">Route chỉ cho khách?</span><span class="lz-d">Nếu đang vào <code>/login</code> hoặc <code>/register</code> mà <code>user</code> đã đăng nhập, trả <code>REDIRECT</code> về đúng trang nhà <code>ROLE_HOME_PATH[user.role]</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3</span><span class="lz-t">Chưa đăng nhập?</span><span class="lz-d">Nếu <code>user === null</code> khi vào route bảo vệ, trả <code>REDIRECT</code> tới <code>/login?next=&lt;đường-dẫn-an-toàn&gt;</code> kèm cờ <code>replace</code> để nút Back trình duyệt không kẹt.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 4</span><span class="lz-t">Sai vai trò (role)?</span><span class="lz-d">Nếu <code>user.role</code> không nằm trong <code>allowedRoles</code>, chuyển sang <code>/forbidden</code> (trang 403) có nút quay về nhà — không đá họ về <code>/login</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 5</span><span class="lz-t">Đủ quyền hoặc 404</span><span class="lz-d">Hợp lệ thì render <code>&lt;Outlet /&gt;</code>. Mọi URL lạ không khớp route nào sẽ rơi vào <code>path="*"</code> cuối cùng để hiện trang <code>NotFoundPage</code> (404).</span></div>
</div>

<p>Dưới đây là cách lắp ráp gọn gàng các Layout Route, route lồng nhau và lớp bảo vệ trong React Router (API chuẩn React Router v6/v7 — mã minh hoạ cho ứng dụng Vite React của nhóm):</p>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/app/routes/ProtectedRoute.jsx (import hàm thuần đi xuống từ lib/)</span>
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { FullPageSpinner } from '../../components/common/FullPageSpinner';
import { ROLE_HOME_PATH } from '../../lib/routeConfig';
import { sanitizeNextPath } from '../../lib/routeGuard';

export function ProtectedRoute({ allowedRoles }) {
  const { user, authStatus } = useAuth();
  const location = useLocation();

  if (authStatus === 'loading') {
    return &lt;FullPageSpinner /&gt;;
  }

  if (!user) {
    const safeNext = sanitizeNextPath(location.pathname + location.search, '/');
    return &lt;Navigate to={&#96;/login?next=&#36;{encodeURIComponent(safeNext)}&#96;} replace /&gt;;
  }

  if (allowedRoles &amp;&amp; !allowedRoles.includes(user.role)) {
    return &lt;Navigate to="/forbidden" replace /&gt;;
  }

  return &lt;Outlet /&gt;;
}

export function GuestOnlyRoute() {
  const { user, authStatus } = useAuth();
  if (authStatus === 'loading') return &lt;FullPageSpinner /&gt;;
  if (user) return &lt;Navigate to={ROLE_HOME_PATH[user.role] || '/'} replace /&gt;;
  return &lt;Outlet /&gt;;
}

<span class="tok-comment">// client/src/app/routes/AppRoutes.jsx — layout lồng nhau + bảo vệ theo role + trang 403/404</span>
import { Route, Routes } from 'react-router-dom';
import { PublicLayout } from '../../layouts/PublicLayout';
import { AuthLayout } from '../../layouts/AuthLayout';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { SystemLayout } from '../../layouts/SystemLayout';
import { ProtectedRoute, GuestOnlyRoute } from './ProtectedRoute';
<span class="tok-comment">// Các component trang được import từ features/auth, features/doctors, features/appointments, features/admin</span>

export function AppRoutes() {
  return (
    &lt;Routes&gt;
      &lt;Route path="/" element={&lt;PublicLayout /&gt;}&gt;
        &lt;Route index element={&lt;DoctorListPage /&gt;} /&gt;
        &lt;Route path="doctors/:id" element={&lt;DoctorDetailPage /&gt;} /&gt;
        &lt;Route element={&lt;ProtectedRoute allowedRoles={['PATIENT']} /&gt;}&gt;
          &lt;Route path="book/:doctorId" element={&lt;BookingConfirmPage /&gt;} /&gt;
          &lt;Route path="my-appointments" element={&lt;MyAppointmentsPage /&gt;} /&gt;
          &lt;Route path="my-appointments/:id" element={&lt;AppointmentDetailPage /&gt;} /&gt;
        &lt;/Route&gt;
      &lt;/Route&gt;

      &lt;Route element={&lt;GuestOnlyRoute /&gt;}&gt;
        &lt;Route element={&lt;AuthLayout /&gt;}&gt;
          &lt;Route path="/login" element={&lt;LoginPage /&gt;} /&gt;
          &lt;Route path="/register" element={&lt;RegisterPage /&gt;} /&gt;
        &lt;/Route&gt;
      &lt;/Route&gt;

      &lt;Route element={&lt;ProtectedRoute allowedRoles={['RECEPTIONIST']} /&gt;}&gt;
        &lt;Route path="/staff" element={&lt;DashboardLayout /&gt;}&gt;
          &lt;Route path="queue" element={&lt;ReceptionQueuePage /&gt;} /&gt;
          &lt;Route path="appointments/:id" element={&lt;StaffAppointmentDetailPage /&gt;} /&gt;
        &lt;/Route&gt;
      &lt;/Route&gt;

      &lt;Route element={&lt;ProtectedRoute allowedRoles={['ADMIN']} /&gt;}&gt;
        &lt;Route path="/admin" element={&lt;DashboardLayout /&gt;}&gt;
          &lt;Route path="doctors" element={&lt;AdminDoctorsPage /&gt;} /&gt;
          &lt;Route path="schedules" element={&lt;AdminSchedulesPage /&gt;} /&gt;
          &lt;Route path="users" element={&lt;AdminUsersPage /&gt;} /&gt;
        &lt;/Route&gt;
      &lt;/Route&gt;

      &lt;Route element={&lt;SystemLayout /&gt;}&gt;
        &lt;Route path="/forbidden" element={&lt;ForbiddenPage /&gt;} /&gt;
        &lt;Route path="*" element={&lt;NotFoundPage /&gt;} /&gt;
      &lt;/Route&gt;
    &lt;/Routes&gt;
  );
}</code></pre>

<p>Để khép kín hoàn chỉnh vòng đời đăng nhập và chuyển hướng, còn hai mảnh ghép nối thẳng với <code>ProtectedRoute</code>: (1) tệp <code>client/src/lib/routeConfig.js</code> dành cho dự án React (bản song hành với <code>route-config.mjs</code> của phần demo Node ở Mục 6) khai báo <code>ROLES</code> và <code>ROLE_HOME_PATH</code>, và (2) trang <code>LoginPage.jsx</code> đọc tham số <code>?next=</code> qua <code>useSearchParams()</code> sau khi đăng nhập thành công, lọc bằng <code>sanitizeNextPath()</code> rồi mới gọi <code>navigate(safeNext, { replace: true })</code>. <strong>Chính đoạn trong <code>LoginPage.jsx</code> này là nơi chặn lỗ hổng Open Redirect ngoài đời thật:</strong></p>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/lib/routeConfig.js — bảng hằng số vai trò &amp; trang chủ cho app React (song song bản .mjs ở Mục 6)</span>
export const ROLES = Object.freeze({
  GUEST: 'GUEST',
  PATIENT: 'PATIENT',
  RECEPTIONIST: 'RECEPTIONIST',
  ADMIN: 'ADMIN',
});

export const ROLE_HOME_PATH = Object.freeze({
  GUEST: '/',
  PATIENT: '/',
  RECEPTIONIST: '/staff/queue',
  ADMIN: '/admin/doctors',
});

<span class="tok-comment">// client/src/features/auth/LoginPage.jsx — lọc ?next= ngay sau khi đăng nhập thành công</span>
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { ROLE_HOME_PATH } from '../../lib/routeConfig';
import { sanitizeNextPath } from '../../lib/routeGuard';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  async function handleLoginSubmit(credentials) {
    const loggedInUser = await login(credentials);
    const defaultHome = ROLE_HOME_PATH[loggedInUser.role] || '/';
    const safeNext = sanitizeNextPath(searchParams.get('next'), defaultHome);
    navigate(safeNext, { replace: true });
  }
  <span class="tok-comment">// ... render các ô FormField email/password gắn với handleLoginSubmit</span>
}</code></pre>

<div class="callout danger"><strong>Góc nhìn kẻ xấu — hai lỗ hổng định tuyến SPA cực hay gặp:</strong>
<ol>
  <li><strong>Lầm tưởng <code>ProtectedRoute</code> là bảo mật thật:</strong> Toàn bộ mã React chạy trên trình duyệt của chính kẻ tấn công. Họ có thể mở DevTools sửa <code>localStorage</code> hoặc sửa state React để mở khung màn hình Admin, hoặc bỏ qua hẳn React để chạy lệnh <code>curl -H "Authorization: Bearer &lt;token-bệnh-nhân&gt;" /api/v1/admin/users</code>. <code>ProtectedRoute</code> chỉ là lớp <strong>trải nghiệm người dùng (UX)</strong> giúp người tử tế không bấm nhầm vào màn hình trống; hàng rào bảo mật thật bắt buộc phải nằm ở middleware Express (<code>requireAuth</code> + <code>requireRole</code> + kiểm quyền sở hữu chống IDOR từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>).</li>
  <li><strong>Lỗ hổng Chuyển hướng mở (Open Redirect) qua tham số <code>?next=</code>:</strong> Kẻ xấu gửi cho bệnh nhân đường link <code>https://clinicbook.vn/login?next=//evil.example/fake-login</code>. Vì tên miền đầu là trang thật nên nạn nhân tin tưởng đăng nhập; nếu <code>LoginPage</code> chuyển thẳng tới <code>searchParams.get('next')</code> mà không lọc, nạn nhân sẽ bị đẩy sang trang lừa đảo của kẻ xấu ngay sau khi đăng nhập! Cách phòng duy nhất: luôn lọc <code>searchParams.get('next')</code> qua <code>sanitizeNextPath()</code> ngay tại <code>LoginPage</code> (cùng với lúc dựng URL trong <code>ProtectedRoute</code>) để chỉ nhận đường dẫn tương đối nội bộ bắt đầu bằng đúng một dấu <code>/</code> (chặn sạch <code>https://</code>, <code>//</code>, <code>/&#92;</code> và <code>javascript:</code>).</li>
</ol></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lỗi "nhấn F5 bị đá văng về <code>/login</code>" và đẩy nhầm 403 sang <code>/login</code>.</strong> Hai lỗi định tuyến xuất hiện gần như trong mọi buổi demo sinh viên: (1) Người dùng đã đăng nhập bấm F5 ở trang <code>/my-appointments</code>; lúc mới khởi chạy, <code>user</code> còn đang là <code>null</code> trong khi app đang gọi API khôi phục phiên. Nếu <code>ProtectedRoute</code> không kiểm <code>authStatus === 'loading'</code> trước, nó đá ngay người dùng về <code>/login</code>. (2) Khi bệnh nhân đã đăng nhập cố gõ <code>/admin/users</code> mà bạn đẩy họ về <code>/login</code> thay vì <code>/forbidden</code>, <code>GuestOnlyRoute</code> thấy đã đăng nhập lại chuyển tiếp về trang chủ <code>ROLE_HOME_PATH.PATIENT</code> (<code>/</code>) — gây nhảy trang khó hiểu mà không báo lý do thiếu quyền, và có thể tạo vòng lặp chuyển hướng nếu <code>ROLE_HOME_PATH</code> trỏ nhầm tới một route mà role đó không được phép vào. Hãy tách rạch ròi 401 (chưa đăng nhập → <code>/login</code>) và 403 (đã đăng nhập nhưng sai quyền → <code>/forbidden</code>).</p></div>

<p>Lưu ý nhỏ lúc triển khai (deploy): sau khi build ứng dụng SPA (Single-Page Application — ứng dụng một trang) đưa lên máy chủ như Nginx, việc gõ thẳng <code>/admin/doctors</code> rồi F5 sẽ bị máy chủ báo 404 nếu chưa cấu hình trả về tệp <code>index.html</code> — phần này ta sẽ cấu hình kỹ ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-2-trien-khai-release">Bài 7.2</a>. Muốn học sâu hơn về React Router, xem <a href="/courses/react/learn?lessonSlug=rx-7-1-router">React Bài 7.1</a>, <a href="/courses/react/learn?lessonSlug=rx-7-2-layout">React Bài 7.2</a> và <a href="/courses/react/learn?lessonSlug=rx-14-1-xac-thuc">React Bài 14.1</a>.</p>

<h3>6. Demo chạy thật bằng Node.js: In cây route, tự sinh menu theo role và kiểm thử hàm thuần ProtectedRoute</h3>
<p><strong>Phân biệt rõ trước khi đọc mã:</strong> các script <code>.mjs</code> dưới đây chỉ là <strong>bản mô phỏng chạy trên Node.js</strong> nhằm kiểm thử tự động các quyết định của <code>ProtectedRoute</code> mà không cần mở trình duyệt. Còn trong ứng dụng Vite + React thật ở Mục 5, chính <strong>React Router</strong> (với thuật toán khớp và xếp hạng route riêng của nó) mới làm nhiệm vụ khớp URL và render component <code>ProtectedRoute</code> thật — ta không dùng <code>matchRoutePattern</code> để thay React Router khi chạy thực tế.</p>
<p>Việc tách <code>route-config.mjs</code> và <code>route-guard.mjs</code> thành <strong>hàm thuần JavaScript (pure functions)</strong> không dính dòng JSX nào mang lại ba lợi ích rõ rệt cho cả nhóm: (1) tự động kiểm toán cây route xem có sót màn hình nào trong SRS hoặc trùng đường dẫn không, (2) sinh menu điều hướng từ đúng một bảng cấu hình duy nhất để không bao giờ hiện nút bấm vào ra lỗi 403, và (3) chạy kiểm thử toàn bộ ca phân quyền + chống Open Redirect trong vài mili-giây bằng <code>node:assert/strict</code> có sẵn trong Node 22.</p>
<p>Để dễ đọc hai hàm <code>matchRoutePattern</code> và <code>resolveRoute</code> bên dưới, hãy lần theo từng bước cách script so khớp URL <code>/doctors/doc-01?tab=slots</code> với mẫu <code>/doctors/:id</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cắt query &amp; dấu <code>/</code> thừa</span><span class="lz-d"><code>resolveRoute</code> tách bỏ <code>?tab=slots</code>, còn <code>pathname = '/doctors/doc-01'</code>; dấu <code>/</code> ở cuối cũng được gọt để <code>/doctors/doc-01/</code> khớp giống hệt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tách đoạn theo <code>'/'</code></span><span class="lz-d">Mẫu <code>/doctors/:id</code> tách thành <code>['', 'doctors', ':id']</code> (3 đoạn), còn URL tách thành <code>['', 'doctors', 'doc-01']</code> (3 đoạn). Khác số đoạn thì trả <code>matched: false</code> ngay.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">So đoạn tĩnh &amp; lấy <code>:param</code></span><span class="lz-d">Đoạn 0 (<code>''</code>) và đoạn 1 (<code>'doctors'</code>) trùng khớp nguyên văn; đoạn 2 bắt đầu bằng <code>':'</code> nên gán <code>params.id = 'doc-01'</code> (có <code>decodeURIComponent</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chốt route &amp; chạy 5 chốt guard</span><span class="lz-d"><code>resolveRoute</code> trả <code>{ route: DoctorDetailPage, params: { id: 'doc-01' } }</code> (chỉ rơi vào <code>*</code> nếu không khớp route nào), rồi <code>evaluateRouteAccess</code> kiểm đủ 5 chốt phân quyền.</span></div>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d4-2-cau-truc-frontend/route-guard.mjs</span>
import { ROLE_HOME_PATH, flattenRoutes } from './route-config.mjs';

<span class="tok-comment">// Chi chap nhan duong dan noi bo bat dau bang dung 1 dau '/' (chan Open Redirect)</span>
export function sanitizeNextPath(rawNext, fallback = '/') {
  if (typeof rawNext !== 'string') return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/')) return fallback;
  if (trimmed.startsWith('//') || trimmed.startsWith('/&#92;&#92;')) return fallback;
  if (/[&#92;r&#92;n]/.test(trimmed)) return fallback;
  return trimmed;
}

export function matchRoutePattern(pattern, pathname) {
  if (pattern === '*') return { matched: true, params: {} };
  const cleanPath = pathname.split('?')[0].replace(/&#92;/+&#36;/, '') || '/';
  const cleanPattern = pattern.replace(/&#92;/+&#36;/, '') || '/';
  const pSegs = cleanPattern.split('/');
  const uSegs = cleanPath.split('/');
  if (pSegs.length !== uSegs.length) return { matched: false, params: {} };

  const params = {};
  for (let i = 0; i &lt; pSegs.length; i++) {
    if (pSegs[i].startsWith(':')) {
      if (!uSegs[i]) return { matched: false, params: {} };
      params[pSegs[i].slice(1)] = decodeURIComponent(uSegs[i]);
    } else if (pSegs[i] !== uSegs[i]) {
      return { matched: false, params: {} };
    }
  }
  return { matched: true, params };
}

export function resolveRoute(routes, fullPath) {
  const pathname = fullPath.split('?')[0];
  let fallbackRoute = null;
  for (const route of routes) {
    if (route.path === '*') {
      fallbackRoute = route;
      continue;
    }
    const res = matchRoutePattern(route.path, pathname);
    if (res.matched) return { route, params: res.params };
  }
  return { route: fallbackRoute, params: {} };
}

export function evaluateRouteAccess({ routes, fullPath, user, authStatus = 'ready' }) {
  const { route, params } = resolveRoute(routes, fullPath);
  if (!route || route.access === 'fallback') {
    return {
      decision: 'NOT_FOUND',
      screenId: route ? route.screenId : 'SYS-404',
      layout: route ? route.layout : 'SystemLayout',
      component: route ? route.component : 'NotFoundPage',
      reason: 'Khong co route nao khop duong dan — hien trang 404',
    };
  }
  if (authStatus === 'loading' &amp;&amp; (route.access === 'protected' || route.access === 'guestOnly')) {
    return { decision: 'WAIT', component: 'FullPageSpinner', reason: 'Dang kiem tra phien dang nhap' };
  }
  if (route.access === 'public') {
    return { decision: 'ALLOW', screenId: route.screenId, layout: route.layout, component: route.component, params };
  }
  if (route.access === 'guestOnly') {
    if (user) return { decision: 'REDIRECT', to: ROLE_HOME_PATH[user.role] || '/' };
    return { decision: 'ALLOW', screenId: route.screenId, layout: route.layout, component: route.component, params };
  }
  if (!user) {
    const safeNext = sanitizeNextPath(fullPath, '/');
    return { decision: 'REDIRECT', to: &#96;/login?next=&#36;{encodeURIComponent(safeNext)}&#96; };
  }
  if (!route.allowedRoles.includes(user.role)) {
    return { decision: 'FORBIDDEN', to: '/forbidden' };
  }
  return { decision: 'ALLOW', screenId: route.screenId, layout: route.layout, component: route.component, params };
}

export function getNavItemsForRole(tree, role) {
  return flattenRoutes(tree)
    .filter((r) =&gt; r.navLabel &amp;&amp; Array.isArray(r.navRoles) &amp;&amp; r.navRoles.includes(role))
    .map((r) =&gt; ({ label: r.navLabel, to: r.path, layout: r.layout }));
}</code></pre>

<h4>Demo 1 — In cây route lồng nhau, kiểm toán đủ 11 màn hình SRS và tự sinh menu theo vai trò</h4>
<p>Chạy lệnh <code>node chay/wdp301-d4-2-cau-truc-frontend/01-in-cay-route-va-menu.mjs</code> trên Node 22. Output chạy thật:</p>
<div class="out">=== 1. CAY ROUTE REACT ROUTER CUA CLINICBOOK (NHOM G03) ===
ClinicBook Route Tree (React Router — Team G03)
├─ [PublicLayout] (prefix: /)
│  ├─ /                          (index) | SCR-01  | DoctorListPage             | public    | [GUEST, PATIENT, RECEPTIONIST, ADMIN]
│  ├─ /doctors/:id                       | SCR-02  | DoctorDetailPage           | public    | [GUEST, PATIENT, RECEPTIONIST, ADMIN]
│  ├─ /book/:doctorId                    | SCR-04  | BookingConfirmPage         | protected | [PATIENT]
│  ├─ /my-appointments                   | SCR-05  | MyAppointmentsPage         | protected | [PATIENT]
│  └─ /my-appointments/:id               | SCR-06  | AppointmentDetailPage      | protected | [PATIENT]
├─ [AuthLayout] (prefix: /)
│  ├─ /login                             | SCR-03  | LoginPage                  | guestOnly | [GUEST]
│  └─ /register                          | SCR-03B | RegisterPage               | guestOnly | [GUEST]
├─ [DashboardLayout] (prefix: /staff)
│  ├─ /staff/queue                       | SCR-07  | ReceptionQueuePage         | protected | [RECEPTIONIST]
│  └─ /staff/appointments/:id            | SCR-08  | StaffAppointmentDetailPage | protected | [RECEPTIONIST]
├─ [DashboardLayout] (prefix: /admin)
│  ├─ /admin/doctors                     | SCR-09  | AdminDoctorsPage           | protected | [ADMIN]
│  ├─ /admin/schedules                   | SCR-10  | AdminSchedulesPage         | protected | [ADMIN]
│  └─ /admin/users                       | SCR-11  | AdminUsersPage             | protected | [ADMIN]
└─ [SystemLayout] (prefix: /)
   ├─ /forbidden                         | SYS-403 | ForbiddenPage              | public    | [GUEST, PATIENT, RECEPTIONIST, ADMIN]
   └─ *                                  | SYS-404 | NotFoundPage               | fallback  | [ANY (404)]

=== 2. KIEM TOAN TOAN VEN CAY ROUTE ===
Tong so route khai bao : 14
Du 11 man SRS (SCR-01..SCR-11): OK (thieu: 0)
Khong trung lap path   : OK
Trang he thong 403/404 : OK (/forbidden, *)

=== 3. MENU DIEU HUONG TU SINH THEO VAI TRO (1 NGUON SU THAT) ===
GUEST         -&gt; Bac si (/) | Dang nhap (/login) | Dang ky (/register)
PATIENT       -&gt; Bac si (/) | Lich hen cua toi (/my-appointments)
RECEPTIONIST  -&gt; Bac si (/) | Dieu phoi lich hen (/staff/queue)
ADMIN         -&gt; Bac si (/) | Quan ly bac si (/admin/doctors) | Ca truc &amp; Khung gio (/admin/schedules) | Tai khoan &amp; Quyen (/admin/users)</div>

<h4>Demo 2 — Kiểm thử 12 tình huống ProtectedRoute + 5 mẫu tấn công Open Redirect</h4>
<p>Chạy tiếp lệnh <code>node chay/wdp301-d4-2-cau-truc-frontend/02-kiem-tra-protected-route.mjs</code>. Từng ca đều dùng <code>assert.equal</code> kiểm chặt quyết định, địa chỉ chuyển hướng, layout khớp và tham số động:</p>
<div class="out">=== KIEM THU HAM THUAN PROTECTED ROUTE (12 TINH HUONG) ===
PASS | 01. F5 dang khoi phuc phien tai /my-appointments
     | WAIT [App -&gt; FullPageSpinner]
PASS | 02. GUEST vao trang chu /
     | ALLOW [PublicLayout -&gt; DoctorListPage]
PASS | 03. GUEST xem chi tiet bac si /doctors/doc-01
     | ALLOW [PublicLayout -&gt; DoctorDetailPage] params={"id":"doc-01"}
PASS | 04. GUEST bam dat lich /book/doc-01?slot=09:00
     | REDIRECT -&gt; /login?next=%2Fbook%2Fdoc-01%3Fslot%3D09%3A00
PASS | 05. PATIENT da dang nhap nhung mo /login
     | REDIRECT -&gt; /
PASS | 06. RECEPTIONIST da dang nhap nhung mo /login
     | REDIRECT -&gt; /staff/queue
PASS | 07. PATIENT xem chi tiet lich hen /my-appointments/apt-102
     | ALLOW [PublicLayout -&gt; AppointmentDetailPage] params={"id":"apt-102"}
PASS | 08. PATIENT co tinh go /admin/users
     | FORBIDDEN -&gt; /forbidden
PASS | 09. RECEPTIONIST vao /staff/queue
     | ALLOW [DashboardLayout -&gt; ReceptionQueuePage]
PASS | 10. RECEPTIONIST co go /admin/doctors
     | FORBIDDEN -&gt; /forbidden
PASS | 11. ADMIN vao /admin/schedules
     | ALLOW [DashboardLayout -&gt; AdminSchedulesPage]
PASS | 12. ADMIN go duong dan khong ton tai /admin/khong-ton-tai
     | NOT_FOUND [SystemLayout -&gt; NotFoundPage]

=== KIEM THU CHONG OPEN REDIRECT (sanitizeNextPath) ===
PASS | next="/book/doc-01?slot=09:00" =&gt; "/book/doc-01?slot=09:00" (CHAP NHAN)
PASS | next="https://evil.example/phish" =&gt; "/" (CHAN -&gt; VE /)
PASS | next="//evil.example/steal" =&gt; "/" (CHAN -&gt; VE /)
PASS | next="/&#92;evil.example" =&gt; "/" (CHAN -&gt; VE /)
PASS | next="javascript:alert(1)" =&gt; "/" (CHAN -&gt; VE /)

TONG KET: 12 ca route + 5 ca Open Redirect DEU PASS.</div>

<p>Để ý bốn chi tiết rất "ăn tiền" trong output vừa chạy: ca 01 giữ nguyên người dùng ở <code>/my-appointments</code> khi F5 và trả <code>FullPageSpinner</code>; ca 04 giữ trọn tham số khung giờ <code>?slot=09:00</code> trong <code>next</code> để đăng nhập xong quay lại đúng chỗ đặt khám; ca 08 và 10 trả <code>FORBIDDEN</code> chứ không đá về <code>/login</code>; và <code>sanitizeNextPath</code> chặn sạch cả bốn mẫu chuyển hướng độc hại ra tên miền ngoài.</p>

<h3>7. Quy ước đặt tên và cấu hình ESLint + Prettier dùng chung cho cả nhóm (CQ4.3)</h3>
<p>Hãy tưởng tượng năm thành viên cùng viết một báo cáo nhưng người dùng dấu nháy đơn, người dùng nháy kép, người thụt 2 dấu cách, người thụt 4 dấu cách. Khi mở Merge Request trên GitLab, màn hình so sánh (diff) đỏ xanh tới 200 dòng dù logic chỉ sửa đúng 3 dòng — người review sẽ mỏi mắt và bỏ lọt lỗi thật.</p>
<p>Cách giải quyết ở công ty rất gọn: ngay Iteration 1, khoá chết hai thứ trong kho mã GitLab: (1) một <strong>bảng quy ước đặt tên</strong> ngắn gọn và (2) bộ tệp cấu hình <strong>ESLint + Prettier + VS Code</strong> để hễ ai bấm Lưu (Ctrl+S / Cmd+S) là mã tự động căn chỉnh giống hệt nhau.</p>

<table>
  <thead>
    <tr><th>Loại thành phần</th><th>Quy ước</th><th>Ví dụ chuẩn</th><th>Tránh viết</th></tr>
  </thead>
  <tbody>
    <tr><td>Component React &amp; tên tệp</td><td><code>PascalCase</code></td><td><code>DataTable.jsx</code>, <code>BookingConfirmPage.jsx</code></td><td><code>dataTable.jsx</code>, <code>booking_page.jsx</code></td></tr>
    <tr><td>Custom hook (hook tự viết)</td><td><code>camelCase</code> bắt đầu bằng <code>use</code></td><td><code>useAuth.js</code>, <code>useDebounce.js</code></td><td><code>AuthHook.js</code>, <code>getPagination.js</code></td></tr>
    <tr><td>Tiện ích, hàm thuần, module API</td><td><code>camelCase</code> (nhất quán toàn nhóm)</td><td><code>routeGuard.js</code>, <code>appointmentsApi.js</code></td><td>Trộn lẫn <code>RouteGuard.js</code> với <code>date_helper.js</code></td></tr>
    <tr><td>Hằng số toàn cục</td><td><code>UPPER_SNAKE_CASE</code></td><td><code>ROLE_HOME_PATH</code>, <code>MAX_PAGE_SIZE</code></td><td><code>roleHomePath</code></td></tr>
    <tr><td>Đường dẫn URL &amp; CSS class riêng</td><td><code>kebab-case</code></td><td><code>/my-appointments</code>, <code>.cb-page-header</code></td><td><code>/myAppointments</code>, <code>.PageHeader</code></td></tr>
    <tr><td>Prop sự kiện vs hàm xử lý nội bộ</td><td><code>on&lt;SựKiện&gt;</code> vs <code>handle&lt;SựKiện&gt;</code></td><td>prop <code>onPageChange</code> → hàm <code>handlePageChange</code></td><td><code>clickFn</code>, <code>doStuff</code></td></tr>
  </tbody>
</table>

<p>Trước hết, cài đủ các gói UI/định tuyến và bộ công cụ ESLint 9 + Prettier (nhớ cài thêm gói <code>globals</code> để ESLint nhận diện các biến toàn cục của trình duyệt như <code>document</code>, <code>window</code>), đồng thời khai báo bộ lệnh <code>lint</code>, <code>format</code>, <code>format:check</code> trong <code>client/package.json</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Trong thư mục client/ — cài gói UI và React Router cho ứng dụng</span>
npm install bootstrap react-bootstrap react-router-dom

<span class="tok-comment"># Trong thư mục client/ — cài ESLint 9 + plugin React + globals + Prettier</span>
npm install -D eslint @eslint/js globals eslint-plugin-react-hooks eslint-plugin-react-refresh prettier eslint-config-prettier

<span class="tok-comment"># client/package.json — khai báo scripts để cả nhóm và CI chạy thống nhất
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  }
}</span></code></pre>

<p>Tiếp theo, commit ba tệp cấu hình sau ngay trong thư mục <code>client/</code> của nhóm (minh hoạ cho dự án Vite + React dùng ESLint 9 Flat Config kết hợp <code>eslint-config-prettier</code> để ESLint không cãi nhau với Prettier về chuyện xuống dòng hay dấu phẩy). Chú ý hai chi tiết bắt buộc để <code>npm run lint</code> chạy mượt trên tệp <code>.jsx</code> thật: khối <code>languageOptions</code> phải bật <code>parserOptions.ecmaFeatures.jsx: true</code> (thiếu sẽ lỗi cú pháp ngay tại thẻ <code>&lt;</code> đầu tiên) kèm <code>globals: globals.browser</code> (thiếu sẽ báo lỗi <code>no-undef</code> ở <code>document</code>, <code>window</code>), và luật <code>no-unused-vars</code> cần <code>varsIgnorePattern: '^[A-Z_]'</code> đúng theo mẫu chuẩn Vite để các component dùng trong JSX như <code>Spinner</code>, <code>Table</code>, <code>Modal</code> không bị báo nhầm là biến chưa dùng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// client/eslint.config.js (ESLint 9 Flat Config + Vite React JSX + Prettier)</span>
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import prettierConfig from 'eslint-config-prettier';

export default [
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  prettierConfig, <span class="tok-comment">// PHAI dat cuoi cung: tat cac luat format cua ESLint de tranh xung dot voi Prettier</span>
];

<span class="tok-comment">/* client/.prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
*/</span>

<span class="tok-comment">/* .vscode/settings.json (commit vao repo de VS Code moi thanh vien format giong het nhau)
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  }
}
*/</span></code></pre>

<p><strong>Cảnh báo lỗi phân biệt hoa/thường giữa hệ điều hành:</strong> Windows và macOS mặc định không phân biệt hoa/thường tên tệp, nên dòng <code>import { DataTable } from './datatable'</code> chạy ngon trên máy cá nhân của bạn — nhưng ngay khi đẩy lên máy chạy Linux của GitLab CI (có phân biệt hoa/thường), lệnh <code>vite build</code> sẽ báo lỗi không tìm thấy tệp! Luôn viết đúng chữ hoa/thường từng ký tự và chạy <code>npm run lint &amp;&amp; npm run build</code> trước khi mở Merge Request (sẽ cài tự động vào pipeline CI ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a>).</p>

<h3>8. Sản phẩm nộp được: Mẫu Quy ước Front End cho SDS / CONTRIBUTING.md và Checklist trước buổi review</h3>
<p>Đừng để các quyết định kiến trúc trôi mất trong nhóm chat Zalo hay Messenger. Hãy sao chép tệp mẫu điền sẵn đầy đủ tại <code>chay/wdp301-d4-2-cau-truc-frontend/quy-uoc-frontend-clinicbook-g03.md</code>, dán vào mục Frontend Design trong tài liệu <strong>SDS</strong> trên OneDrive và lưu một bản tại <code>client/CONTRIBUTING.md</code> trong repo GitLab:</p>

<pre><code class="language-text"># Quy uoc Kien truc &amp; Ma nguon Front End — ClinicBook (Nhom G03)
1. Bo UI &amp; Theme (CQ4.1):
   - React + Vite + Bootstrap 5 + React-Bootstrap (khong dung bootstrap.bundle.min.js)
   - Bien mau dung chung tai client/src/styles/theme.css (--bs-primary, .btn-primary --bs-btn-*, --cb-status-*)
2. Cay thu muc &amp; Luat phu thuoc (CQ4.3):
   - app/routes -&gt; layouts &amp; features/{auth,doctors,appointments,admin} -&gt; components/common -&gt; lib
   - routeConfig.js &amp; routeGuard.js nam trong lib/; cam: components/common -&gt; features/* va features/* -&gt; features/khac
3. Component dung chung (CQ4.1):
   - DataTable, PaginationBar, FormField, ConfirmModal (trung lap nghiep vu)
4. Ma tran Route &amp; Phan quyen:
   - PublicLayout (SCR-01,02,04,05,06) | AuthLayout (SCR-03 guestOnly; LoginPage loc ?next= bang sanitizeNextPath)
   - DashboardLayout (/staff/* RECEPTIONIST, /admin/* ADMIN) | SystemLayout (/forbidden, *)
   - Luu y bao mat: ProtectedRoute chi la UX; API bat buoc co requireAuth + requireRole + chong IDOR
5. Cong kiem chat luong &amp; Scripts (client/package.json):
   - Dat ten: PascalCase component, useCamelCase hook, UPPER_SNAKE hang so, kebab-case URL
   - Scripts: "lint": "eslint .", "format": "prettier --write .", "format:check": "prettier --check ."
   - Truoc khi mo MR: npm run lint &amp;&amp; npm run format:check &amp;&amp; npm run build &amp;&amp; chay unit test route-guard</code></pre>

<p><strong>Bảng tự kiểm trước buổi On-going Assessment 45 phút</strong> (lưu ý: thang chấm chi tiết từng lớp do giảng viên quyết định theo FLM sylID 12037 — dùng bảng này làm checklist kỹ thuật tự rà trước khi vào phòng review):</p>
<table>
  <thead>
    <tr><th>Hạng mục tự kiểm</th><th>Cách kiểm nhanh trong 2 phút</th></tr>
  </thead>
  <tbody>
    <tr><td>Giao diện đồng nhất giữa các thành viên (CQ4.1)</td><td>Bấm qua 4 màn do 4 người khác nhau code: cùng thanh điều hướng, cùng màu nút chính, phông chữ và khoảng cách bảng</td></tr>
    <tr><td>Tái dùng component thật (CQ4.1 &amp; chất lượng LOC)</td><td>Tìm trong repo các chuỗi <code>&lt;DataTable</code>, <code>&lt;PaginationBar</code>, <code>&lt;FormField</code>, <code>&lt;ConfirmModal</code> — mỗi cái được dùng ở nhiều màn khác nhau</td></tr>
    <tr><td>Thư mục &amp; đặt tên sạch (CQ4.3)</td><td>Không có thư mục phẳng nhồi 30+ component; không có lệnh import ngược từ <code>components/common/</code> vào <code>features/</code></td></tr>
    <tr><td>Các ca biên của route bảo vệ</td><td>F5 tại trang cần đăng nhập không nháy về <code>/login</code>; sai role vào <code>/forbidden</code>; URL lạ ra trang 404</td></tr>
    <tr><td>Lint &amp; Build sạch</td><td>Chạy <code>npm run lint</code> và <code>npm run build</code> trên bản clone mới đều trả về mã thoát 0</td></tr>
  </tbody>
</table>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Trong các buổi review Iteration 1–2 và Thuyết trình cuối 45 phút, giảng viên thường hỏi xoáy vào CQ4.1, CQ4.3 và CLO3 theo những câu sau:</p>
<ol>
  <li><strong>(CQ4.1) "Nhóm chọn bộ UI/theme nào cho front end? Vì sao chọn React-Bootstrap thay vì tự viết CSS thuần từ đầu, và làm sao 5 bạn code mà giao diện không bị lệch tông?"</strong>
    <ul>
      <li><em>Câu trả lời tốt:</em> "Nhóm em bám sát công nghệ của FLM là Bootstrap 5 kết hợp React-Bootstrap để tận dụng hệ lưới responsive 12 cột và các component chuẩn (Modal, Table, Form, Pagination) điều khiển hoàn toàn bằng state React, không nạp <code>bootstrap.bundle.min.js</code>. Toàn bộ màu chủ đạo, font chữ và màu trạng thái lịch hẹn được gom vào đúng một tệp <code>theme.css</code>, kết hợp 4 component dùng chung trong <code>components/common/</code> nên màn hình của cả 5 thành viên luôn đồng nhất."</li>
      <li><em>Câu trả lời kém:</em> "Nhóm em tải một mẫu template miễn phí trên mạng rồi mỗi bạn tự chỉnh CSS riêng cho màn hình của mình." — <em>Vì sao mất điểm:</em> Cho thấy nhóm không có thiết kế chung và lý giải ngay vì sao lúc demo giao diện bị chắp vá.</li>
    </ul>
  </li>
  <li><strong>(CQ4.1 &amp; LOC) "Nhóm đã xây những component dùng chung nào? Tái dùng một component <code>DataTable</code> có làm số LOC cá nhân bị ít đi không?"</strong>
    <ul>
      <li><em>Câu trả lời tốt:</em> "Nhóm em tách <code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code> và <code>ConfirmModal</code> vào <code>components/common/</code>. Theo FLM sylID 12037, LOC được chấm theo độ phức tạp và chất lượng, nên mã lặp dễ bị đánh giá thấp; viết một <code>DataTable</code> sạch có trạng thái loading/empty và tái dùng ở 4 màn thể hiện chất lượng thiết kế tốt hơn hẳn so với chép-dán 4 cái bảng giống hệt nhau, đồng thời giúp các bạn khác dồn công sức vào logic nghiệp vụ."</li>
      <li><em>Câu trả lời kém:</em> "Nhóm em cố tình không viết component dùng chung để mỗi bạn có nhiều dòng code hơn." — <em>Vì sao chưa thuyết phục:</em> FLM chấm LOC theo độ phức tạp và chất lượng, nên mã lặp rất dễ bị đánh giá thấp về chất lượng thiết kế và khó bảo vệ khi trả lời CQ4.1.</li>
    </ul>
  </li>
  <li><strong>(CQ4.3) "Giải thích cấu trúc thư mục front end và quy ước đặt tên của nhóm. Cấu trúc này giảm xung đột Git thế nào?"</strong>
    <ul>
      <li><em>Câu trả lời tốt:</em> "Nhóm em tổ chức theo tính năng (<code>features/auth</code>, <code>doctors</code>, <code>appointments</code>, <code>admin</code>) tách biệt với tầng dùng chung (<code>components/common</code>, <code>layouts</code>, <code>app/routes</code>) và giữ luật phụ thuộc một chiều. Mỗi bạn chịu trách nhiệm một thư mục tính năng, dùng chung ESLint + Prettier tự format khi lưu nên rất hiếm khi sửa đè lên tệp của nhau."</li>
      <li><em>Câu trả lời kém:</em> "Tất cả để chung trong <code>src/components/</code> và <code>src/pages/</code>, ai push sau bị lỗi thì tự sửa conflict." — <em>Vì sao mất điểm:</em> Không trả lời được CQ4.3 và tự gây rủi ro vỡ nhánh ngay sát buổi chấm.</li>
    </ul>
  </li>
  <li><strong>(CLO3 Bảo mật) "Nhóm em đã bọc <code>/admin/users</code> bằng <code>ProtectedRoute</code> rồi, vậy bệnh nhân có chắc chắn không lấy được danh sách tài khoản của admin nữa không?"</strong>
    <ul>
      <li><em>Câu trả lời tốt:</em> "Không chắc chắn ạ. <code>ProtectedRoute</code> chạy ở trình duyệt nên chỉ ngăn hiển thị giao diện nhầm (UX). Bệnh nhân vẫn có thể sửa state trong DevTools hoặc dùng Postman/curl gọi thẳng <code>GET /api/v1/admin/users</code>. Chặn thật sự bắt buộc phải nằm ở backend Express bằng <code>requireAuth</code>, <code>requireRole('ADMIN')</code> và kiểm quyền sở hữu."</li>
      <li><em>Câu trả lời kém:</em> "Có ạ, vì em đã ẩn nút menu Admin và chặn đường dẫn <code>/admin/users</code> trên React Router." — <em>Vì sao mất điểm:</em> Nhầm lẫn giữa ẩn giao diện và phân quyền bảo mật là lỗi chí mạng khi bảo vệ đồ án.</li>
    </ul>
  </li>
</ol>
<p><strong>Hai câu trắc nghiệm tình huống tự kiểm nhanh:</strong></p>
<ul>
  <li><strong>Tình huống A:</strong> Lễ tân đã đăng nhập, đang đứng ở <code>/staff/queue</code> rồi bấm F5 thì lập tức bị đá ra <code>/login</code> dù cookie phiên vẫn còn hạn. Nguyên nhân khả dĩ nhất là gì? <strong>Đáp án:</strong> <code>ProtectedRoute</code> kiểm tra <code>if (!user)</code> trước khi kiểm tra <code>if (authStatus === 'loading')</code>, khiến nó chuyển hướng ngay lúc ứng dụng còn chưa kịp gọi xong API khôi phục phiên.</li>
  <li><strong>Tình huống B:</strong> Một thành viên import hằng số <code>APPOINTMENT_STATUS_LABELS</code> từ <code>features/appointments/constants.js</code> vào bên trong <code>components/common/DataTable.jsx</code>. Khi review Merge Request, bạn cần yêu cầu sửa điều gì? <strong>Đáp án:</strong> Vi phạm luật phụ thuộc một chiều làm component dùng chung bị dính chặt vào một feature; yêu cầu bỏ import đó và truyền hàm <code>col.render(row)</code> từ trang lịch hẹn vào.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Design System &amp; Storybook:</strong> Các đội sản phẩm vừa và lớn tài liệu hoá toàn bộ component dùng chung lên Storybook để lập trình viên và thiết kế viên (designer) xem trực tiếp từng trạng thái (mặc định, đang tải, lỗi, vô hiệu hoá) trước khi ghép vào màn hình thật.</li>
  <li><strong>TypeScript + Path Alias (bí danh đường dẫn):</strong> Thay vì viết đường dẫn tương đối dài ngoằng <code>../../../../components/common/DataTable</code>, nhóm cấu hình bí danh <code>@/components/common/DataTable</code> trong Vite/tsconfig và dùng TypeScript để bắt lỗi truyền sai tên prop ngay từ lúc biên dịch.</li>
  <li><strong>Chia nhỏ bundle theo route (Code Splitting):</strong> Các trang quản trị nặng được bọc bằng <code>React.lazy()</code> + <code>Suspense</code> để bệnh nhân mở trang chủ không phải tải luôn mã JavaScript của khu Admin (xem <a href="/courses/react/learn?lessonSlug=rx-8-3-lazy">React Bài 8.3</a>).</li>
  <li><strong>Cổng kiểm lint tự động &amp; test component:</strong> Công ty gắn ESLint/Prettier vào bước kiểm trước khi commit và trên pipeline CI (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a>), đồng thời viết test kiểm hành vi cho component dùng chung bằng Testing Library (<a href="/courses/testing/learn?lessonSlug=tst-6-1-testing-library">Testing Bài 6.1</a>).</li>
</ul>

<div class="note-ct"><strong>Ghi chú thực tế — cuongthai.com:</strong> Trang <code>cuongthai.com</code> vận hành front end bằng Next.js (React) kết nối với backend Node.js + Express + TypeScript. Việc tách rõ các khung layout dùng chung, thanh điều hướng và khối giao diện tái sử dụng khỏi từng phân hệ riêng (như khoá học, bài viết và công cụ quản lý dự án <strong>CT Work</strong>) giúp hệ thống mở rộng thêm nhiều khu chức năng mà giao diện vẫn giữ trọn một ngôn ngữ thiết kế thống nhất.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Em hãy kể cách nhóm tổ chức cấu trúc front end React trong đồ án môn học." (Câu phỏng vấn OJT theo khung STAR)</strong>
    <p><em>Gợi ý trả lời theo STAR:</em> <strong>Situation (Bối cảnh):</strong> Nhóm 4–5 sinh viên xây ứng dụng MERN nhiều vai trò trong 4 iteration. <strong>Task (Nhiệm vụ):</strong> Tránh xung đột mã nguồn và giữ giao diện thống nhất trên 11 màn hình. <strong>Action (Hành động):</strong> Chốt React-Bootstrap + một tệp biến màu <code>theme.css</code>, tổ chức thư mục theo tính năng giữ phụ thuộc một chiều, tách 4 component dùng chung (<code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, <code>ConfirmModal</code>) và commit cấu hình ESLint + Prettier chung. <strong>Result (Kết quả):</strong> Cả nhóm code song song ít xung đột, giao diện đồng bộ và vượt qua các buổi review đúng tiến độ.</p>
  </li>
  <li><strong>"Làm thế nào để cài đặt route bảo vệ theo vai trò trong React Router, và nó có hạn chế bảo mật gì?"</strong>
    <p><em>Trả lời ngắn:</em> Thiết kế bộ guard phủ đủ 5 chốt ở Mục 5 (trong đó riêng <code>ProtectedRoute</code> rút gọn thành 3 ý chính theo thứ tự: đang tải phiên → hiện <code>FullPageSpinner</code> để F5 không bị đá về <code>/login</code>; chưa đăng nhập → chuyển <code>/login?next=</code> có lọc chống Open Redirect ở cả guard lẫn <code>LoginPage</code>; và sai vai trò → chuyển trang <code>/forbidden</code> 403; đi kèm <code>GuestOnlyRoute</code> cho <code>/login</code> và route dự phòng <code>*</code> cho 404). Nhấn mạnh luôn rằng route guard phía client chỉ phục vụ UX, còn phân quyền bảo mật thật bắt buộc kiểm ở API backend.</p>
  </li>
  <li><strong>"Làm sao thiết kế <code>DataTable</code> hoặc <code>ConfirmModal</code> dùng chung mà không bị phình to thành hàng chục cờ boolean?"</strong>
    <p><em>Trả lời ngắn:</em> Giữ component dùng chung trung lập với nghiệp vụ và dùng cơ chế ghép (composition) qua <code>columns[].render(row)</code> hoặc <code>children</code>. Component chung chỉ lo khung bảng, trạng thái tải và trạng thái rỗng; phần hiển thị badge hay nút bấm đặc thù do chính màn hình tính năng truyền vào.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Áp dụng trực tiếp bài học vào đề tài dự án xuyên suốt bạn đã chọn ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a> (<strong>Làm cùng nhóm 4–6 người:</strong> chia việc qua GitLab Issue; <strong>Tự học 1 mình:</strong> tự đóng lần lượt các vai bằng các nhánh Git riêng biệt):</p>
  <ol>
    <li><strong>Khoá theme và khung thư mục:</strong> Tạo tệp <code>client/src/styles/theme.css</code> ghi đè cả <code>--bs-primary</code> lẫn <code>.btn-primary</code> (<code>--bs-btn-*</code>) cùng màu trạng thái của đề tài, và dựng đủ các thư mục <code>app/routes/</code>, <code>components/common/</code>, <code>layouts/</code>, <code>lib/</code> cùng từng thư mục con trong <code>features/</code> khớp với SRS của bạn.</li>
    <li><strong>Chuyển thể cấu hình route:</strong> Chép hai tệp <code>chay/wdp301-d4-2-cau-truc-frontend/route-config.mjs</code> và <code>route-guard.mjs</code> sang dự án của bạn, thay danh sách màn hình và vai trò của ClinicBook bằng đúng màn hình và vai trò trong đề tài bạn chọn.</li>
    <li><strong>Chạy kiểm chứng cây route và bộ chặn quyền:</strong> Chạy <code>node 01-in-cay-route-va-menu.mjs</code> và <code>node 02-kiem-tra-protected-route.mjs</code> (đã sửa theo vai trò của bạn) để xác nhận không trùng path, không sót màn hình SRS, có đủ 403/404 và chặn sạch Open Redirect.</li>
    <li><strong>Xây hai component dùng chung đầu tiên:</strong> Viết <code>DataTable.jsx</code> và <code>ConfirmModal.jsx</code> bằng React-Bootstrap trong <code>components/common/</code> rồi gọi lại chúng trên ít nhất hai màn hình tính năng khác nhau.</li>
    <li><strong>Commit bộ quy chuẩn và scripts nhóm:</strong> Cài đủ các gói ở Mục 7 (kể cả <code>globals</code>), khai báo <code>lint</code>, <code>format</code>, <code>format:check</code> trong <code>client/package.json</code> rồi đưa <code>eslint.config.js</code>, <code>.prettierrc</code>, <code>.vscode/settings.json</code> và bản <code>client/CONTRIBUTING.md</code> đã sửa theo đề tài vào repo GitLab.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Script in cây route báo đủ 100% màn hình SRS (<code>thieu: 0</code>), toàn bộ ca kiểm phân quyền và chống Open Redirect đều in <code>PASS</code>, hai lệnh <code>npm run lint</code> và <code>npm run format:check</code> thoát với mã <code>0</code>, và ít nhất hai màn hình khác nhau dùng chung <code>DataTable</code> cùng <code>ConfirmModal</code> chạy mượt.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Design Tokens (Biến thiết kế)</span><span class="v">Tập biến CSS dùng chung cho màu sắc, phông chữ, bo góc và màu trạng thái đặt tập trung ở một tệp duy nhất.</span></div>
  <div class="kv"><span class="k">Feature-based Structure (Cấu trúc theo tính năng)</span><span class="v">Cách gom mã nguồn theo từng miền nghiệp vụ (<code>features/doctors</code>, <code>features/appointments</code>) thay vì dồn phẳng theo loại tệp.</span></div>
  <div class="kv"><span class="k">Unidirectional Dependency (Phụ thuộc một chiều)</span><span class="v">Nguyên tắc lệnh import chỉ đi từ app/feature xuống component dùng chung và tiện ích, không bao giờ đi ngược lại.</span></div>
  <div class="kv"><span class="k">Domain-agnostic Component (Component trung lập nghiệp vụ)</span><span class="v">Khối giao diện tái dùng (như <code>DataTable</code>, <code>ConfirmModal</code>) không chứa tên hay luật riêng của thực thể nghiệp vụ nào.</span></div>
  <div class="kv"><span class="k">Layout Route &amp; <code>&lt;Outlet /&gt;</code> (Route khung vỏ)</span><span class="v">Route cha trong React Router vẽ khung giao diện chung (Navbar/Sidebar) và chừa khe <code>&lt;Outlet /&gt;</code> để nạp các route con.</span></div>
  <div class="kv"><span class="k">ProtectedRoute (Route bảo vệ)</span><span class="v">Component cổng kiểm tra trạng thái tải phiên, đăng nhập và vai trò trước khi cho phép hiển thị <code>&lt;Outlet /&gt;</code>.</span></div>
  <div class="kv"><span class="k">Open Redirect (Chuyển hướng mở)</span><span class="v">Lỗ hổng xảy ra khi ứng dụng chuyển hướng theo tham số <code>?next=</code> chưa lọc, khiến người dùng bị đẩy sang trang lừa đảo bên ngoài.</span></div>
  <div class="kv"><span class="k">Flat Config (Cấu hình phẳng ESLint 9)</span><span class="v">Định dạng tệp cấu hình JavaScript hiện đại <code>eslint.config.js</code> kết hợp <code>eslint-config-prettier</code> để kiểm lỗi sạch sẽ.</span></div>
  <div class="kv"><span class="k">Over-abstraction (Trừu tượng quá tay)</span><span class="v">Tình trạng nhồi quá nhiều cờ boolean đặc thù của từng màn vào một component dùng chung khiến nó cồng kềnh và dễ vỡ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chốt <strong>React-Bootstrap</strong> (đúng mô tả FLM sylID 12037) kết hợp một tệp biến màu <code>theme.css</code> duy nhất giúp nhóm 4–6 người giữ giao diện đồng nhất ngay từ Iteration 1.</li>
  <li>Tổ chức <strong>cây thư mục theo tính năng (feature-based)</strong> kèm luật phụ thuộc một chiều giúp giảm tối đa xung đột Git và loại bỏ phụ thuộc vòng.</li>
  <li>Xây một lần 4 component trung lập nghiệp vụ (<code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, <code>ConfirmModal</code>) vừa rút ngắn thời gian dựng màn hình vừa nâng chất lượng mã cho phần chấm LOC.</li>
  <li>Dùng <strong>Layout Route</strong> lồng nhau (<code>PublicLayout</code>, <code>AuthLayout</code>, <code>DashboardLayout</code>) và hàm thuần <strong>ProtectedRoute</strong> xử lý đủ 5 tình huống: đang tải F5 (<code>WAIT</code>), <code>guestOnly</code>, chưa đăng nhập (<code>/login?next=</code> có lọc Open Redirect), sai role (<code>/forbidden</code> 403) và trang 404 (<code>*</code>).</li>
  <li><code>ProtectedRoute</code> phía React chỉ bảo vệ <strong>trải nghiệm người dùng (UX)</strong> — lớp bảo mật thật luôn phải đặt ở middleware Express phía backend.</li>
  <li>Commit sẵn <strong>ESLint 9 + Prettier + cài đặt VS Code</strong> cùng tài liệu <code>CONTRIBUTING.md</code> giúp Merge Request sạch tiếng ồn định dạng và tránh lỗi phân biệt hoa/thường tên tệp khi lên Linux CI.</li>
</ul>

<a class="link-card" href="https://react.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React (react.dev)</span><span class="lc-sub">Nguồn chuẩn về tư duy chia component, truyền props, ghép component (composition) và giữ hàm render thuần khiết.</span></span>
</a>
<a class="link-card" href="https://reactrouter.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React Router</span><span class="lc-sub">Hướng dẫn chi tiết về route lồng nhau, Layout Route với Outlet, Navigate và route dự phòng 404.</span></span>
</a>
<a class="link-card" href="https://getbootstrap.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🎨</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Bootstrap 5</span><span class="lc-sub">Tra cứu hệ lưới responsive 12 cột, lớp tiện ích khoảng cách và biến CSS (--bs-*) để tuỳ biến theme nhóm.</span></span>
</a>
<a class="link-card" href="https://react-bootstrap.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React-Bootstrap</span><span class="lc-sub">Bộ component Bootstrap viết chuẩn React (Table, Pagination, Form, Modal, Navbar) không cần Bootstrap JS thao tác DOM.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Giải thích vì sao kiểm soát truy cập luôn phải thực thi ở API server, không bao giờ chỉ dựa vào route guard phía client.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.3 — Data on the front end: API client, loading/error states, forms & shared state|||4.3 — Dữ liệu ở front end: API client, trạng thái tải/lỗi, form & state dùng chung",
      slug: "wdp301-d4-3-state-goi-api",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Xây lớp API client có interceptor 401 refresh 1 lần, thiết kế đủ 4 trạng thái tải/lỗi/rỗng/thành công, validate form hai lớp, chọn state dùng chung và xử lý lỗi tích hợp FE–BE.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 4 · Lesson 4.3 · Iteration 1–2 (FLM Sessions 11–30 · CLO2, CLO3, CLO4)</span>
<h2>Data on the front end: an API client with interceptors, loading/error states, forms and shared state</h2>
<p class="lead">A clean component tree from Lesson 4.2 is still an empty shell until real data flows safely between React and Express. In this lesson you will build one centralized API client with automatic single-flight 401 token refresh, guarantee all four UI states on every screen, combine fast client-side form validation with server error mapping, choose the right shared-state tool, and diagnose the eight FE–BE integration bugs that break student demos most often.</p>

<div class="callout ok"><strong>Where this fits in the WDP301 syllabus (FLM sylID 12037):</strong> This lesson maps to <strong>Sessions 11–30</strong> (Construction phase, <strong>Iteration 1–2</strong> — implementing front-end data flows, form handling, and FE–BE integration). It targets <strong>CLO3</strong> (building production-style React interfaces connected to Express/MongoDB), supported by <strong>CLO2</strong> (clean layered module design) and <strong>CLO4</strong> (contract-driven team collaboration). It directly answers constructive questions <strong>CQ6.1</strong> (data, components, and events on every screen) and <strong>CQ7.3</strong> (how screens integrate with the backend and common integration errors). You learned basic React state and hooks in <a href="/academy/courses/front-end-web-development-with-react">FER202</a>, built Express APIs in <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a>, and saw a minimal axios snippet in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Lesson 4.1</a>; here we upgrade that starter code to team-ready architecture on <strong>ClinicBook (Team G03)</strong>. You will apply everything in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lesson 4.4 (Lab 4)</a>, test it systematically in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>, and reuse this exact client contract for mobile in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a>.</div>

<h3>1. Why calling raw fetch() inside every page breaks a 5-person project</h3>
<p>In <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Lesson 4.1</a>, you saw a quick starter pattern: an axios instance reading <code>localStorage.getItem('token')</code> and a <code>useEffect</code> calling <code>api.get('/appointments')</code> without loading, empty, or error handling. That is fine for a 10-minute solo demo. Now imagine five WDP301 teammates building the 11 screens of <strong>ClinicBook (Team G03)</strong> from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Lesson 4.2</a> without a shared data layer:</p>
<ul>
  <li>Member A hardcodes <code>http://localhost:5000/api/v1/doctors</code> in three pages; when the team deploys in Chapter 7, all three screens break.</li>
  <li>Member B handles <code>401</code> by calling <code>window.location.href = '/login'</code> inside every component, kicking users out every 15 minutes even though the backend supports refresh tokens from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>.</li>
  <li>Member C renders <code>items.map(...)</code> directly while data is loading; when the API returns an error object instead of an array, the whole React screen crashes white in the middle of the 45-minute On-going Assessment review.</li>
  <li>Member D copies the doctor list into a giant global Context that never refetches after a new booking is created, so the lecturer sees stale data until someone presses F5.</li>
</ul>
<p>Think of an API client like a company's <strong>central mailroom</strong>. Instead of every employee driving their own motorbike to the post office, writing their own return address, and arguing with security guards at the gate, every letter goes through one mailroom that stamps the sender badge, checks the delivery rules, handles expired passes once, and returns a clean receipt. Your React pages should never care about HTTP headers or refresh cookies — they just call <code>appointmentApi.create(payload)</code> and render the result.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d4-3-state-goi-api-a1.webp" alt="Illustration of a centralized front-end API client handling three concurrent requests when an access key expires by queuing them behind a single refresh cycle before retrying, paired with four UI state cards for loading, empty, error with retry, and populated success"></p>

<h3>2. One team-wide API client: axios instance, env baseURL and single-flight 401 refresh (CQ6.1)</h3>
<p>Every request from your React front end should pass through <strong>one</strong> shared module, typically <code>client/src/lib/apiClient.js</code>. Five design rules keep all teammates aligned:</p>
<ol>
  <li><strong>Read <code>baseURL</code> from an environment variable:</strong> Following the Twelve-Factor config principle, never hardcode <code>localhost:5000</code> in source code. In Vite, client-exposed variables <strong>must</strong> start with <code>VITE_</code> (for example <code>VITE_API_BASE_URL=http://localhost:5000/api/v1</code> in <code>client/.env.example</code>).</li>
  <li><strong>Set a sensible <code>timeout</code> and <code>withCredentials: true</code>:</strong> A timeout stops requests from hanging forever on shaky campus Wi-Fi, and <code>withCredentials: true</code> tells the browser to send and accept the <code>HttpOnly</code> refresh cookie built in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>.</li>
  <li><strong>Request interceptor attaches the Access Token:</strong> Read the short-lived <code>accessToken</code> from your in-memory auth store (not scattered <code>localStorage</code> calls) and attach <code>Authorization: Bearer &lt;token&gt;</code> automatically.</li>
  <li><strong>Response interceptor normalizes errors:</strong> Convert Axios or network errors into one consistent <code>ApiError</code> shape (<code>{ status, code, message, details }</code>) matching the backend error contract from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>.</li>
  <li><strong>401 response triggers a single-flight refresh and retries ONCE:</strong> Suppose the user opens the dashboard after 20 minutes away. React fires three requests at the exact same millisecond: <code>GET /appointments</code>, <code>GET /doctors</code>, and <code>GET /auth/me</code>. All three receive <code>401 TOKEN_EXPIRED</code>. Think of three coworkers arriving at a gated building together with expired visitor badges: <strong>only ONE coworker walks to the reception desk to renew the pass</strong>, while the other two wait calmly in line and share the fresh pass once it arrives. If all three called <code>POST /api/v1/auth/refresh</code> simultaneously, the first call would rotate the refresh token and the second call would send the old token — triggering the backend's <strong>Reuse Detection</strong> (Lesson 3.2) and logging the legitimate user out!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Request leaves React</span><span class="lz-d">Request interceptor attaches <code>Authorization: Bearer &lt;accessToken&gt;</code> from memory and sends cookies via <code>withCredentials: true</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Server returns 401</span><span class="lz-d">Response interceptor checks: is this NOT <code>/auth/login</code>, NOT <code>/auth/refresh</code>, and NOT already retried (<code>!config._retry</code>)?</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Single-flight lock</span><span class="lz-d">If <code>refreshPromise</code> is null, start ONE <code>POST /auth/refresh</code> call. Any other concurrent 401 awaits that exact same Promise.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Swap token &amp; retry once</span><span class="lz-d">When refresh succeeds, store the new <code>accessToken</code>, mark <code>config._retry = true</code>, and replay each waiting request once.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Refresh fails → Logout once</span><span class="lz-d">If <code>/auth/refresh</code> returns 401 (expired or revoked), clear memory token and invoke <code>onUnauthorized()</code> once inside the shared refresh Promise before redirecting to <code>/login?next=...</code>.</span></div>
</div>

<p>Below is the team-ready Axios version for your Vite React app (illustrative React/Axios code; Section 7 runs the exact same refresh-once algorithm live in Node.js on standard <code>fetch</code> against real Express 5):</p>

<pre><code class="language-javascript"><span class="tok-comment">// client/src/lib/apiClient.js — one Axios client for the whole WDP301 team</span>
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

<span class="tok-comment">// In-memory token bridge wired by AuthProvider (keeps AuthContext decoupled from Axios)</span>
let tokenBridge = {
  getAccessToken: () =&gt; null,
  setAccessToken: () =&gt; {},
  onUnauthorized: () =&gt; {}
};

export function configureApiAuth(bridge) {
  tokenBridge = { ...tokenBridge, ...bridge };
}

export class ApiError extends Error {
  constructor({ status, code, message, details = [] }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: { Accept: 'application/json' }
});

<span class="tok-comment">// 1. Request interceptor: attach short-lived access token</span>
apiClient.interceptors.request.use((config) =&gt; {
  const token = tokenBridge.getAccessToken();
  if (token &amp;&amp; !config.skipAuth) {
    config.headers.Authorization = &#96;Bearer &#36;{token}&#96;;
  }
  return config;
});

let inflightRefresh = null;

function normalizeAxiosError(err) {
  if (err instanceof ApiError) return err;
  if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
    return new ApiError({ status: 0, code: 'ERR_CANCELED', message: 'Yeu cau da bi huy.' });
  }
  if (!err?.response) {
    return new ApiError({
      status: 0,
      code: err?.code === 'ECONNABORTED' ? 'REQUEST_TIMEOUT' : 'NETWORK_ERROR',
      message: 'Khong the ket noi may chu. Kiem tra mang roi thu lai.'
    });
  }
  const { status, data } = err.response;
  const e = data?.error || {};
  return new ApiError({
    status,
    code: e.code || &#96;HTTP_&#36;{status}&#96;,
    message: e.message || 'Yeu cau that bai, vui long thu lai.',
    details: Array.isArray(e.details) ? e.details : []
  });
}

<span class="tok-comment">// 2. Response interceptor: single-flight 401 refresh + retry once</span>
apiClient.interceptors.response.use(
  (response) =&gt; response.data,
  async (err) =&gt; {
    const original = err.config;
    const status = err.response?.status;
    const url = original?.url || '';
    const isAuthCall = url.includes('/auth/login') || url.includes('/auth/refresh');

    if (status === 401 &amp;&amp; original &amp;&amp; !original._retry &amp;&amp; !original.skipAuth &amp;&amp; !isAuthCall) {
      original._retry = true;
      try {
        if (!inflightRefresh) {
          inflightRefresh = apiClient
            .post('/auth/refresh', null, { skipAuth: true })
            .then((res) =&gt; {
              const nextToken = res?.data?.accessToken;
              if (!nextToken) {
                throw new ApiError({ status: 401, code: 'REFRESH_INVALID', message: 'Phien dang nhap da het han.' });
              }
              tokenBridge.setAccessToken(nextToken);
              return nextToken;
            })
            .catch((refreshErr) =&gt; {
              <span class="tok-comment">// Runs once per failed refresh cycle even if 3 parallel 401s await inflightRefresh</span>
              tokenBridge.setAccessToken(null);
              tokenBridge.onUnauthorized('SESSION_EXPIRED');
              throw refreshErr;
            })
            .finally(() =&gt; {
              inflightRefresh = null;
            });
        }
        const freshToken = await inflightRefresh;
        original.headers.Authorization = &#96;Bearer &#36;{freshToken}&#96;;
        return apiClient(original);
      } catch (refreshErr) {
        return Promise.reject(normalizeAxiosError(refreshErr));
      }
    }

    return Promise.reject(normalizeAxiosError(err));
  }
);</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — An unguarded 401 interceptor creates an infinite refresh loop or kicks users out on parallel requests.</strong> Two classic mistakes happen in student projects: (1) forgetting to exclude <code>/auth/refresh</code> and forgetting the <code>_retry</code> flag — when the refresh cookie expires, <code>/auth/refresh</code> returns <code>401</code>, which triggers the 401 interceptor again forever until the browser tab freezes; (2) skipping the <code>inflightRefresh</code> single-flight lock — when a dashboard fires three requests at once (or React <code>StrictMode</code> runs an effect twice in dev), two <code>/auth/refresh</code> calls race, the second one reuses an already-rotated token, and the server revokes the whole session. Want to go deeper on client auth and refresh races? Study <a href="/courses/react/learn?lessonSlug=rx-14-1-xac-thuc">React Lesson 14.1</a> and <a href="/courses/authentication/learn?lessonSlug=auth-5-5-cuoc-dua-refresh">Authentication Lesson 5.5</a>.</p></div>

<h3>3. Four mandatory UI states on every screen: Loading, Error, Empty and Success (CQ6.1)</h3>
<p>Stand in a clinic waiting room and look at the overhead appointment screen. At any moment it tells patients one of four clear things: <em>"Fetching today's schedule…"</em> (<strong>Loading</strong>), <em>"Display lost connection to desk — tap Retry"</em> (<strong>Error</strong>), <em>"No appointments booked yet — book your first slot"</em> (<strong>Empty</strong>), or the actual table of patients (<strong>Success</strong>). If a screen only handles Success, then every slow network, blank database, or backend hiccup leaves users staring at a confusing blank white box or a crashed app.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Loading (initial vs background refetch)</div><div class="lz-nsub">Show a Skeleton or Spinner on the first load. When switching pages or filters with data already on screen, keep existing rows visible and dim them slightly so the screen does not jump.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Error (actionable, human-readable)</div><div class="lz-nsub">Translate <code>ApiError</code> into a clear Vietnamese message plus a <strong>Retry</strong> button for network/5xx errors. Never dump raw <code>AxiosError: Request failed with status code 500</code> to end users.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Empty (truly empty vs zero filter matches)</div><div class="lz-nsub">Distinguish "You have no appointments yet" (CTA button: <em>Book now</em>) from "No doctors match your search" (CTA button: <em>Reset filters</em>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Success (typed data + pagination)</div><div class="lz-nsub">Render clean rows into the shared <code>DataTable</code> and <code>PaginationBar</code> from Lesson 4.2 using <code>res.data</code> and <code>res.meta</code> from Lesson 3.3.</div></div></div>
</div>

<p>To make sure none of the five teammates forgets a state, build one tiny wrapper component <code>AsyncStateView</code> in <code>client/src/components/common/</code> and combine it with <code>AbortController</code> when fetching inside <code>useEffect</code> (so if a user types "Khoa" then quickly changes it to "Ha", the slower first request is canceled and cannot overwrite newer results):</p>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/components/common/AsyncStateView.jsx</span>
import { Alert, Button, Spinner } from 'react-bootstrap';

export function AsyncStateView({
  status,          <span class="tok-comment">// 'loading' | 'error' | 'empty' | 'success'</span>
  errorMessage,
  onRetry,
  emptyTitle = 'Chua co du lieu',
  emptyAction = null,
  children
}) {
  if (status === 'loading') {
    return (
      &lt;div className="py-5 text-center text-muted" role="status"&gt;
        &lt;Spinner animation="border" size="sm" className="me-2" /&gt;
        Dang tai du lieu...
      &lt;/div&gt;
    );
  }
  if (status === 'error') {
    return (
      &lt;Alert variant="danger" className="d-flex justify-content-between align-items-center"&gt;
        &lt;span&gt;{errorMessage || 'Khong tai duoc du lieu.'}&lt;/span&gt;
        {onRetry &amp;&amp; (
          &lt;Button variant="outline-danger" size="sm" onClick={onRetry}&gt;
            Thu lai
          &lt;/Button&gt;
        )}
      &lt;/Alert&gt;
    );
  }
  if (status === 'empty') {
    return (
      &lt;div className="py-5 text-center border rounded bg-light"&gt;
        &lt;p className="mb-3 text-muted"&gt;{emptyTitle}&lt;/p&gt;
        {emptyAction}
      &lt;/div&gt;
    );
  }
  return children;
}

<span class="tok-comment">// Inside AppointmentsPage.jsx — cancel stale fetches with AbortController</span>
<span class="tok-comment">// useEffect(() =&gt; {</span>
<span class="tok-comment">//   const controller = new AbortController();</span>
<span class="tok-comment">//   setState({ status: 'loading', items: [], error: null });</span>
<span class="tok-comment">//   apiClient.get('/appointments', { params: { status: filter }, signal: controller.signal })</span>
<span class="tok-comment">//     .then((res) =&gt; setState({</span>
<span class="tok-comment">//       status: res.data.length === 0 ? 'empty' : 'success',</span>
<span class="tok-comment">//       items: res.data, error: null</span>
<span class="tok-comment">//     }))</span>
<span class="tok-comment">//     .catch((err) =&gt; {</span>
<span class="tok-comment">//       if (err.code === 'ERR_CANCELED') return;</span>
<span class="tok-comment">//       setState({ status: 'error', items: [], error: err.message });</span>
<span class="tok-comment">//     });</span>
<span class="tok-comment">//   return () =&gt; controller.abort();</span>
<span class="tok-comment">// }, [filter, reloadTick]);</span></code></pre>

<p>Want deeper hands-on labs on fetch race conditions, skeleton loaders, and Error Boundaries? Check <a href="/courses/react/learn?lessonSlug=rx-6-1-fetch">React Lesson 6.1</a> and <a href="/courses/react/learn?lessonSlug=rx-6-4-loi-api">React Lesson 6.4</a>.</p>

<h3>4. Forms and client-side validation: great UX, NEVER a security boundary (CQ6.1)</h3>
<p>Think of a hospital reception desk. Before you stand in a 20-minute queue, a staff member at the door glances at your paper slip: <em>"You forgot to write your phone number and picked yesterday's date."</em> That quick check saves you time — that is <strong>client-side validation</strong>. Still, once you reach the clerk's computer inside, the clinic's system verifies your ID, checks whether the doctor's slot is truly free, and rejects any forged or duplicate request — that is <strong>server-side validation</strong> from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>.</p>
<p>A well-engineered form on ClinicBook (<code>SCR-04</code> Book Appointment) follows a strict 5-step submit lifecycle:</p>
<ol>
  <li><strong>Run fast client validation first:</strong> Catch missing doctor, empty time slot, or symptoms shorter than 5 characters immediately without wasting a network round trip.</li>
  <li><strong>Lock the submit button (<code>isSubmitting = true</code>):</strong> Change the button label to <em>"Đang gửi…"</em> and disable it so an impatient user on slow Wi-Fi cannot double-click and fire two booking requests.</li>
  <li><strong>Convert local Vietnam date + time into UTC ISO 8601:</strong> Never ship an ambiguous string like <code>"2027-03-20 09:30"</code> without timezone offset (more in Section 6).</li>
  <li><strong>Map backend <code>422</code> field errors straight onto <code>FormField</code>:</strong> Read <code>err.details</code> (<code>[{ field, reason }]</code>) and display each error right under its matching input, while mapping <code>409 SLOT_CONFLICT</code> to a clear banner prompting the user to pick another slot.</li>
  <li><strong>Unlock the button in <code>finally</code></strong> and navigate to <code>/appointments</code> with a success toast on <code>201 Created</code>.</li>
</ol>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/features/appointments/BookingForm.jsx (reuses FormField from Lesson 4.2)</span>
import { useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { apiClient } from '../../lib/apiClient';
import {
  validateBookingForm,
  mapApiErrorToFormState,
  toUtcIsoFromVietnamLocal
} from './bookingValidation';

export function BookingForm({ doctors, onCreated }) {
  const [values, setValues] = useState({ doctorId: '', date: '', time: '', note: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [banner, setBanner] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;
    setBanner('');

    const slotIso = values.date &amp;&amp; values.time
      ? toUtcIsoFromVietnamLocal(values.date, values.time)
      : '';
    const check = validateBookingForm({ doctorId: values.doctorId, slotIso, note: values.note });
    if (!check.valid) {
      setFieldErrors(check.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const res = await apiClient.post('/appointments', {
        doctorId: values.doctorId,
        slotIso,
        note: values.note.trim()
      });
      onCreated(res.data);
    } catch (apiErr) {
      const mapped = mapApiErrorToFormState(apiErr);
      setFieldErrors(mapped.fieldErrors);
      setBanner(mapped.bannerMessage);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    &lt;Form noValidate onSubmit={handleSubmit}&gt;
      {banner &amp;&amp; &lt;Alert variant="warning"&gt;{banner}&lt;/Alert&gt;}
      <span class="tok-comment">{/* Render FormField for doctorId, date, time, note with error={fieldErrors.xxx} */}</span>
      &lt;Button type="submit" disabled={isSubmitting}&gt;
        {isSubmitting ? 'Dang dat lich...' : 'Xac nhan dat lich'}
      &lt;/Button&gt;
    &lt;/Form&gt;
  );
}</code></pre>

<p><strong>Two details beginners often miss in <code>BookingForm</code>:</strong> (1) <code>if (isSubmitting) return;</code> reads React state from the current render closure, so two clicks fired within the exact same render tick before React re-renders can still slip past it — the <code>disabled={isSubmitting}</code> prop on <code>&lt;Button&gt;</code> (or a synchronous <code>useRef</code> lock if you also want to block rapid Enter-key double-submits) is the layer that truly blocks duplicate submits. (2) For the full runnable implementations of <code>validateBookingForm</code>, <code>mapApiErrorToFormState</code>, and <code>toUtcIsoFromVietnamLocal</code> imported above (plus <code>formatSlotVietnam</code>), inspect <code>chay/wdp301-d4-3-state-goi-api/form-validation.mjs</code>, which is exercised live by Demo 2 in Section 7.</p>

<div class="callout danger"><strong>Attacker's perspective — Why client-side validation gives ZERO security:</strong> Anyone can open Chrome DevTools, remove <code>required</code> or <code>disabled</code> from the HTML, or ignore React altogether and run <code>curl -X POST http://localhost:5000/api/v1/appointments</code> with a past date, a non-existent <code>doctorId</code>, or an extra <code>status: "CONFIRMED"</code> field (Mass Assignment). Client validation exists purely for user experience; every single business rule must still be enforced by your Express middleware and Mongoose schema (Lessons 2.3 and 2.4). Demo 2 in Section 7 proves this live.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on HTML5 <code>required</code> alone or forgetting to lock submit.</strong> Leaving validation solely to native browser tooltips produces inconsistent messages across browsers and cannot express business rules like "cannot book a past slot". Worse, forgetting <code>disabled={isSubmitting}</code> lets users double-click on slow networks, creating duplicate bookings or confusing <code>409</code> errors right after their own first click succeeded. For complex multi-step forms in larger projects, see <a href="/courses/react/learn?lessonSlug=rx-3-2-react-hook-form">React Lesson 3.2 (React Hook Form + Zod)</a> and <a href="/courses/react/learn?lessonSlug=rx-3-3-loi">React Lesson 3.3</a>.</p></div>

<h3>5. Shared state on the front end: Context vs Redux Toolkit vs TanStack Query (CQ6.1)</h3>
<p>One of the most frequent mistakes in student MERN projects is asking <em>"Should we put everything in Context or everything in Redux?"</em> That is the wrong question. Before picking a library, separate your front-end data into <strong>four distinct state layers</strong> — because each layer changes at a different rhythm and has a different source of truth:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Local UI state</span><span class="lz-v">Modal open/closed, active tab, form input draft. Lives inside one component with <code>useState</code> / <code>useReducer</code>. Never lift it to global state.</span></div>
  <div class="lz-layer"><span class="lz-k">2. URL state</span><span class="lz-v">Search query <code>?q=tim</code>, status filter <code>?status=PENDING</code>, current page <code>?page=2</code>. Lives in React Router's <code>useSearchParams</code> so F5 keeps the filter and links are shareable.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Shared client state</span><span class="lz-v">Logged-in user session, sidebar collapse, UI theme, active toast notifications. Low-frequency global state shared across many screens.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Server state (async cache)</span><span class="lz-v">Doctors list, appointments, patient records owned by MongoDB. Needs loading/error states, caching, deduplication, and refetching after mutations.</span></div>
</div>

<p>Now compare the three tools lecturers and interviewers always ask about:</p>

<table>
  <thead>
    <tr><th>Criteria</th><th>React Context (<code>useContext</code>)</th><th>Redux Toolkit (RTK)</th><th>TanStack Query (v5)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>What it solves best</strong></td><td>Shared client state that changes rarely: <code>AuthContext</code>, theme, language</td><td>Complex client-side workflows with many cross-cutting actions, time-travel debugging, or teams using RTK Query</td><td><strong>Server state</strong>: fetching, caching, background refetch, request deduplication, cache invalidation after mutations</td></tr>
    <tr><td><strong>Built-in loading / error / cache / retry</strong></td><td>None — you must hand-write <code>useEffect</code>, <code>AbortController</code>, loading, error, and refresh logic</td><td>None in plain slices; available only if you adopt <strong>RTK Query</strong></td><td>Built in out of the box (<code>isPending</code>, <code>isError</code>, <code>refetch</code>, <code>invalidateQueries</code>, stale-while-revalidate)</td></tr>
    <tr><td><strong>Re-render behavior</strong></td><td>Every consumer re-renders whenever the Context value object changes — dangerous for fast-changing lists</td><td>Fine-grained subscriptions via <code>useSelector</code> — only affected components re-render</td><td>Components subscribe only to the exact query keys and fields they read</td></tr>
    <tr><td><strong>Setup cost for a 5-person WDP301 team</strong></td><td>Zero extra packages — built into React</td><td>Moderate boilerplate (store, slices, thunks/RTK Query) — good if the whole team already practiced it in FER202</td><td>Small setup (one <code>QueryClientProvider</code>) — immediately deletes dozens of repetitive <code>useEffect</code> hooks</td></tr>
  </tbody>
</table>

<p><strong>Quick glossary for the terms in the table above:</strong></p>
<ul>
  <li><strong>RTK Query:</strong> The data-fetching and caching module bundled inside Redux Toolkit that replaces hand-written <code>createAsyncThunk</code> + loading/error reducers.</li>
  <li><strong>Time-travel debugging:</strong> Replaying past Redux actions and state snapshots step by step in Redux DevTools to trace how a UI bug happened.</li>
  <li><strong>Request deduplication:</strong> When two components mount and ask for the same query key at the same millisecond, only one HTTP request goes over the network and both share the response.</li>
  <li><strong>Stale-while-revalidate:</strong> Show cached data right away so the page feels instant, while silently fetching fresh data in the background and updating the UI when it arrives.</li>
  <li><strong><code>invalidateQueries</code>:</strong> Marks a cached query key as outdated so TanStack Query automatically refetches it — for example, right after <code>POST /appointments</code> succeeds inside <code>useMutation</code>, calling <code>queryClient.invalidateQueries({ queryKey: ['appointments'] })</code> refreshes the appointments list automatically without pressing F5.</li>
</ul>

<p><strong>Pragmatic recipe for ClinicBook (Team G03) in WDP301:</strong></p>
<ul>
  <li>Use <strong><code>AuthContext</code></strong> (React Context) strictly for authentication state (<code>user</code>, <code>accessToken</code>, <code>isBootstrapping</code>, <code>login</code>, <code>logout</code>) — it changes only when signing in, refreshing, or signing out.</li>
  <li>Keep search, filter, sort, and pagination in <strong>URL state</strong> (<code>useSearchParams</code>) so pressing F5 or hitting the Back button works naturally (see <a href="/courses/react/learn?lessonSlug=rx-5-4-url-state">React Lesson 5.4</a>).</li>
  <li>Use <strong>TanStack Query v5</strong> for server data — note that v5 requires a single options object (the array-first argument was v4): <code>useQuery({ queryKey: ['appointments', filters], queryFn: () =&gt; appointmentApi.list(filters) })</code> paired with <code>useMutation</code> and <code>queryClient.invalidateQueries({ queryKey: ['appointments'] })</code>. If your team already standardized on <strong>Redux Toolkit</strong> from <a href="/academy/courses/front-end-web-development-with-react">FER202</a>, use RTK Query rather than hand-written <code>createAsyncThunk</code> for every CRUD list.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Stuffing server data and UI flags into one giant <code>AppContext</code>.</strong> Putting <code>user</code>, <code>doctors</code>, <code>appointments</code>, <code>searchText</code>, and <code>toast</code> into a single Context causes every keystroke in the search box to re-render the header, sidebar, and entire table tree — AND leaves you maintaining stale arrays manually after every <code>POST</code> or <code>DELETE</code>. Keep Context small and split by concern (see <a href="/courses/react/learn?lessonSlug=rx-5-1-context">React Lesson 5.1</a> and <a href="/courses/react/learn?lessonSlug=rx-6-2-tanstack">React Lesson 6.2</a>).</p></div>

<h3>6. FE–BE integration and the 8 bugs that break WDP301 demos (CQ7.3)</h3>
<p>Every semester, the exact same drama plays out 48 hours before On-going Assessment 1: the backend developer says <em>"My API works in Postman!"</em>, the frontend developer says <em>"My React page works with mock JSON!"</em>, and the moment they connect React to Express, half the screens fail. This table catalogs the <strong>eight most common FE–BE integration bugs</strong> so your team fixes them in minutes instead of arguing overnight:</p>

<table>
  <thead>
    <tr><th>#</th><th>Integration bug</th><th>What you see in browser / Console</th><th>Root cause</th><th>Permanent fix for the team</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td><strong>CORS blocked</strong></td><td><code>Access to fetch ... blocked by CORS policy</code> (red error in Console, even though server code ran)</td><td>FE runs on <code>http://localhost:5173</code> while BE runs on <code>:5000</code>; BE forgot <code>cors({ origin, credentials: true })</code> or illegally combined <code>origin: '*'</code> with <code>credentials: true</code></td><td>Whitelist exact FE origin in <code>CORS_ORIGINS</code> env var and enable <code>credentials: true</code> on both Express and Axios/fetch (Lesson 3.2)</td></tr>
    <tr><td><strong>2</strong></td><td><strong>Field name mismatch</strong></td><td>Table shows blank cells or <code>undefined</code>; <code>key={a._id}</code> warnings</td><td>BE returns <code>fullName</code> / <code>_id</code> while FE reads <code>name</code> / <code>id</code>, or FE forgets the <code>{ success, data, meta }</code> wrapper and reads <code>res.map()</code> instead of <code>res.data.map()</code></td><td>Lock one JSON contract doc (Lesson 2.3) in GitLab; normalize <code>_id</code> → <code>id</code> once in BE DTO/serializer and unwrap <code>response.data</code> once in <code>apiClient</code></td></tr>
    <tr><td><strong>3</strong></td><td><strong>Data type mismatch</strong></td><td>BE returns <code>400/422</code> or MongoDB stores <code>"250000"</code> as string so sorting breaks</td><td>HTML <code>&lt;input&gt;</code> always returns a <code>string</code>; FE sends <code>fee: "250000"</code> or <code>page: "2"</code> while BE expects a <code>number</code> or <code>boolean</code></td><td>Cast numbers/booleans cleanly in FE payload builders AND coerce/validate strictly on BE (Lesson 2.3 &amp; 2.4)</td></tr>
    <tr><td><strong>4</strong></td><td><strong>Timezone shift</strong></td><td>Patient picks <code>09:30</code> VN time, but saved slot shows <code>02:30</code> or shifts to the previous day on a UTC cloud server</td><td>Sending naive local strings without offset, or passing <code>YYYY-MM-DD</code> into <code>new Date()</code> and shifting across midnight UTC</td><td>Send exact timestamps as <strong>ISO 8601 with offset or UTC <code>Z</code></strong> (e.g. <code>2027-03-20T02:30:00.000Z</code>); render with <code>Intl.DateTimeFormat</code> pinned to <code>Asia/Ho_Chi_Minh</code>; keep date-only fields like birthdates as plain <code>YYYY-MM-DD</code> strings</td></tr>
    <tr><td><strong>5</strong></td><td><strong>Wrong <code>Content-Type</code></strong></td><td><code>req.body</code> is <code>undefined</code> on Express, or Multer file upload fails with empty <code>req.file</code></td><td>Sent JSON string without <code>Content-Type: application/json</code>, OR manually forced <code>Content-Type: application/json</code> on a <code>FormData</code> upload (stripping the multipart <code>boundary</code>)</td><td>Let <code>apiClient</code> omit <code>Content-Type</code> whenever <code>body instanceof FormData</code> so the browser generates the multipart boundary automatically</td></tr>
    <tr><td><strong>6</strong></td><td><strong>Broken error parsing</strong></td><td>Every failed form displays <code>"Request failed with status code 422"</code> instead of field errors</td><td>FE reads Axios's default <code>err.message</code> instead of the server envelope <code>err.response.data.error</code></td><td>Normalize every error once inside the response interceptor into <code>ApiError({ status, code, message, details })</code></td></tr>
    <tr><td><strong>7</strong></td><td><strong>Missing <code>HttpOnly</code> refresh cookie</strong></td><td><code>POST /auth/refresh</code> always returns <code>401 REFRESH_MISSING</code> even right after login</td><td>Forgot <code>withCredentials: true</code> / <code>credentials: 'include'</code>, mismatched <code>SameSite</code> across cross-site domains or wrong cookie <code>Path</code> (e.g. <code>Path=/api/v1/auth</code> does not match the refresh URL), OR BE set <code>Secure</code> when testing over plain <code>http://</code> via a LAN IP / non-localhost host (note: Chrome and Firefox treat <code>http://localhost</code> as a secure context and still accept <code>Secure</code> cookies)</td><td>Enable <code>credentials: 'include'</code> on client, align cookie <code>Path</code> with the refresh route and pick the right <code>SameSite</code> setting, and only add <code>; Secure</code> on HTTPS (<code>NODE_ENV === 'production'</code>) so LAN IP HTTP testing still works</td></tr>
    <tr><td><strong>8</strong></td><td><strong>Missing <code>VITE_</code> env prefix</strong></td><td>With <code>fetch().json()</code>: <code>SyntaxError: Unexpected token '&lt;'</code>. With Axios (<code>apiClient</code> returning <code>response.data</code>): Axios silently returns the raw HTML string with status <code>200</code>, so <code>res.data</code> is <code>undefined</code> and triggers <code>TypeError: Cannot read properties of undefined</code> (or <code>items.map is not a function</code> / blank page)</td><td>Defined <code>API_URL</code> instead of <code>VITE_API_BASE_URL</code> (or forgot to restart Vite after editing <code>.env</code>), so <code>baseURL</code> becomes <code>undefined</code> and fetches Vite's own <code>index.html</code></td><td>Always prefix Vite client variables with <code>VITE_</code>, restart <code>npm run dev</code> after edits, and fail fast if <code>VITE_API_BASE_URL</code> is missing</td></tr>
  </tbody>
</table>

<div class="callout warn"><strong>5-minute Chrome DevTools Network triage (stop FE vs BE blame games):</strong> Open <strong>DevTools → Network → Fetch/XHR</strong>, reproduce the bug, and inspect four tabs in order: (1) <strong>Headers</strong> — is the Request URL, Method, <code>Origin</code>, <code>Authorization</code>, or <code>Cookie</code> right? If wrong, fix FE; (2) <strong>Payload</strong> — do field names and types match the API contract? If wrong, fix FE; (3) <strong>Status &amp; Response</strong> — did the server return <code>500</code>, wrong status code, or missing fields? If yes, fix BE; (4) <strong>Console</strong> — CORS errors appear here when BE response lacks <code>Access-Control-Allow-Origin</code>. For timeouts, offline recovery, and Vite env details, see <a href="/courses/react/learn?lessonSlug=rx-14-2-api-that">React Lesson 14.2</a>.</div>

<h3>7. Real runnable Node.js demo: fetch API client calling Express 5 in-process with single-flight refresh</h3>
<p>In the lesson build environment, external sockets and port binding are restricted by the sandbox, so we run our real <strong>Express 5</strong> backend (<code>chay/wdp301-d4-3-state-goi-api/app.mjs</code>) directly in-process via <code>cong-cu/goi-app.mjs</code> wrapped in a browser-like <code>fetch</code> + Cookie Jar adapter (<code>in-process-fetch.mjs</code>). Our reusable client <code>api-client.mjs</code> defaults to standard <code>globalThis.fetch</code> — so on your own computer you can start <code>server.mjs</code> on port <code>19963</code> and call the exact same client over real HTTP with identical results.</p>

<p>Here is the core <code>refreshAccessTokenOnce()</code> + <code>request()</code> logic from <code>chay/wdp301-d4-3-state-goi-api/api-client.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d4-3-state-goi-api/api-client.mjs (excerpt)</span>
async function refreshAccessTokenOnce() {
  if (inflightRefresh) {
    onLog('REFRESH_WAIT', 'Dang cho phien refresh dang chay (single-flight)');
    return inflightRefresh;
  }

  onLog('REFRESH_START', &#96;POST &#36;{refreshPath}&#96;);
  inflightRefresh = (async () =&gt; {
    try {
      const response = await fetchImpl(&#96;&#36;{cleanBase}&#36;{refreshPath}&#96;, {
        method: 'POST',
        credentials: 'include',
        headers: { Accept: 'application/json' }
      });
      const payload = await parsePayload(response);
      if (!response.ok || !payload?.data?.accessToken) {
        throw toApiError(response.status, payload);
      }
      setAccessToken(payload.data.accessToken);
      onLog('REFRESH_OK', 'Da cap accessToken moi');
      return payload.data.accessToken;
    } catch (refreshErr) {
      setAccessToken(null);
      onLog('FORCE_LOGOUT', &#96;Refresh that bai (&#36;{refreshErr.code}) -&gt; dang xuat&#96;);
      onUnauthorized(refreshErr.code || 'SESSION_EXPIRED');
      throw refreshErr;
    }
  })();

  try {
    return await inflightRefresh;
  } finally {
    inflightRefresh = null;
  }
}

<span class="tok-comment">// Inside request(path, options): handle 401 once, never loop</span>
const isAuthEndpoint = path === refreshPath || path === '/auth/login';
if (response.status === 401 &amp;&amp; !skipAuth &amp;&amp; !_retry &amp;&amp; !isAuthEndpoint) {
  onLog('INTERCEPT_401', &#96;&#36;{method} &#36;{path} -&gt; 401 (&#36;{payload?.error?.code || 'UNAUTHORIZED'})&#96;);
  await refreshAccessTokenOnce();
  onLog('RETRY_ONCE', &#96;&#36;{method} &#36;{path} (lan thu lai duy nhat)&#96;);
  return request(path, { ...options, _retry: true });
}</code></pre>

<p><strong>Demo 1 — Concurrent 401 single-flight refresh &amp; revoked-session force logout:</strong> Running <code>node chay/wdp301-d4-3-state-goi-api/01-api-client-va-refresh-mot-lan.mjs</code> executes three real scenarios against Express 5:</p>
<ol>
  <li>Patient logs in (<code>an.nv@example.com</code>), receives an in-memory <code>accessToken</code> plus an <code>HttpOnly</code> <code>refreshToken</code> cookie, and fetches <code>GET /appointments</code>.</li>
  <li>The access token expires and the dashboard fires <strong>three requests in parallel</strong> (<code>/appointments</code>, <code>/doctors</code>, <code>/auth/me</code>). Watch the log: all three get <code>401 TOKEN_EXPIRED</code>, only <strong>one</strong> <code>POST /auth/refresh</code> hits the server (<code>soLanGoiRefreshTrenServer=1</code>), the other two wait on the single-flight Promise, the refresh cookie rotates cleanly without triggering Reuse Detection, and all three retry once and return <code>200</code>.</li>
  <li>The server revokes the session and the dashboard again fires <strong>three parallel requests</strong> with an expired access token: the interceptor attempts refresh <strong>exactly once</strong>, receives <code>401 REFRESH_REVOKED</code>, clears the memory token, fires <code>onUnauthorized</code> <strong>exactly once</strong> (<code>logoutEvents=1</code> instead of 3), and rejects all three requests with zero infinite loops.</li>
</ol>

<pre><code class="language-bash">node chay/wdp301-d4-3-state-goi-api/01-api-client-va-refresh-mot-lan.mjs</code></pre>

<div class="out">=== 1. Dang nhap lay accessToken (RAM) + refreshToken (HttpOnly cookie) ===
login=OK user=Nguyen Van An role=PATIENT hasRefreshCookie=true
GET /appointments (token hop le) -&gt; total=1 firstId=apt-101

=== 2. Access token het han + 3 request song song (single-flight refresh 1 lan) ===
[INTERCEPT_401] GET /appointments -&gt; 401 (TOKEN_EXPIRED)
[REFRESH_START] POST /auth/refresh
[INTERCEPT_401] GET /doctors -&gt; 401 (TOKEN_EXPIRED)
[REFRESH_WAIT] Dang cho phien refresh dang chay (single-flight)
[INTERCEPT_401] GET /auth/me -&gt; 401 (TOKEN_EXPIRED)
[REFRESH_WAIT] Dang cho phien refresh dang chay (single-flight)
[REFRESH_OK] Da cap accessToken moi
[RETRY_ONCE] GET /appointments (lan thu lai duy nhat)
[RETRY_ONCE] GET /doctors (lan thu lai duy nhat)
[RETRY_ONCE] GET /auth/me (lan thu lai duy nhat)
ketQuaSongSong: appointments=1 doctors=2 me=an.nv@example.com
soLanGoiRefreshTrenServer=1 cookieDaXoayVong=true

=== 3. Refresh token bi thu hoi + 3 request song song -&gt; thu refresh 1 lan, force logout DUNG 1 lan ===
[INTERCEPT_401] GET /appointments -&gt; 401 (TOKEN_EXPIRED)
[REFRESH_START] POST /auth/refresh
[INTERCEPT_401] GET /doctors -&gt; 401 (TOKEN_EXPIRED)
[REFRESH_WAIT] Dang cho phien refresh dang chay (single-flight)
[INTERCEPT_401] GET /auth/me -&gt; 401 (TOKEN_EXPIRED)
[REFRESH_WAIT] Dang cho phien refresh dang chay (single-flight)
[FORCE_LOGOUT] Refresh that bai (REFRESH_REVOKED) -&gt; dang xuat
ketQuaThuHoi: rejected=3 status=401 code=REFRESH_REVOKED refreshCalls=1 accessToken=null logoutEvents=1
ALL ASSERTIONS PASSED (3/3 scenarios)</div>

<p><strong>Demo 2 — Client validation, bypassed-client 422 mapping, timezone UTC conversion, 409 conflict &amp; CORS block:</strong> Running <code>node chay/wdp301-d4-3-state-goi-api/02-validate-form-va-loi-tich-hop.mjs</code> verifies four integration contracts end to end:</p>

<pre><code class="language-bash">node chay/wdp301-d4-3-state-goi-api/02-validate-form-va-loi-tich-hop.mjs</code></pre>

<div class="out">=== 1. Validate phia client chan som truoc khi goi mang ===
clientValid=false errorFields=doctorId,slotIso,note

=== 2. Bo qua client (gia lap DevTools/curl) -&gt; Server van chan 422 &amp; FE anh xa len tung o ===
serverStatus=422 code=VALIDATION_ERROR
  fieldError[doctorId]: Bac si khong ton tai hoac thieu ma bac si
  fieldError[slotIso]: Khong the dat lich trong qua khu
  fieldError[note]: Ghi chu trieu chung phai tu 5 den 200 ky tu

=== 3. Chuan hoa mui gio VN (GMT+7) -&gt; UTC ISO -&gt; Dat lich 201 -&gt; Trung gio 409 ===
localInput=2027-03-20 09:30 (VN) -&gt; sendApi=2027-03-20T02:30:00.000Z -&gt; renderUI=09:30 20/03/2027 (GMT+7)
booking1 -&gt; 201 id=apt-102 status=PENDING feeVnd=250000
booking2 (trung gio) -&gt; status=409 code=SLOT_CONFLICT
  uiBanner: Khung gio vua co nguoi dat xong. Vui long chon khung gio khac.

=== 4. Goi API tu origin khac whitelist -&gt; bi CORS chan 403 ===
corsBlocked -&gt; status=403 code=CORS_ORIGIN_DENIED message=Origin http://evil-site.local:3000 khong nam trong whitelist
ALL ASSERTIONS PASSED (4/4 scenarios)</div>

<p><strong>Note on Scenario 4 (CORS):</strong> The <code>cors</code> npm package does not return HTTP <code>403</code> by default — here <code>app.mjs</code> explicitly passes a custom <code>403 CORS_ORIGIN_DENIED</code> error from its <code>origin</code> callback to simulate a server-side origin whitelist check in Node. In real life, <strong>the browser</strong> is the one that enforces CORS (showing a red CORS error in Console and hiding the response body from JavaScript), while non-browser tools like <code>curl</code> or Postman are never blocked by CORS.</p>

<p><strong>Run with real HTTP on your own laptop (Node 22):</strong> Start the Express server on port <code>19963</code> in terminal 1, then call it from terminal 2 or your React app pointing <code>VITE_API_BASE_URL=http://127.0.0.1:19963/api/v1</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: start real Express 5 API on port 19963</span>
node chay/wdp301-d4-3-state-goi-api/server.mjs

<span class="tok-comment"># Terminal 2: test login + cookie jar with curl</span>
curl -i -c cookies.txt -X POST http://127.0.0.1:19963/api/v1/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"an.nv@example.com","password":"AnClinic@2026"}'

<span class="tok-comment"># Rotate refresh token using the saved HttpOnly cookie</span>
curl -i -b cookies.txt -c cookies.txt -X POST http://127.0.0.1:19963/api/v1/auth/refresh</code></pre>

<h3>8. Deliverable artifact: FE–BE Integration Contract &amp; Screen State Matrix</h3>
<p>Copy the ready-made template in <code>chay/wdp301-d4-3-state-goi-api/bang-tich-hop-fe-be-clinicbook-g03.md</code> into your team's OneDrive SDS folder (or GitLab Wiki) and customize it for your project. Below is an excerpt of the filled-in 4-state screen matrix from that template (<code>SCR-04</code> and <code>SCR-05</code>) so you can see the exact format without opening an external file:</p>

<table>
  <thead>
    <tr><th>Screen ID</th><th>Screen</th><th>Primary endpoint</th><th>Loading</th><th>Empty</th><th>Error</th><th>Success</th></tr>
  </thead>
  <tbody>
    <tr><td><code>SCR-04</code></td><td>Book Appointment</td><td><code>POST /api/v1/appointments</code></td><td>Disable Submit (<code>Dang gui...</code>) + small Spinner</td><td>No open slots on chosen date → prompt to pick another day</td><td><code>422</code> mapped to each <code>FormField</code>; <code>409</code> slot-conflict banner</td><td>Success toast + navigate to <code>SCR-05</code></td></tr>
    <tr><td><code>SCR-05</code></td><td>My Appointments</td><td><code>GET /api/v1/appointments</code></td><td>5-row table Skeleton</td><td>"No appointments yet" + <em>Book now</em> CTA</td><td>Error banner + Retry; <code>401</code> silent refresh or <code>/login</code></td><td><code>DataTable</code> with status badges + Cancel (<code>ConfirmModal</code>)</td></tr>
  </tbody>
</table>

<p>Under FLM sylID 12037, On-going Assessments (20% each, 45 minutes per team) grade your submitted SDS, source code, task logs, and screen/feature quality (180 rated LOC per student per iteration; 720 at the Final Presentation — your class lecturer sets the specific grading rubric). Use this self-check table before every iteration review:</p>

<table>
  <thead>
    <tr><th>Review area</th><th>What you should verify before the 45-minute demo</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Central API client (CQ6.1)</strong></td><td>Zero hardcoded <code>http://localhost:5000</code> strings in feature pages; <code>VITE_API_BASE_URL</code> documented in <code>client/.env.example</code>; single-flight 401 refresh works without infinite loops.</td></tr>
    <tr><td><strong>Four UI states (CQ6.1)</strong></td><td>Tested with DevTools Slow 3G (Loading), empty test user (Empty with CTA), and backend stopped (Error with working Retry button).</td></tr>
    <tr><td><strong>Two-layer form validation</strong></td><td>Client blocks obvious typos fast; submit button locks while sending; direct API test still returns <code>422</code>; <code>409</code> renders a helpful banner.</td></tr>
    <tr><td><strong>State separation</strong></td><td>Auth in Context, filters/page in URL, server data in TanStack Query (or clean shared hook/RTK Query) — no giant re-rendering <code>AppContext</code>.</td></tr>
    <tr><td><strong>Integration hygiene (CQ7.3)</strong></td><td>Clean Console with zero CORS errors, consistent camelCase field names, and Vietnam timezone displayed identically across teammates' laptops.</td></tr>
  </tbody>
</table>

<h3>🎯 What the lecturer asks</h3>
<p>In your 45-minute On-going Assessment review or Final Presentation, lecturers routinely test CQ6.1 and CQ7.3 with direct code questions:</p>

<ol>
  <li><strong>Question 1 (CQ6.1): "What happens in your app when the access token expires while a page loads three APIs at the same time?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "All three requests pass through our single <code>apiClient</code> response interceptor. When the first 401 arrives, it starts one <code>POST /api/v1/auth/refresh</code> request and stores its Promise in <code>inflightRefresh</code>. The other two 401s await that same Promise instead of calling refresh again — avoiding refresh-token reuse detection — then each retries once with the new token and <code>_retry = true</code>. If refresh itself fails, we clear the memory token and redirect to <code>/login?next=...</code>."</li>
      <li><strong>Weak answer:</strong> "Each component catches 401 and calls refresh, or logs the user out right away."</li>
      <li><strong>Why it matters:</strong> Calling refresh concurrently breaks rotating refresh tokens (Lesson 3.2), and logging out every 15 minutes ruins usability.</li>
    </ul>
  </li>
  <li><strong>Question 2 (CQ6.1): "You already validated the booking form in React. Why did you write validation again in Express?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "Client validation is strictly for fast user experience so patients get instant feedback without waiting for the network. Because anyone can bypass React using DevTools or <code>curl</code>, Express must re-validate every field and enforce business rules like non-past dates and slot uniqueness, returning <code>422</code> or <code>409</code> that React maps back to the form."</li>
      <li><strong>Weak answer:</strong> "Because the template had both, or to make the app double secure."</li>
      <li><strong>Why it matters:</strong> Knowing the trust boundary between browser and server is fundamental to CLO3 web security.</li>
    </ul>
  </li>
  <li><strong>Question 3 (CQ6.1): "Why did you choose Context + URL state + TanStack Query instead of putting everything into Redux or one Context?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "We separated state by responsibility: auth session changes rarely so <code>AuthContext</code> fits cleanly; search and pagination belong in the URL so F5 and Back work; doctors and appointments are server state owned by MongoDB, so TanStack Query handles caching, deduplication, loading/error flags, and cache invalidation after mutations without manual <code>useEffect</code> boilerplate."</li>
      <li><strong>Weak answer:</strong> "Because Redux is old and Context is simpler."</li>
      <li><strong>Why it matters:</strong> Senior-minded trade-off reasoning beats memorizing tool buzzwords.</li>
    </ul>
  </li>
  <li><strong>Question 4 (CQ7.3): "Give two real FE–BE integration bugs your team hit and how you debugged them."</strong>
    <ul>
      <li><strong>Strong answer:</strong> "First, our <code>POST /auth/refresh</code> failed with 401 locally because Axios missed <code>withCredentials: true</code> and Express needed <code>credentials: true</code> with the exact <code>http://localhost:5173</code> origin — we spotted the missing <code>Cookie</code> header in DevTools Network. Second, a <code>09:30</code> slot shifted to <code>02:30</code> when sent without timezone offset; we fixed it by sending UTC ISO 8601 (<code>...Z</code>) and formatting via <code>Intl.DateTimeFormat</code> with <code>Asia/Ho_Chi_Minh</code>."</li>
      <li><strong>Weak answer:</strong> "We had some CORS errors so we set <code>origin: '*'</code> and pasted code from Stack Overflow until it ran."</li>
      <li><strong>Why it matters:</strong> Specific root cause + DevTools evidence proves you genuinely integrated the project yourself.</li>
    </ul>
  </li>
</ol>

<p><strong>Quick scenario self-check (2 questions):</strong></p>
<ul>
  <li><strong>Scenario A:</strong> A teammate edits <code>client/.env</code> to add <code>API_BASE_URL=http://localhost:5000/api/v1</code> (without <code>VITE_</code>). When calling <code>apiClient.get('/doctors')</code> (Axios), React crashes with <code>TypeError: Cannot read properties of undefined</code> (or <code>doctors.map is not a function</code> / blank page) — whereas calling <code>fetch('/doctors').then((r) =&gt; r.json())</code> throws <code>SyntaxError: Unexpected token '&lt;'</code>. What happened? <strong>Answer:</strong> Vite ignores variables without the <code>VITE_</code> prefix, so <code>import.meta.env.API_BASE_URL</code> is <code>undefined</code>; the request went to the Vite dev server itself and returned <code>index.html</code> with status <code>200</code> instead of JSON. Axios silently returns that HTML string (so <code>res.data</code> becomes <code>undefined</code>), while <code>fetch().json()</code> fails immediately when trying to parse <code>&lt;!doctype html&gt;</code> as JSON.</li>
  <li><strong>Scenario B:</strong> A user searches for "Khoa", then 100ms later edits the search box to "Ha". The first request takes 1.2s and returns after the second request (0.2s), leaving "Khoa" doctors displayed under the search term "Ha". Which browser API fixes this inside a custom <code>useEffect</code> fetch? <strong>Answer:</strong> <code>AbortController</code> — call <code>controller.abort()</code> inside the <code>useEffect</code> cleanup function (or adopt TanStack Query, which handles stale responses automatically).</li>
</ul>

<h3>How teams do this at work</h3>
<ul>
  <li><strong>OpenAPI-generated clients &amp; types:</strong> In many production teams, backend engineers publish an OpenAPI spec and frontend engineers generate TypeScript types and request functions automatically — eliminating field-name and type mismatch bugs at compile time.</li>
  <li><strong>Dedicated server-state cache + thin transport:</strong> Most modern React teams pair a thin Axios/fetch wrapper (handling auth headers, refresh lock, and <code>X-Request-Id</code> tracing) with TanStack Query or RTK Query for caching, retries, and optimistic updates.</li>
  <li><strong>Mock Service Worker (MSW) for parallel dev:</strong> Frontend engineers intercept real network calls at the Service Worker level so they can test Loading, Empty, 401 refresh, 422, and 500 states even while the backend endpoint is still in progress.</li>
</ul>

<div class="note-ct"><strong>Real-world note — <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> pairs a Next.js (React) front end with a Node.js + Express + TypeScript backend, and tracks development work on <strong>CT Work</strong> (a Jira-style project management tool on the site with boards, sprints, issues, and reviews). Your WDP301 team can apply the same discipline on GitLab Issues (or a similar issue tracker like CT Work): whenever a FE–BE contract mismatch pops up, open a dedicated issue with the failing Network Payload and Response attached so both sides fix it quickly instead of guessing.</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Walk me through how you handled expired JWT tokens on the front end without forcing the user to log in again."</strong><br>
  <em>STAR tip:</em> <strong>Situation:</strong> 15-minute access tokens on ClinicBook expired mid-session when dashboards fired parallel requests. <strong>Task:</strong> Refresh silently without triggering refresh-token reuse detection. <strong>Action:</strong> Built a centralized API client interceptor with an <code>inflightRefresh</code> single-flight Promise lock and <code>_retry</code> flag. <strong>Result:</strong> Concurrent 401s triggered exactly one <code>/auth/refresh</code> call and retried cleanly; revoked sessions logged out once without looping.</li>
  <li><strong>"How do you decide whether a piece of state belongs in <code>useState</code>, URL params, Context, or TanStack Query/Redux?"</strong><br>
  <em>Tip:</em> Answer with the 4-layer model from Section 5 (local UI → URL → low-frequency client state → server cache) and give a concrete example from your project for each layer.</li>
  <li><strong>"Tell me about a tricky FE–BE integration bug you solved in your group project."</strong><br>
  <em>Tip:</em> Pick one specific bug (e.g., CORS + <code>withCredentials</code> or Vietnam GMT+7 timezone shift), explain how you isolated it in Chrome DevTools Network tab, and state the team rule you added to prevent it from recurring.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run both real demos on your machine:</strong> Execute <code>node chay/wdp301-d4-3-state-goi-api/01-api-client-va-refresh-mot-lan.mjs</code> and <code>02-validate-form-va-loi-tich-hop.mjs</code> and verify every assertion prints <code>ALL ASSERTIONS PASSED</code>.</li>
    <li><strong>Start the real HTTP server:</strong> Run <code>node chay/wdp301-d4-3-state-goi-api/server.mjs</code> (port <code>19963</code>) and test <code>/auth/login</code> + <code>/auth/refresh</code> with <code>curl -c/-b cookies.txt</code>.</li>
    <li><strong>Break and fix the single-flight lock:</strong> In a copy of <code>api-client.mjs</code>, temporarily comment out the entire <code>if (inflightRefresh) { onLog(...); return inflightRefresh; }</code> block and re-run Demo 1. Expect the script to fail before printing the full summary (either aborting right at <code>Promise.all</code> with an uncaught <code>ApiError</code> carrying code <code>REFRESH_REUSE_DETECTED</code>, or failing the <code>assert.equal(refreshDelta, 1, ...)</code> check). Look for <code>REFRESH_REUSE_DETECTED</code> in the output — and if you log immediately inside <code>onLog</code> or wrap <code>Promise.all</code> with <code>Promise.allSettled</code>, you will see all 3 concurrent refresh calls (<code>refreshCalls=3</code>) collide and revoke the session! Restore the guard afterward.</li>
    <li><strong>Audit your own project screens:</strong> Copy <code>bang-tich-hop-fe-be-clinicbook-g03.md</code> into your repo and fill in the 4-state matrix (Loading, Empty, Error, Success) for at least three Iteration 1–2 screens.</li>
    <li><strong>Team vs Solo mode:</strong> In a <strong>4–6 person team</strong>, pair one FE dev and one BE dev for a 15-minute "Network tab audit" on every PR touching an endpoint. If <strong>studying solo</strong>, play both roles: write the Express validation test first, then run your React form against it with Chrome DevTools throttled to Slow 3G.</li>
  </ol>
  <p><strong>Done when:</strong> Both Node demos pass cleanly, your <code>apiClient</code> refreshes a 401 exactly once across parallel requests, and your team's FE–BE integration matrix covers every screen planned for your next On-going Assessment.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">API client</span><span class="v">A single centralized module (Axios or fetch wrapper) that owns baseURL, headers, auth tokens, and error normalization for the whole front end.</span></div>
  <div class="kv"><span class="k">Interceptor</span><span class="v">A hook that automatically runs before every outgoing HTTP request or after every incoming response/error.</span></div>
  <div class="kv"><span class="k">Single-flight refresh</span><span class="v">Sharing one in-flight <code>/auth/refresh</code> Promise across concurrent 401 requests so the server only rotates the refresh token once.</span></div>
  <div class="kv"><span class="k">AbortController</span><span class="v">A standard Web API used to cancel stale in-flight HTTP requests when a component unmounts or search filters change.</span></div>
  <div class="kv"><span class="k">Server state</span><span class="v">Asynchronous remote data owned by the backend database that must be fetched, cached, and revalidated rather than duplicated in client Context.</span></div>
  <div class="kv"><span class="k">URL state</span><span class="v">Filter, search, sort, and pagination parameters stored in the browser query string so reloads and shared links preserve view state.</span></div>
  <div class="kv"><span class="k">CORS (Cross-Origin Resource Sharing)</span><span class="v">Browser security policy requiring the backend to explicitly allow the front end's origin (and credentials) via response headers.</span></div>
  <div class="kv"><span class="k">ISO 8601 UTC</span><span class="v">Standard unambiguous timestamp string ending in <code>Z</code> or an explicit offset (e.g. <code>+07:00</code>) that prevents cross-timezone date bugs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Route every front-end HTTP call through <strong>one shared API client</strong> configured via <code>VITE_API_BASE_URL</code>, with request auth injection and normalized <code>ApiError</code> responses.</li>
  <li>Handle <code>401</code> responses using a <strong>single-flight refresh lock</strong> plus a <code>_retry</code> flag so concurrent requests call <code>/auth/refresh</code> once and never enter an infinite loop.</li>
  <li>Every screen must intentionally render all <strong>four states</strong> — Loading, Error (with Retry), Empty (with CTA), and Success — and cancel stale fetches with <code>AbortController</code>.</li>
  <li>Use <strong>client-side form validation</strong> for instant UX and double-submit locking, while relying strictly on <strong>server-side validation</strong> for security and mapping <code>422</code>/<code>409</code> responses back onto form fields.</li>
  <li>Split front-end state into four layers: <code>useState</code> for local UI, URL for filters/pagination, Context for low-frequency auth/theme, and TanStack Query (or RTK Query) for server data.</li>
  <li>Prevent the classic WDP301 integration meltdown by enforcing one camelCase JSON contract, proper CORS + <code>withCredentials</code>, UTC ISO timestamps, and a 5-minute Chrome DevTools Network triage workflow.</li>
</ul>

<a class="link-card" href="https://react.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">React Official Documentation</span><span class="lc-sub">Managing state, Context trade-offs, Effects cleanup with AbortController, and synchronizing with external systems.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — HTTP Response Status Codes</span><span class="lc-sub">Reference for 401 Unauthorized, 403 Forbidden, 409 Conflict, and 422 Unprocessable Content used in FE–BE error handling.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Why input validation must always run server-side, safe CORS rules, and secure token handling.</span></span>
</a>
<a class="link-card" href="https://jwt.io/introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">JWT.io — Introduction to JSON Web Tokens</span><span class="lc-sub">How Bearer access tokens work in the Authorization header and why short lifetimes pair with refresh flows.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — III. Config</span><span class="lc-sub">Why environment-specific API URLs belong in environment variables instead of hardcoded source files.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 4 · Bài 4.3 · Iteration 1–2 (Buổi FLM 11–30 · CLO2, CLO3, CLO4)</span>
<h2>Dữ liệu ở front end: API client có interceptor, trạng thái tải/lỗi, form và state dùng chung</h2>
<p class="lead">Một cây component sạch đẹp từ Bài 4.2 vẫn chỉ là cái vỏ rỗng cho đến khi dữ liệu thật chảy trơn tru và an toàn giữa React và Express. Trong bài này bạn sẽ dựng một lớp API client tập trung có cơ chế tự động làm mới token khi gặp 401 đúng 1 lần (single-flight), bảo đảm đủ 4 trạng thái giao diện trên mọi màn hình, kết hợp validate form phía client với ánh xạ lỗi từ server, chọn đúng công cụ quản lý state dùng chung và xử lý 8 lỗi tích hợp FE–BE hay làm hỏng buổi demo nhất.</p>

<div class="callout ok"><strong>Vị trí trong giáo trình WDP301 (FLM sylID 12037):</strong> Bài này ứng với <strong>Buổi 11–30</strong> (pha Construction — <strong>Iteration 1–2</strong>: xây dựng luồng dữ liệu front end, biểu mẫu và tích hợp FE–BE). Trọng tâm là <strong>CLO3</strong> (lập trình giao diện React kết nối Express/MongoDB theo chuẩn đi làm), bổ trợ bởi <strong>CLO2</strong> (tách lớp module sạch) và <strong>CLO4</strong> (phối hợp nhóm theo hợp đồng chung). Bài trả lời trực tiếp câu hỏi kiến tạo <strong>CQ6.1</strong> (dữ liệu, component và sự kiện trên từng màn hình) và <strong>CQ7.3</strong> (tích hợp giữa các màn với backend và lỗi tích hợp hay gặp). Phần React nền bạn đã học ở <a href="/academy/courses/front-end-web-development-with-react">FER202</a>, Express API ở <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a>, và một đoạn axios khởi đầu ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Bài 4.1</a>; ở đây ta nâng cấp lên kiến trúc dùng cho cả nhóm trên đề tài mẫu <strong>ClinicBook (Nhóm G03)</strong>. Bạn sẽ thực hành trọn bộ ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Bài 4.4 (Lab 4)</a>, viết test tích hợp ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a> và tái dùng đúng hợp đồng API client này cho app di động ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a>.</div>

<h3>1. Vì sao rải fetch() trần khắp 11 màn hình sẽ phá hỏng đồ án nhóm 5 người</h3>
<p>Ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Bài 4.1</a>, bạn đã xem đoạn mã khởi đầu rất gọn: một instance axios đọc <code>localStorage.getItem('token')</code> và một <code>useEffect</code> gọi <code>api.get('/appointments')</code> mà chưa có trạng thái tải, rỗng hay xử lý lỗi. Kiểu viết đó chạy tạm được trong bài lab cá nhân 10 phút. Giờ hãy tưởng tượng nhóm 5 sinh viên WDP301 chia nhau code 11 màn hình của <strong>ClinicBook (Nhóm G03)</strong> từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Bài 4.2</a> mà không có lớp dữ liệu dùng chung:</p>
<ul>
  <li>Thành viên A ghi cứng (hardcode) <code>http://localhost:5000/api/v1/doctors</code> ở 3 trang; tới Chương 7 triển khai lên server thật thì cả 3 màn hình chết sạch.</li>
  <li>Thành viên B gặp lỗi <code>401</code> liền gọi <code>window.location.href = '/login'</code> trong từng component, đá người dùng ra ngoài mỗi 15 phút dù backend đã hỗ trợ refresh token ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>.</li>
  <li>Thành viên C viết thẳng <code>items.map(...)</code> khi dữ liệu đang tải; lúc API trả về object lỗi thay vì mảng, cả trang React trắng xoá ngay giữa buổi review On-going Assessment 45 phút.</li>
  <li>Thành viên D nhét danh sách bác sĩ vào một Context toàn cục nhưng quên tải lại sau khi đặt lịch mới, làm giảng viên phải bấm F5 mới thấy dòng vừa tạo.</li>
</ul>
<p>Hãy liên tưởng lớp <strong>API client</strong> (bộ khách gọi API tập trung) như <strong>phòng văn thư trung tâm</strong> của một công ty. Thay vì mỗi nhân viên tự chạy xe máy ra bưu điện, tự viết địa chỉ người gửi rồi tự cãi nhau với bảo vệ cổng khi thẻ hết hạn, mọi thư từ đều đi qua một phòng văn thư duy nhất: tự đóng dấu thẻ nhân viên, kiểm tra quy chuẩn phong bì, xử lý đổi thẻ hết hạn đúng một lần và trả lại biên nhận gọn gàng. Các trang React của bạn không cần biết chi tiết header HTTP hay cookie làm mới — trang chỉ gọi <code>appointmentApi.create(payload)</code> rồi vẽ giao diện.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d4-3-state-goi-api-a1.webp" alt="Minh hoạ lớp API client tập trung ở front end xử lý ba yêu cầu chạy song song khi khoá truy cập hết hạn bằng cách xếp hàng chờ một lượt làm mới duy nhất rồi thử lại, đi kèm bốn thẻ trạng thái giao diện: đang tải, rỗng, lỗi có nút thử lại và thành công có dữ liệu"></p>

<h3>2. Một lớp API client cho cả nhóm: axios instance, baseURL từ biến môi trường và interceptor 401 refresh đúng 1 lần (CQ6.1)</h3>
<p>Mọi yêu cầu mạng từ front end React phải đi qua <strong>duy nhất một</strong> module dùng chung, thường đặt ở <code>client/src/lib/apiClient.js</code>. Năm quy tắc thiết kế dưới đây giúp cả nhóm 5 người không ai viết lệch chuẩn:</p>
<ol>
  <li><strong>Lấy <code>baseURL</code> (địa chỉ gốc API) từ biến môi trường:</strong> Theo nguyên tắc cấu hình Twelve-Factor, tuyệt đối không ghi cứng <code>localhost:5000</code> trong mã nguồn. Với Vite, mọi biến môi trường muốn đọc ở trình duyệt <strong>bắt buộc</strong> bắt đầu bằng tiền tố <code>VITE_</code> (ví dụ <code>VITE_API_BASE_URL=http://localhost:5000/api/v1</code> khai báo mẫu trong <code>client/.env.example</code>).</li>
  <li><strong>Đặt <code>timeout</code> (giới hạn thời gian chờ) và <code>withCredentials: true</code> (gửi kèm cookie):</strong> Có timeout để màn hình không xoay tròn mãi khi Wi-Fi trường chập chờn; bật <code>withCredentials: true</code> để trình duyệt gửi và nhận cookie <code>HttpOnly</code> chứa refresh token bạn đã dựng ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>.</li>
  <li><strong>Request interceptor (bộ chặn yêu cầu đi ra) tự gắn Access Token:</strong> Đọc <code>accessToken</code> ngắn hạn từ bộ nhớ (auth store — thay vì gọi <code>localStorage</code> rải rác khắp nơi) rồi tự động gắn header <code>Authorization: Bearer &lt;token&gt;</code>.</li>
  <li><strong>Response interceptor (bộ chặn phản hồi đi về) chuẩn hoá mọi lỗi về một kiểu:</strong> Đổi mọi lỗi mạng hoặc lỗi HTTP thành một đối tượng <code>ApiError</code> thống nhất (<code>{ status, code, message, details }</code>) khớp 100% hợp đồng lỗi backend ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>.</li>
  <li><strong>Gặp <code>401</code> thì refresh đúng 1 lần theo cơ chế single-flight (dùng chung một lượt gọi đang bay) rồi thử lại:</strong> Giả sử bệnh nhân rời máy 20 phút rồi mở lại bảng điều khiển. React lập tức bắn song song 3 yêu cầu cùng một mili-giây: <code>GET /appointments</code>, <code>GET /doctors</code> và <code>GET /auth/me</code>. Cả ba cùng nhận <code>401 TOKEN_EXPIRED</code>. Hãy tưởng tượng 3 đồng nghiệp cùng tới cổng toà nhà và phát hiện thẻ tạm đều hết hạn: <strong>chỉ MỘT người ra quầy lễ tân đổi thẻ mới</strong>, hai người kia đứng chờ rồi dùng chung thẻ mới để đi qua. Nếu cả 3 cùng gọi <code>POST /api/v1/auth/refresh</code> một lúc, lượt 1 xoay vòng mất token cũ, lượt 2 gửi lại đúng token cũ đó — làm backend tưởng có kẻ trộm thẻ (cơ chế <strong>Reuse Detection</strong> — phát hiện tái sử dụng ở Bài 3.2) và tự tay đá người dùng thật ra ngoài!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Request rời React</span><span class="lz-d">Request interceptor tự gắn <code>Authorization: Bearer &lt;accessToken&gt;</code> từ RAM và gửi cookie nhờ <code>withCredentials: true</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Server trả 401</span><span class="lz-d">Response interceptor kiểm tra: đây KHÔNG phải <code>/auth/login</code>, KHÔNG phải <code>/auth/refresh</code>, và chưa từng thử lại (<code>!config._retry</code>)?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khoá single-flight</span><span class="lz-d">Nếu <code>inflightRefresh</code> đang rỗng, mở DUY NHẤT 1 lệnh <code>POST /auth/refresh</code>. Mọi yêu cầu 401 chạy song song khác chờ chung Promise này.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đổi token &amp; thử lại 1 lần</span><span class="lz-d">Refresh thành công → lưu <code>accessToken</code> mới, bật cờ <code>config._retry = true</code> và gửi lại từng yêu cầu đang chờ đúng 1 lần.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Refresh lỗi → Đăng xuất 1 lần</span><span class="lz-d">Nếu <code>/auth/refresh</code> cũng trả 401 (hết hạn hoặc bị thu hồi), xoá token trong RAM và gọi <code>onUnauthorized()</code> đúng 1 lần ngay trong Promise refresh dùng chung rồi đẩy về <code>/login?next=...</code>.</span></div>
</div>

<p>Dưới đây là bản Axios chuẩn cho dự án Vite React của nhóm (mã minh hoạ React/Axios; ở Mục 7 ta sẽ chạy thật đúng thuật toán refresh 1 lần này bằng Node.js trên <code>fetch</code> gọi Express 5 thật):</p>

<pre><code class="language-javascript"><span class="tok-comment">// client/src/lib/apiClient.js — một Axios client dùng chung cho cả nhóm WDP301</span>
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

<span class="tok-comment">// Cầu nối token trong RAM do AuthProvider gắn vào (tránh vòng phụ thuộc giữa Axios và AuthContext)</span>
let tokenBridge = {
  getAccessToken: () =&gt; null,
  setAccessToken: () =&gt; {},
  onUnauthorized: () =&gt; {}
};

export function configureApiAuth(bridge) {
  tokenBridge = { ...tokenBridge, ...bridge };
}

export class ApiError extends Error {
  constructor({ status, code, message, details = [] }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: { Accept: 'application/json' }
});

<span class="tok-comment">// 1. Request interceptor: tự gắn access token ngắn hạn</span>
apiClient.interceptors.request.use((config) =&gt; {
  const token = tokenBridge.getAccessToken();
  if (token &amp;&amp; !config.skipAuth) {
    config.headers.Authorization = &#96;Bearer &#36;{token}&#96;;
  }
  return config;
});

let inflightRefresh = null;

function normalizeAxiosError(err) {
  if (err instanceof ApiError) return err;
  if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
    return new ApiError({ status: 0, code: 'ERR_CANCELED', message: 'Yeu cau da bi huy.' });
  }
  if (!err?.response) {
    return new ApiError({
      status: 0,
      code: err?.code === 'ECONNABORTED' ? 'REQUEST_TIMEOUT' : 'NETWORK_ERROR',
      message: 'Khong the ket noi may chu. Kiem tra mang roi thu lai.'
    });
  }
  const { status, data } = err.response;
  const e = data?.error || {};
  return new ApiError({
    status,
    code: e.code || &#96;HTTP_&#36;{status}&#96;,
    message: e.message || 'Yeu cau that bai, vui long thu lai.',
    details: Array.isArray(e.details) ? e.details : []
  });
}

<span class="tok-comment">// 2. Response interceptor: single-flight 401 refresh + thử lại đúng 1 lần</span>
apiClient.interceptors.response.use(
  (response) =&gt; response.data,
  async (err) =&gt; {
    const original = err.config;
    const status = err.response?.status;
    const url = original?.url || '';
    const isAuthCall = url.includes('/auth/login') || url.includes('/auth/refresh');

    if (status === 401 &amp;&amp; original &amp;&amp; !original._retry &amp;&amp; !original.skipAuth &amp;&amp; !isAuthCall) {
      original._retry = true;
      try {
        if (!inflightRefresh) {
          inflightRefresh = apiClient
            .post('/auth/refresh', null, { skipAuth: true })
            .then((res) =&gt; {
              const nextToken = res?.data?.accessToken;
              if (!nextToken) {
                throw new ApiError({ status: 401, code: 'REFRESH_INVALID', message: 'Phien dang nhap da het han.' });
              }
              tokenBridge.setAccessToken(nextToken);
              return nextToken;
            })
            .catch((refreshErr) =&gt; {
              <span class="tok-comment">// Chỉ chạy đúng 1 lần cho mỗi lượt refresh lỗi kể cả khi 3 request 401 cùng chờ</span>
              tokenBridge.setAccessToken(null);
              tokenBridge.onUnauthorized('SESSION_EXPIRED');
              throw refreshErr;
            })
            .finally(() =&gt; {
              inflightRefresh = null;
            });
        }
        const freshToken = await inflightRefresh;
        original.headers.Authorization = &#96;Bearer &#36;{freshToken}&#96;;
        return apiClient(original);
      } catch (refreshErr) {
        return Promise.reject(normalizeAxiosError(refreshErr));
      }
    }

    return Promise.reject(normalizeAxiosError(err));
  }
);</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Interceptor 401 viết sơ sài sẽ gây vòng lặp vô hạn hoặc tự đăng xuất oan khi gọi song song.</strong> Hai lỗi kinh điển đồ án sinh viên hay dính: (1) quên loại trừ chính endpoint <code>/auth/refresh</code> và quên cờ <code>_retry</code> — khi cookie refresh hết hạn, chính lệnh <code>/auth/refresh</code> trả <code>401</code>, kích hoạt lại interceptor 401 lặp mãi tới khi treo tab trình duyệt; (2) bỏ qua khoá single-flight <code>inflightRefresh</code> — khi màn hình bắn 3 API một lúc (hoặc <code>React.StrictMode</code> chạy effect 2 lần lúc dev), hai lệnh <code>/auth/refresh</code> đua nhau, lệnh sau dùng lại token đã xoay vòng nên bị server thu hồi sạch phiên. Muốn học thật sâu về xác thực phía client và cuộc đua refresh, xem thêm <a href="/courses/react/learn?lessonSlug=rx-14-1-xac-thuc">Khoá React Bài 14.1</a> và <a href="/courses/authentication/learn?lessonSlug=auth-5-5-cuoc-dua-refresh">Khoá Authentication Bài 5.5</a>.</p></div>

<h3>3. Bốn trạng thái bắt buộc cho MỌI màn hình: Loading, Error, Empty và Success (CQ6.1)</h3>
<p>Hãy hình dung bảng điện tử gọi số ở sảnh phòng khám. Tại mọi thời điểm, bảng chỉ hiển thị một trong 4 trạng thái rõ ràng: <em>"Đang tải lịch khám hôm nay…"</em> (<strong>Loading — đang tải</strong>), <em>"Mất kết nối tới quầy lễ tân — bấm Thử lại"</em> (<strong>Error — lỗi</strong>), <em>"Hôm nay chưa có lịch nào — đặt lịch ngay"</em> (<strong>Empty — rỗng</strong>), hoặc danh sách bệnh nhân đầy đủ (<strong>Success — thành công</strong>). Nếu màn hình chỉ code mỗi nhánh Success, thì chỉ cần mạng chậm, tài khoản mới chưa có dữ liệu, hay backend tắt đột ngột, người dùng sẽ thấy trang trắng trơn hoặc ứng dụng sập ngay trước mặt giảng viên.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Loading (tải lần đầu vs tải lại nền)</div><div class="lz-nsub">Lần đầu vào màn hình hiện Skeleton (khung xương mờ) hoặc Spinner. Khi đổi trang/bộ lọc lúc đã có dữ liệu, giữ nguyên bảng cũ và làm mờ nhẹ để giao diện không giật cục.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Error (rõ nghĩa, có lối thoát)</div><div class="lz-nsub">Dịch <code>ApiError</code> thành câu tiếng Việt thân thiện kèm nút <strong>Thử lại</strong> cho lỗi mạng/5xx. Tuyệt đối không in nguyên dòng <code>AxiosError: Request failed with status code 500</code> cho bệnh nhân đọc.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Empty (chưa từng có dữ liệu vs không khớp bộ lọc)</div><div class="lz-nsub">Phân biệt rõ "Bạn chưa có lịch khám nào" (kèm nút CTA <em>Đặt lịch ngay</em>) với "Không có bác sĩ nào khớp từ khoá" (kèm nút <em>Xoá bộ lọc</em>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Success (dữ liệu chuẩn + phân trang)</div><div class="lz-nsub">Đổ dữ liệu sạch vào <code>DataTable</code> và <code>PaginationBar</code> dùng chung của Bài 4.2 theo đúng khung <code>res.data</code> và <code>res.meta</code> từ Bài 3.3.</div></div></div>
</div>

<p>Để cả 5 thành viên không ai quên một trạng thái nào, hãy viết một component bọc nhỏ <code>AsyncStateView</code> đặt trong <code>client/src/components/common/</code>, đồng thời dùng <code>AbortController</code> (bộ huỷ yêu cầu mạng chuẩn trình duyệt) trong <code>useEffect</code> để tránh tình huống người dùng gõ tìm "Khoa" rồi đổi ngay sang "Ha" nhưng yêu cầu cũ trả về sau lại ghi đè lên kết quả mới:</p>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/components/common/AsyncStateView.jsx</span>
import { Alert, Button, Spinner } from 'react-bootstrap';

export function AsyncStateView({
  status,          <span class="tok-comment">// 'loading' | 'error' | 'empty' | 'success'</span>
  errorMessage,
  onRetry,
  emptyTitle = 'Chua co du lieu',
  emptyAction = null,
  children
}) {
  if (status === 'loading') {
    return (
      &lt;div className="py-5 text-center text-muted" role="status"&gt;
        &lt;Spinner animation="border" size="sm" className="me-2" /&gt;
        Dang tai du lieu...
      &lt;/div&gt;
    );
  }
  if (status === 'error') {
    return (
      &lt;Alert variant="danger" className="d-flex justify-content-between align-items-center"&gt;
        &lt;span&gt;{errorMessage || 'Khong tai duoc du lieu.'}&lt;/span&gt;
        {onRetry &amp;&amp; (
          &lt;Button variant="outline-danger" size="sm" onClick={onRetry}&gt;
            Thu lai
          &lt;/Button&gt;
        )}
      &lt;/Alert&gt;
    );
  }
  if (status === 'empty') {
    return (
      &lt;div className="py-5 text-center border rounded bg-light"&gt;
        &lt;p className="mb-3 text-muted"&gt;{emptyTitle}&lt;/p&gt;
        {emptyAction}
      &lt;/div&gt;
    );
  }
  return children;
}

<span class="tok-comment">// Trong AppointmentsPage.jsx — huỷ request cũ bằng AbortController</span>
<span class="tok-comment">// useEffect(() =&gt; {</span>
<span class="tok-comment">//   const controller = new AbortController();</span>
<span class="tok-comment">//   setState({ status: 'loading', items: [], error: null });</span>
<span class="tok-comment">//   apiClient.get('/appointments', { params: { status: filter }, signal: controller.signal })</span>
<span class="tok-comment">//     .then((res) =&gt; setState({</span>
<span class="tok-comment">//       status: res.data.length === 0 ? 'empty' : 'success',</span>
<span class="tok-comment">//       items: res.data, error: null</span>
<span class="tok-comment">//     }))</span>
<span class="tok-comment">//     .catch((err) =&gt; {</span>
<span class="tok-comment">//       if (err.code === 'ERR_CANCELED') return;</span>
<span class="tok-comment">//       setState({ status: 'error', items: [], error: err.message });</span>
<span class="tok-comment">//     });</span>
<span class="tok-comment">//   return () =&gt; controller.abort();</span>
<span class="tok-comment">// }, [filter, reloadTick]);</span></code></pre>

<p>Muốn luyện kỹ hơn về cuộc đua (race condition) khi fetch trong effect, skeleton và Error Boundary (ranh giới lỗi), xem <a href="/courses/react/learn?lessonSlug=rx-6-1-fetch">Khoá React Bài 6.1</a> và <a href="/courses/react/learn?lessonSlug=rx-6-4-loi-api">Khoá React Bài 6.4</a>.</p>

<h3>4. Form và Validate phía Client: làm mượt trải nghiệm, KHÔNG BAO GIỜ thay validate server (CQ6.1)</h3>
<p>Hãy liên tưởng quầy tiếp đón ở bệnh viện. Trước khi bạn xếp hàng 20 phút vào quầy làm thủ tục, nhân viên hướng dẫn ngoài cửa liếc nhanh tờ phiếu: <em>"Bạn quên ghi số điện thoại và chọn nhầm ngày hôm qua kìa."</em> Kiểm tra nhanh đó giúp bạn đỡ mất công chờ — đó là <strong>client-side validation</strong> (kiểm tra đầu vào phía trình duyệt). Nhưng khi vào tới máy tính quầy giao dịch, nhân viên bên trong VẪN phải đối chiếu hồ sơ gốc, kiểm tra bác sĩ có còn trống lịch thật không và từ chối mọi phiếu giả mạo — đó là <strong>server-side validation</strong> (kiểm tra phía máy chủ) bạn đã xây ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>.</p>
<p>Một form chuẩn chỉnh trên ClinicBook (<code>SCR-04</code> Đặt lịch khám) đi qua đúng 5 bước khi người dùng bấm gửi:</p>
<ol>
  <li><strong>Chạy validate phía client trước:</strong> Bắt ngay lỗi chưa chọn bác sĩ, chưa chọn giờ hoặc mô tả triệu chứng dưới 5 ký tự mà không tốn lượt gọi mạng.</li>
  <li><strong>Khoá nút gửi ngay lập tức (<code>isSubmitting = true</code>):</strong> Đổi chữ nút sang <em>"Đang đặt lịch…"</em> và vô hiệu hoá nút để người dùng sốt ruột trên Wi-Fi chậm không thể bấm đúp gửi hai đơn trùng nhau.</li>
  <li><strong>Đổi ngày + giờ Việt Nam sang chuẩn ISO 8601 UTC:</strong> Không gửi chuỗi lửng lơ kiểu <code>"2027-03-20 09:30"</code> thiếu múi giờ (xem kỹ ở Mục 6).</li>
  <li><strong>Ánh xạ lỗi <code>422</code> từ server về đúng từng <code>FormField</code>:</strong> Đọc mảng <code>err.details</code> (<code>[{ field, reason }]</code>) để hiện chữ đỏ ngay dưới đúng ô sai, còn lỗi nghiệp vụ <code>409 SLOT_CONFLICT</code> (khung giờ vừa bị người khác đặt mất) hiện thành hộp cảnh báo mời chọn giờ khác.</li>
  <li><strong>Mở khoá nút trong khối <code>finally</code></strong> và điều hướng về <code>/appointments</code> kèm thông báo thành công khi nhận <code>201 Created</code>.</li>
</ol>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/features/appointments/BookingForm.jsx (tái dùng FormField từ Bài 4.2)</span>
import { useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { apiClient } from '../../lib/apiClient';
import {
  validateBookingForm,
  mapApiErrorToFormState,
  toUtcIsoFromVietnamLocal
} from './bookingValidation';

export function BookingForm({ doctors, onCreated }) {
  const [values, setValues] = useState({ doctorId: '', date: '', time: '', note: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [banner, setBanner] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;
    setBanner('');

    const slotIso = values.date &amp;&amp; values.time
      ? toUtcIsoFromVietnamLocal(values.date, values.time)
      : '';
    const check = validateBookingForm({ doctorId: values.doctorId, slotIso, note: values.note });
    if (!check.valid) {
      setFieldErrors(check.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const res = await apiClient.post('/appointments', {
        doctorId: values.doctorId,
        slotIso,
        note: values.note.trim()
      });
      onCreated(res.data);
    } catch (apiErr) {
      const mapped = mapApiErrorToFormState(apiErr);
      setFieldErrors(mapped.fieldErrors);
      setBanner(mapped.bannerMessage);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    &lt;Form noValidate onSubmit={handleSubmit}&gt;
      {banner &amp;&amp; &lt;Alert variant="warning"&gt;{banner}&lt;/Alert&gt;}
      <span class="tok-comment">{/* Render FormField cho doctorId, date, time, note kèm error={fieldErrors.xxx} */}</span>
      &lt;Button type="submit" disabled={isSubmitting}&gt;
        {isSubmitting ? 'Dang dat lich...' : 'Xac nhan dat lich'}
      &lt;/Button&gt;
    &lt;/Form&gt;
  );
}</code></pre>

<p><strong>Hai điểm người mới rất hay vấp trong <code>BookingForm</code>:</strong> (1) Dòng <code>if (isSubmitting) return;</code> đọc biến state cũ nằm trong closure của lần render hiện tại, nên nếu người dùng bấm đúp ngay trong cùng một tick trước khi React kịp vẽ lại thì lệnh kiểm tra này không chặn được — chính thuộc tính <code>disabled={isSubmitting}</code> trên nút <code>&lt;Button&gt;</code> (hoặc kết hợp thêm một khoá đồng bộ <code>useRef</code> nếu muốn chặn cả bấm phím Enter liên tiếp) mới là lớp chặn gửi trùng thật sự. (2) Ba hàm <code>validateBookingForm</code>, <code>mapApiErrorToFormState</code> và <code>toUtcIsoFromVietnamLocal</code> import ở đầu file có mã nguồn đầy đủ chạy thật tại <code>chay/wdp301-d4-3-state-goi-api/form-validation.mjs</code> (kèm hàm <code>formatSlotVietnam</code>), được kiểm chứng trực tiếp ở Demo 2 Mục 7.</p>

<div class="callout danger"><strong>Góc nhìn kẻ xấu — Vì sao validate phía client KHÔNG có giá trị bảo mật:</strong> Bất kỳ ai cũng mở được Chrome DevTools để xoá thuộc tính <code>required</code> hay <code>disabled</code> trên HTML, hoặc bỏ qua hẳn React rồi gõ lệnh <code>curl -X POST http://localhost:5000/api/v1/appointments</code> gửi ngày quá khứ, <code>doctorId</code> giả hoặc nhét thêm <code>status: "CONFIRMED"</code> (tấn công Mass Assignment — gán thừa trường). Validate phía client chỉ phục vụ trải nghiệm người dùng; mọi luật nghiệp vụ bắt buộc vẫn phải kiểm lại trong middleware Express và schema Mongoose (Bài 2.3 và 2.4). Demo 2 ở Mục 7 sẽ chứng minh trực tiếp điều này.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ dựa vào thuộc tính HTML5 <code>required</code> hoặc quên khoá nút Submit khi đang gửi.</strong> Dựa vào khung báo lỗi mặc định của trình duyệt làm thông báo mỗi máy một kiểu và không kiểm được luật nghiệp vụ (như ngày trong quá khứ). Nguy hiểm hơn, quên <code>disabled={isSubmitting}</code> khiến người dùng trên mạng chậm bấm đúp, tạo hai lịch trùng hoặc tự nhận lỗi <code>409</code> ngay sau khi cú bấm đầu tiên của chính họ vừa thành công. Muốn học sâu về form lớn với React Hook Form + Zod, xem <a href="/courses/react/learn?lessonSlug=rx-3-2-react-hook-form">Khoá React Bài 3.2</a> và <a href="/courses/react/learn?lessonSlug=rx-3-3-loi">Khoá React Bài 3.3</a>.</p></div>

<h3>5. State dùng chung trên Front End: Context vs Redux Toolkit vs TanStack Query (CQ6.1)</h3>
<p>Một câu hỏi sinh viên làm đồ án MERN rất hay đặt sai hướng là: <em>"Nhóm mình nên nhét hết dữ liệu vào Context hay nhét hết vào Redux?"</em> Trước khi chọn thư viện, bạn cần tách dữ liệu front end thành <strong>4 tầng state (trạng thái) khác nhau</strong> — vì mỗi tầng đổi với nhịp độ khác nhau và có "nguồn sự thật" khác nhau:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Local UI state (State cục bộ)</span><span class="lz-v">Modal đang mở/đóng, tab đang chọn, nội dung đang gõ dở trong form. Nằm gọn trong 1 component bằng <code>useState</code> / <code>useReducer</code>. Đừng kéo lên toàn cục.</span></div>
  <div class="lz-layer"><span class="lz-k">2. URL state (State trên đường dẫn)</span><span class="lz-v">Từ khoá tìm <code>?q=tim</code>, bộ lọc <code>?status=PENDING</code>, số trang <code>?page=2</code>. Nằm trong <code>useSearchParams</code> của React Router để bấm F5 không mất lọc và gửi link cho bạn mở ra đúng trang đó.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Shared client state (State client dùng chung)</span><span class="lz-v">Phiên đăng nhập hiện tại (<code>user</code>, <code>accessToken</code>), đóng/mở thanh bên, giao diện sáng/tối, thông báo toast. Ít thay đổi nhưng nhiều màn cần đọc.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Server state (Bản sao dữ liệu từ máy chủ)</span><span class="lz-v">Danh sách bác sĩ, lịch khám, hồ sơ bệnh nhân vốn nằm trong MongoDB. Cần trạng thái tải/lỗi, bộ nhớ đệm (cache), gộp request trùng và tự làm mới sau khi tạo/sửa/xoá.</span></div>
</div>

<p>Giờ hãy đặt 3 công cụ phổ biến nhất lên bàn cân để biết đánh đổi khi giảng viên hoặc nhà tuyển dụng hỏi:</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>React Context (<code>useContext</code>)</th><th>Redux Toolkit (RTK)</th><th>TanStack Query (v5)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Giải tốt nhất bài toán nào</strong></td><td>Shared client state ít thay đổi: <code>AuthContext</code>, theme, ngôn ngữ</td><td>Luồng state phía client phức tạp có nhiều hành động đan xen, cần time-travel debugging, hoặc nhóm dùng luôn RTK Query</td><td><strong>Server state</strong>: gọi API, cache dữ liệu, tự tải lại nền, request deduplication và làm mới cache sau khi thêm/sửa/xoá</td></tr>
    <tr><td><strong>Có sẵn loading / error / cache / retry?</strong></td><td>Không — bạn phải tự viết tay <code>useEffect</code>, <code>AbortController</code>, biến loading/error và logic tải lại</td><td>Slice thường không có sẵn; chỉ có khi bạn bật thêm <strong>RTK Query</strong></td><td>Có sẵn ngay (<code>isPending</code>, <code>isError</code>, <code>refetch</code>, <code>invalidateQueries</code>, stale-while-revalidate)</td></tr>
    <tr><td><strong>Ảnh hưởng re-render (vẽ lại)</strong></td><td>MỌI component đọc Context đều vẽ lại mỗi khi object value đổi — dễ gây lag nếu nhét danh sách hay ô tìm kiếm vào</td><td>Đăng ký tinh gọn qua <code>useSelector</code> — chỉ component dùng đúng mảnh state đổi mới vẽ lại</td><td>Component chỉ đăng ký đúng query key và trường dữ liệu nó dùng</td></tr>
    <tr><td><strong>Chi phí triển khai cho nhóm WDP301 (1 kỳ)</strong></td><td>Không cần cài thêm gói — có sẵn trong React</td><td>Cần dựng store, slice, thunk/RTK Query — hợp nếu cả nhóm đã làm quen kỹ ở FER202</td><td>Cấu hình rất nhẹ (1 <code>QueryClientProvider</code>) — xoá ngay hàng chục khối <code>useEffect</code> lặp lại dễ sinh bug</td></tr>
  </tbody>
</table>

<p><strong>Giải nghĩa nhanh các thuật ngữ trong bảng trên:</strong></p>
<ul>
  <li><strong>RTK Query:</strong> Module gọi API và lưu cache tích hợp sẵn trong Redux Toolkit, giúp bỏ bớt việc tự viết <code>createAsyncThunk</code> và các reducer loading/error.</li>
  <li><strong>Time-travel debugging (gỡ lỗi tua ngược thời gian):</strong> Khả năng tua đi tua lại từng action và ảnh chụp state cũ trong Redux DevTools để lần ra lỗi giao diện phát sinh ở bước nào.</li>
  <li><strong>Request deduplication (gộp yêu cầu trùng):</strong> Nếu 2 component cùng mở lên và hỏi chung một query key trong cùng một thời điểm, thư viện chỉ bắn 1 HTTP request duy nhất rồi chia kết quả cho cả hai.</li>
  <li><strong>Stale-while-revalidate (hiện bản cũ trong lúc âm thầm tải mới):</strong> Hiển thị ngay dữ liệu đang có trong cache để giao diện mượt tức thì, đồng thời chạy ngầm một request mới rồi tự cập nhật khi có kết quả.</li>
  <li><strong><code>invalidateQueries</code> (đánh dấu cache đã cũ):</strong> Báo cho TanStack Query biết một query key không còn mới nữa để tự gọi lại API — ví dụ ngay sau khi đặt lịch <code>POST /appointments</code> thành công trong <code>useMutation</code>, chỉ cần gọi <code>queryClient.invalidateQueries({ queryKey: ['appointments'] })</code> là bảng lịch khám tự tải mới mà không cần bấm F5.</li>
</ul>

<p><strong>Công thức thực dụng cho ClinicBook (Nhóm G03) trong WDP301:</strong></p>
<ul>
  <li>Dùng <strong><code>AuthContext</code></strong> (React Context) chỉ riêng cho xác thực (<code>user</code>, <code>accessToken</code>, <code>isBootstrapping</code>, <code>login</code>, <code>logout</code>) — rất ít thay đổi.</li>
  <li>Đặt tìm kiếm, lọc, sắp xếp và phân trang lên <strong>URL state</strong> (<code>useSearchParams</code>) để F5 và nút Back trình duyệt chạy mượt (xem thêm <a href="/courses/react/learn?lessonSlug=rx-5-4-url-state">Khoá React Bài 5.4</a>).</li>
  <li>Dùng <strong>TanStack Query v5</strong> cho dữ liệu lấy từ backend — lưu ý v5 bắt buộc truyền một object duy nhất (cú pháp truyền mảng làm tham số đầu là của v4 cũ): <code>useQuery({ queryKey: ['appointments', filters], queryFn: () =&gt; appointmentApi.list(filters) })</code> kết hợp <code>useMutation</code> và <code>queryClient.invalidateQueries({ queryKey: ['appointments'] })</code>. Nếu cả nhóm đã quen tay với <strong>Redux Toolkit</strong> từ <a href="/academy/courses/front-end-web-development-with-react">FER202</a>, hãy ưu tiên RTK Query thay vì viết tay <code>createAsyncThunk</code> cho từng màn CRUD.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhét danh sách server và các biến UI vào chung một <code>AppContext</code> khổng lồ.</strong> Gộp <code>user</code>, <code>doctors</code>, <code>appointments</code>, <code>searchText</code> và <code>toast</code> vào một Context duy nhất làm mỗi ký tự bạn gõ vào ô tìm kiếm khiến cả thanh điều hướng, thanh bên lẫn bảng dữ liệu vẽ lại hàng loạt — đồng thời bạn phải tự đồng bộ mảng dữ liệu cũ sau mỗi lệnh <code>POST</code>/<code>DELETE</code>. Hãy tách nhỏ Context theo đúng trách nhiệm (xem thêm <a href="/courses/react/learn?lessonSlug=rx-5-1-context">Khoá React Bài 5.1</a> và <a href="/courses/react/learn?lessonSlug=rx-6-2-tanstack">Khoá React Bài 6.2</a>).</p></div>

<h3>6. Tích hợp FE–BE và bảng 8 lỗi tích hợp hay gặp nhất ở đồ án WDP301 (CQ7.3)</h3>
<p>Kỳ nào cũng có cùng một kịch bản lặp lại trước buổi On-going Assessment 1 đúng 48 giờ: dev backend kêu <em>"API anh chạy Postman xanh lè!"</em>, dev frontend kêu <em>"Màn React em chạy dữ liệu giả ngon ơ!"</em>, rồi tới lúc cắm React vào Express thì nửa số màn hình đỏ rực. Bảng dưới đây gom đủ <strong>8 lỗi tích hợp FE–BE kinh điển nhất</strong> để nhóm sửa trong vài phút thay vì thức trắng đêm cãi nhau:</p>

<table>
  <thead>
    <tr><th>#</th><th>Lỗi tích hợp</th><th>Biểu hiện trên trình duyệt / Console</th><th>Nguyên nhân gốc</th><th>Cách sửa dứt điểm cho cả nhóm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td><strong>Chặn CORS</strong></td><td><code>Access to fetch ... blocked by CORS policy</code> (đỏ trong Console dù code server vẫn chạy)</td><td>FE chạy ở <code>http://localhost:5173</code> còn BE ở <code>:5000</code>; BE quên <code>cors({ origin, credentials: true })</code> hoặc ghép sai <code>origin: '*'</code> với <code>credentials: true</code></td><td>Đưa đúng origin của FE vào biến môi trường <code>CORS_ORIGINS</code> và bật <code>credentials: true</code> ở cả hai phía (Bài 3.2)</td></tr>
    <tr><td><strong>2</strong></td><td><strong>Sai tên trường (field)</strong></td><td>Bảng hiện ô trống hoặc <code>undefined</code>; cảnh báo thiếu <code>key={a._id}</code></td><td>BE trả <code>fullName</code> / <code>_id</code> còn FE đọc <code>name</code> / <code>id</code>, hoặc FE quên lớp bọc <code>{ success, data, meta }</code> nên gọi <code>res.map()</code> thay vì <code>res.data.map()</code></td><td>Khoá một bản hợp đồng JSON chung (Bài 2.3) trên GitLab; chuẩn hoá <code>_id</code> → <code>id</code> một chỗ ở BE và mở vỏ <code>response.data</code> một chỗ trong <code>apiClient</code></td></tr>
    <tr><td><strong>3</strong></td><td><strong>Sai kiểu dữ liệu</strong></td><td>BE trả <code>400/422</code> hoặc MongoDB lưu giá tiền thành chuỗi <code>"250000"</code> làm sắp xếp sai thứ tự</td><td>Thẻ <code>&lt;input&gt;</code> HTML luôn trả về chuỗi <code>string</code>; FE gửi <code>fee: "250000"</code> hoặc <code>page: "2"</code> trong khi BE cần <code>number</code> hoặc <code>boolean</code></td><td>Ép kiểu rõ ràng trước khi gửi ở FE VÀ kiểm tra/ép kiểu chặt trong middleware BE (Bài 2.3 &amp; 2.4)</td></tr>
    <tr><td><strong>4</strong></td><td><strong>Lệch múi giờ (Timezone)</strong></td><td>Bệnh nhân đặt <code>09:30</code> giờ Việt Nam, lưu xong lại hiện <code>02:30</code> hoặc tụt về ngày hôm trước khi deploy server UTC</td><td>Gửi chuỗi ngày giờ không ghi múi giờ, hoặc đưa ngày thuần <code>YYYY-MM-DD</code> qua <code>new Date()</code> rồi cắt chuỗi UTC làm lệch qua nửa đêm</td><td>Mốc thời gian cụ thể luôn truyền <strong>ISO 8601 có múi giờ / UTC <code>Z</code></strong> (vd <code>2027-03-20T02:30:00.000Z</code>); hiển thị qua <code>Intl.DateTimeFormat</code> khoá <code>Asia/Ho_Chi_Minh</code>; ngày sinh thuần giữ chuỗi <code>YYYY-MM-DD</code></td></tr>
    <tr><td><strong>5</strong></td><td><strong>Sai <code>Content-Type</code></strong></td><td><code>req.body</code> bị <code>undefined</code> ở Express, hoặc upload ảnh bằng Multer báo rỗng <code>req.file</code></td><td>Gửi chuỗi JSON mà thiếu <code>Content-Type: application/json</code>, HOẶC tự đặt cứng <code>Content-Type: application/json</code> khi gửi <code>FormData</code> làm mất chuỗi phân cách <code>boundary</code></td><td>Trong <code>apiClient</code>, tự bỏ header <code>Content-Type</code> khi <code>body instanceof FormData</code> để trình duyệt tự sinh multipart boundary</td></tr>
    <tr><td><strong>6</strong></td><td><strong>Đọc nhầm cấu trúc lỗi</strong></td><td>Mọi form lỗi đều chỉ hiện câu tiếng Anh <code>"Request failed with status code 422"</code></td><td>FE đọc <code>err.message</code> mặc định của Axios thay vì đọc khung lỗi của server tại <code>err.response.data.error</code></td><td>Chuẩn hoá mọi lỗi một lần duy nhất trong response interceptor về <code>ApiError({ status, code, message, details })</code></td></tr>
    <tr><td><strong>7</strong></td><td><strong>Mất cookie <code>HttpOnly</code> lúc dev</strong></td><td><code>POST /auth/refresh</code> luôn trả <code>401 REFRESH_MISSING</code> dù vừa đăng nhập xong</td><td>Quên <code>withCredentials: true</code> / <code>credentials: 'include'</code>, lệch cấu hình <code>SameSite</code> khi khác site hoặc sai thuộc tính <code>Path</code> (vd <code>Path=/api/v1/auth</code> không khớp đường dẫn refresh thật), HOẶC BE bật cờ <code>Secure</code> khi truy cập dev bằng IP LAN/host không phải <code>localhost</code> qua <code>http://</code> thường (lưu ý: Chrome và Firefox coi <code>http://localhost</code> là secure context nên vẫn nhận cookie <code>Secure</code>)</td><td>Bật <code>credentials: 'include'</code> ở client, chỉnh <code>Path</code> khớp đúng route refresh và cấu hình <code>SameSite</code> phù hợp, đồng thời chỉ bật cờ <code>; Secure</code> khi chạy HTTPS (<code>NODE_ENV === 'production'</code>) để test qua IP LAN không bị rơi cookie</td></tr>
    <tr><td><strong>8</strong></td><td><strong>Quên tiền tố <code>VITE_</code></strong></td><td>Dùng <code>fetch().json()</code> báo <code>SyntaxError: Unexpected token '&lt;'</code>. Còn với Axios (<code>apiClient</code> trả về <code>response.data</code>): Axios lặng lẽ trả nguyên chuỗi HTML với status <code>200</code>, khiến <code>res.data</code> bị <code>undefined</code> và ném <code>TypeError: Cannot read properties of undefined</code> (hoặc <code>items.map is not a function</code> / trắng trang)</td><td>Khai báo <code>API_URL</code> thay vì <code>VITE_API_BASE_URL</code> (hoặc sửa <code>.env</code> xong quên khởi động lại Vite) nên <code>baseURL</code> thành <code>undefined</code>, request gọi vào chính cổng FE và nhận về <code>index.html</code></td><td>Luôn đặt tiền tố <code>VITE_</code> cho biến client, chạy lại <code>npm run dev</code> sau khi sửa <code>.env</code>, và kiểm tra ngay lúc khởi động</td></tr>
  </tbody>
</table>

<div class="callout warn"><strong>Quy trình 5 phút khoanh vùng lỗi FE hay BE bằng Chrome DevTools (chấm dứt đổ lỗi qua lại):</strong> Mở <strong>DevTools → thẻ Network → lọc Fetch/XHR</strong>, tái hiện lỗi rồi soi đúng 4 chỗ theo thứ tự: (1) <strong>Headers</strong> — Request URL, Method, <code>Origin</code>, <code>Authorization</code>, <code>Cookie</code> đã đúng chưa? Sai ⇒ sửa FE; (2) <strong>Payload</strong> — tên field và kiểu dữ liệu có khớp hợp đồng API không? Sai ⇒ sửa FE; (3) <strong>Status &amp; Response</strong> — server trả <code>500</code>, sai mã HTTP hay thiếu trường? Có ⇒ sửa BE; (4) <strong>Console</strong> — lỗi CORS hiện ở đây khi phản hồi BE thiếu header <code>Access-Control-Allow-Origin</code>. Xem thêm xử lý timeout, mất mạng và biến môi trường Vite tại <a href="/courses/react/learn?lessonSlug=rx-14-2-api-that">Khoá React Bài 14.2</a>.</div>

<h3>7. Demo chạy thật bằng Node.js: API client trên fetch gọi Express 5 trong tiến trình với cơ chế refresh 1 lần</h3>
<p>Trong môi trường soạn bài (sandbox chặn mở socket mạng), ta chạy trực tiếp backend <strong>Express 5</strong> thật (<code>chay/wdp301-d4-3-state-goi-api/app.mjs</code>) ngay trong tiến trình qua <code>cong-cu/goi-app.mjs</code>, bọc thành một bộ chuyển đổi <code>in-process-fetch.mjs</code> có giao diện và Cookie Jar giống hệt <code>fetch()</code> của trình duyệt. Lớp <code>api-client.mjs</code> mặc định dùng <code>globalThis.fetch</code> chuẩn — nên trên máy cá nhân bạn chỉ cần bật <code>server.mjs</code> ở cổng <code>19963</code> rồi gọi qua HTTP thật là ra kết quả giống hệt.</p>

<p>Đây là phần lõi <code>refreshAccessTokenOnce()</code> và nhánh bắt <code>401</code> trong <code>chay/wdp301-d4-3-state-goi-api/api-client.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d4-3-state-goi-api/api-client.mjs (trích phần lõi)</span>
async function refreshAccessTokenOnce() {
  if (inflightRefresh) {
    onLog('REFRESH_WAIT', 'Dang cho phien refresh dang chay (single-flight)');
    return inflightRefresh;
  }

  onLog('REFRESH_START', &#96;POST &#36;{refreshPath}&#96;);
  inflightRefresh = (async () =&gt; {
    try {
      const response = await fetchImpl(&#96;&#36;{cleanBase}&#36;{refreshPath}&#96;, {
        method: 'POST',
        credentials: 'include',
        headers: { Accept: 'application/json' }
      });
      const payload = await parsePayload(response);
      if (!response.ok || !payload?.data?.accessToken) {
        throw toApiError(response.status, payload);
      }
      setAccessToken(payload.data.accessToken);
      onLog('REFRESH_OK', 'Da cap accessToken moi');
      return payload.data.accessToken;
    } catch (refreshErr) {
      setAccessToken(null);
      onLog('FORCE_LOGOUT', &#96;Refresh that bai (&#36;{refreshErr.code}) -&gt; dang xuat&#96;);
      onUnauthorized(refreshErr.code || 'SESSION_EXPIRED');
      throw refreshErr;
    }
  })();

  try {
    return await inflightRefresh;
  } finally {
    inflightRefresh = null;
  }
}

<span class="tok-comment">// Trong request(path, options): xử lý 401 đúng 1 lần, tuyệt đối không lặp vô hạn</span>
const isAuthEndpoint = path === refreshPath || path === '/auth/login';
if (response.status === 401 &amp;&amp; !skipAuth &amp;&amp; !_retry &amp;&amp; !isAuthEndpoint) {
  onLog('INTERCEPT_401', &#96;&#36;{method} &#36;{path} -&gt; 401 (&#36;{payload?.error?.code || 'UNAUTHORIZED'})&#96;);
  await refreshAccessTokenOnce();
  onLog('RETRY_ONCE', &#96;&#36;{method} &#36;{path} (lan thu lai duy nhat)&#96;);
  return request(path, { ...options, _retry: true });
}</code></pre>

<p><strong>Demo 1 — 3 request song song gặp 401 chỉ gọi refresh ĐÚNG 1 lần &amp; ép đăng xuất khi phiên bị thu hồi:</strong> Chạy <code>node chay/wdp301-d4-3-state-goi-api/01-api-client-va-refresh-mot-lan.mjs</code> kiểm chứng 3 kịch bản thật trên Express 5:</p>
<ol>
  <li>Bệnh nhân đăng nhập (<code>an.nv@example.com</code>), nhận <code>accessToken</code> lưu trong RAM + cookie <code>HttpOnly</code> <code>refreshToken</code>, gọi <code>GET /appointments</code> thành công.</li>
  <li><code>accessToken</code> hết hạn và màn hình bắn <strong>3 yêu cầu song song</strong> (<code>/appointments</code>, <code>/doctors</code>, <code>/auth/me</code>). Hãy nhìn tận mắt log: cả 3 đều nhận <code>401 TOKEN_EXPIRED</code>, nhưng server chỉ nhận <strong>đúng 1 lệnh</strong> <code>POST /auth/refresh</code> (<code>soLanGoiRefreshTrenServer=1</code>), 2 yêu cầu còn lại chờ chung Promise single-flight, cookie refresh xoay vòng an toàn mà không kích hoạt Reuse Detection, rồi cả 3 tự thử lại 1 lần và về <code>200</code>.</li>
  <li>Server thu hồi phiên và màn hình tiếp tục bắn <strong>3 yêu cầu song song</strong> khi access token hết hạn: interceptor thử refresh <strong>đúng 1 lần</strong>, nhận <code>401 REFRESH_REVOKED</code>, xoá token trong RAM, gọi <code>onUnauthorized</code> <strong>đúng 1 lần</strong> (<code>logoutEvents=1</code> thay vì 3 lần), từ chối cả 3 request và dừng hẳn — không lặp vô hạn.</li>
</ol>

<pre><code class="language-bash">node chay/wdp301-d4-3-state-goi-api/01-api-client-va-refresh-mot-lan.mjs</code></pre>

<div class="out">=== 1. Dang nhap lay accessToken (RAM) + refreshToken (HttpOnly cookie) ===
login=OK user=Nguyen Van An role=PATIENT hasRefreshCookie=true
GET /appointments (token hop le) -&gt; total=1 firstId=apt-101

=== 2. Access token het han + 3 request song song (single-flight refresh 1 lan) ===
[INTERCEPT_401] GET /appointments -&gt; 401 (TOKEN_EXPIRED)
[REFRESH_START] POST /auth/refresh
[INTERCEPT_401] GET /doctors -&gt; 401 (TOKEN_EXPIRED)
[REFRESH_WAIT] Dang cho phien refresh dang chay (single-flight)
[INTERCEPT_401] GET /auth/me -&gt; 401 (TOKEN_EXPIRED)
[REFRESH_WAIT] Dang cho phien refresh dang chay (single-flight)
[REFRESH_OK] Da cap accessToken moi
[RETRY_ONCE] GET /appointments (lan thu lai duy nhat)
[RETRY_ONCE] GET /doctors (lan thu lai duy nhat)
[RETRY_ONCE] GET /auth/me (lan thu lai duy nhat)
ketQuaSongSong: appointments=1 doctors=2 me=an.nv@example.com
soLanGoiRefreshTrenServer=1 cookieDaXoayVong=true

=== 3. Refresh token bi thu hoi + 3 request song song -&gt; thu refresh 1 lan, force logout DUNG 1 lan ===
[INTERCEPT_401] GET /appointments -&gt; 401 (TOKEN_EXPIRED)
[REFRESH_START] POST /auth/refresh
[INTERCEPT_401] GET /doctors -&gt; 401 (TOKEN_EXPIRED)
[REFRESH_WAIT] Dang cho phien refresh dang chay (single-flight)
[INTERCEPT_401] GET /auth/me -&gt; 401 (TOKEN_EXPIRED)
[REFRESH_WAIT] Dang cho phien refresh dang chay (single-flight)
[FORCE_LOGOUT] Refresh that bai (REFRESH_REVOKED) -&gt; dang xuat
ketQuaThuHoi: rejected=3 status=401 code=REFRESH_REVOKED refreshCalls=1 accessToken=null logoutEvents=1
ALL ASSERTIONS PASSED (3/3 scenarios)</div>

<p><strong>Demo 2 — Validate form phía client, bỏ qua client vẫn bị server chặn 422, chuẩn hoá múi giờ VN → UTC, trùng giờ 409 và chặn CORS:</strong> Chạy <code>node chay/wdp301-d4-3-state-goi-api/02-validate-form-va-loi-tich-hop.mjs</code> kiểm chứng 4 kịch bản tích hợp:</p>

<pre><code class="language-bash">node chay/wdp301-d4-3-state-goi-api/02-validate-form-va-loi-tich-hop.mjs</code></pre>

<div class="out">=== 1. Validate phia client chan som truoc khi goi mang ===
clientValid=false errorFields=doctorId,slotIso,note

=== 2. Bo qua client (gia lap DevTools/curl) -&gt; Server van chan 422 &amp; FE anh xa len tung o ===
serverStatus=422 code=VALIDATION_ERROR
  fieldError[doctorId]: Bac si khong ton tai hoac thieu ma bac si
  fieldError[slotIso]: Khong the dat lich trong qua khu
  fieldError[note]: Ghi chu trieu chung phai tu 5 den 200 ky tu

=== 3. Chuan hoa mui gio VN (GMT+7) -&gt; UTC ISO -&gt; Dat lich 201 -&gt; Trung gio 409 ===
localInput=2027-03-20 09:30 (VN) -&gt; sendApi=2027-03-20T02:30:00.000Z -&gt; renderUI=09:30 20/03/2027 (GMT+7)
booking1 -&gt; 201 id=apt-102 status=PENDING feeVnd=250000
booking2 (trung gio) -&gt; status=409 code=SLOT_CONFLICT
  uiBanner: Khung gio vua co nguoi dat xong. Vui long chon khung gio khac.

=== 4. Goi API tu origin khac whitelist -&gt; bi CORS chan 403 ===
corsBlocked -&gt; status=403 code=CORS_ORIGIN_DENIED message=Origin http://evil-site.local:3000 khong nam trong whitelist
ALL ASSERTIONS PASSED (4/4 scenarios)</div>

<p><strong>Lưu ý về kịch bản 4 (CORS):</strong> Bản thân gói <code>cors</code> mặc định không tự trả mã <code>403</code> — trong demo này <code>app.mjs</code> chủ động ném lỗi <code>403 CORS_ORIGIN_DENIED</code> từ callback <code>origin</code> để mô phỏng kiểm tra whitelist phía server khi chạy bằng Node. Thực tế trên web, <strong>trình duyệt mới là bên chặn CORS</strong> (báo đỏ ở Console và không cho JavaScript đọc phần body phản hồi), còn các công cụ ngoài trình duyệt như <code>curl</code> hay Postman hoàn toàn không bị CORS chặn.</p>

<p><strong>Chạy HTTP thật trên máy cá nhân của bạn (Node 22):</strong> Bật server Express trên cổng <code>19963</code> ở cửa sổ terminal 1, rồi gọi từ terminal 2 bằng <code>curl</code> hoặc trỏ biến <code>VITE_API_BASE_URL=http://127.0.0.1:19963/api/v1</code> từ ứng dụng React của bạn:</p>

<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: khởi chạy Express 5 API thật ở cổng 19963</span>
node chay/wdp301-d4-3-state-goi-api/server.mjs

<span class="tok-comment"># Terminal 2: thử đăng nhập và lưu cookie HttpOnly bằng curl</span>
curl -i -c cookies.txt -X POST http://127.0.0.1:19963/api/v1/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -d '{"email":"an.nv@example.com","password":"AnClinic@2026"}'

<span class="tok-comment"># Xoay vòng refresh token bằng cookie vừa lưu</span>
curl -i -b cookies.txt -c cookies.txt -X POST http://127.0.0.1:19963/api/v1/auth/refresh</code></pre>

<h3>8. Sản phẩm nộp được: Mẫu Hợp đồng Tích hợp FE–BE &amp; Ma trận Trạng thái Màn hình</h3>
<p>Bạn có thể chép trực tiếp tệp mẫu đã điền sẵn cho ClinicBook tại <code>chay/wdp301-d4-3-state-goi-api/bang-tich-hop-fe-be-clinicbook-g03.md</code> sang thư mục SDS trên OneDrive (hoặc GitLab Wiki) của nhóm rồi sửa cho đúng đề tài. Dưới đây là đoạn trích mẫu ma trận 4 trạng thái từ chính tệp đó (cho màn <code>SCR-04</code> và <code>SCR-05</code>) để bạn hình dung ngay cấu trúc nộp bài mà không cần mở tệp ngoài:</p>

<table>
  <thead>
    <tr><th>Mã màn</th><th>Tên màn hình</th><th>Endpoint chính</th><th>Loading (Đang tải)</th><th>Empty (Rỗng)</th><th>Error (Lỗi)</th><th>Success (Thành công)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>SCR-04</code></td><td>Đặt lịch khám</td><td><code>POST /api/v1/appointments</code></td><td>Khoá nút Submit (<code>Đang gửi...</code>) + Spinner nhỏ</td><td>Không có khung giờ trống trong ngày → gợi ý chọn ngày khác</td><td><code>422</code> gắn lỗi từng <code>FormField</code>; <code>409</code> banner trùng giờ</td><td>Toast thành công + chuyển sang <code>SCR-05</code></td></tr>
    <tr><td><code>SCR-05</code></td><td>Lịch khám của tôi</td><td><code>GET /api/v1/appointments</code></td><td>Skeleton 5 dòng bảng</td><td>"Bạn chưa có lịch khám nào" + nút <em>Đặt lịch ngay</em></td><td>Banner lỗi + nút Thử lại; <code>401</code> tự refresh hoặc về <code>/login</code></td><td><code>DataTable</code> có badge trạng thái + nút Huỷ (<code>ConfirmModal</code>)</td></tr>
  </tbody>
</table>

<p>Theo FLM sylID 12037, mỗi lần On-going Assessment (20%, 45 phút/nhóm) chấm hồ sơ SDS, mã nguồn, nhật ký Task/Issue cùng độ phức tạp &amp; chất lượng màn hình/chức năng (180 LOC quy đổi/sinh viên mỗi iteration; 720 LOC ở Thuyết trình cuối — bảng quy đổi và thang chấm chi tiết do giảng viên lớp quyết định). Bảng dưới là gợi ý nhóm tự rà trước buổi review:</p>

<table>
  <thead>
    <tr><th>Hạng mục rà soát</th><th>Điều nhóm nên kiểm chứng trước buổi demo 45 phút</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Lớp API client tập trung (CQ6.1)</strong></td><td>Không còn chuỗi <code>http://localhost:5000</code> cứng trong trang con; có <code>VITE_API_BASE_URL</code> trong <code>client/.env.example</code>; cơ chế 401 refresh chạy mượt không lặp vô hạn.</td></tr>
    <tr><td><strong>Đủ 4 trạng thái UI (CQ6.1)</strong></td><td>Đã kiểm thử thật bằng Slow 3G trong DevTools (Loading), tài khoản chưa có dữ liệu (Empty có nút CTA), và tắt tạm backend (Error có nút Thử lại hoạt động).</td></tr>
    <tr><td><strong>Validate form 2 lớp</strong></td><td>Client chặn nhanh lỗi gõ sai; nút gửi bị khoá khi đang gửi; gọi thẳng API sai vẫn nhận <code>422</code>; trùng giờ <code>409</code> hiện thông báo dễ hiểu.</td></tr>
    <tr><td><strong>Phân tách state rõ ràng</strong></td><td>Auth nằm trong Context, bộ lọc/trang nằm trên URL, dữ liệu server dùng TanStack Query (hoặc hook/RTK Query sạch) — không nhét chung vào một <code>AppContext</code> khổng lồ.</td></tr>
    <tr><td><strong>Vệ sinh tích hợp FE–BE (CQ7.3)</strong></td><td>Console sạch không báo đỏ CORS, tên field camelCase đồng nhất, giờ Việt Nam hiển thị giống nhau trên mọi máy thành viên.</td></tr>
  </tbody>
</table>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Trong buổi review On-going Assessment 45 phút hoặc Thuyết trình cuối, giảng viên thường bám sát CQ6.1 và CQ7.3 để hỏi thẳng vào code của bạn:</p>

<ol>
  <li><strong>Câu 1 (CQ6.1): "Khi access token hết hạn đúng lúc màn hình gọi 3 API cùng lúc, front end của em xử lý thế nào?"</strong>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Cả 3 yêu cầu đều đi qua 1 response interceptor trong <code>apiClient</code>. Lỗi 401 đầu tiên khởi tạo đúng một lệnh <code>POST /api/v1/auth/refresh</code> và giữ Promise đó trong biến <code>inflightRefresh</code>. Hai yêu cầu 401 còn lại chờ chung Promise này thay vì gọi thêm lệnh refresh — tránh bị backend phát hiện tái dùng token (Reuse Detection) — sau đó cả 3 tự thử lại đúng 1 lần với cờ <code>_retry = true</code>. Nếu refresh thất bại thì xoá token trong RAM và đẩy về <code>/login?next=...</code>."</li>
      <li><strong>Câu trả lời kém:</strong> "Mỗi component tự catch 401 rồi gọi refresh, hoặc tự đẩy ra trang login luôn ạ."</li>
      <li><strong>Vì sao:</strong> Gọi refresh song song làm hỏng cơ chế xoay vòng token (Bài 3.2), còn cứ 15 phút lại bắt đăng nhập lại thì trải nghiệm rất tệ.</li>
    </ul>
  </li>
  <li><strong>Câu 2 (CQ6.1): "Form đặt lịch đã validate ở React rồi, sao em còn viết validate lại ở Express cho tốn công?"</strong>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Validate ở React chỉ giúp trải nghiệm nhanh — báo lỗi tức thì mà không tốn lượt mạng. Nhưng bất kỳ ai cũng mở DevTools sửa DOM hoặc dùng <code>curl</code> gọi thẳng API, nên Express bắt buộc phải kiểm tra lại toàn bộ trường dữ liệu và luật nghiệp vụ (như ngày quá khứ, trùng khung giờ) rồi trả <code>422</code> hoặc <code>409</code> để React ánh xạ lại lên form."</li>
      <li><strong>Câu trả lời kém:</strong> "Vì mẫu có cả hai nên em làm cả hai cho chắc ạ."</li>
      <li><strong>Vì sao:</strong> Hiểu rõ ranh giới tin cậy (trust boundary) giữa trình duyệt và máy chủ là cốt lõi của CLO3.</li>
    </ul>
  </li>
  <li><strong>Câu 3 (CQ6.1): "Tại sao nhóm chọn tách AuthContext + URL state + TanStack Query thay vì dồn hết vào Redux hoặc 1 Context?"</strong>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Nhóm chia state theo bản chất: phiên đăng nhập đổi rất ít nên đặt ở <code>AuthContext</code>; bộ lọc và số trang đặt trên URL để F5 và nút Back hoạt động tự nhiên; còn danh sách bác sĩ và lịch khám là server state thuộc về MongoDB nên dùng TanStack Query để có sẵn cache, gộp request trùng, trạng thái tải/lỗi và làm mới sau khi tạo lịch mà không phải viết tay nhiều <code>useEffect</code>."</li>
      <li><strong>Câu trả lời kém:</strong> "Vì nghe nói Redux cũ rồi, dùng Context cho ngắn ạ."</li>
      <li><strong>Vì sao:</strong> Giảng viên đánh giá cao tư duy phân tích đánh đổi theo bài toán thật hơn là thuộc lòng tên thư viện.</li>
    </ul>
  </li>
  <li><strong>Câu 4 (CQ7.3): "Kể hai lỗi tích hợp FE–BE thật nhóm em gặp trong iteration này và cách nhóm tìm ra nguyên nhân."</strong>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Lỗi đầu tiên là <code>POST /auth/refresh</code> cứ trả 401 lúc chạy local vì Axios thiếu <code>withCredentials: true</code> và Express cần bật <code>credentials: true</code> kèm đúng origin <code>http://localhost:5173</code> — nhóm mở tab Network của DevTools thấy thiếu header <code>Cookie</code> nên phát hiện ra ngay. Lỗi thứ hai là khung giờ <code>09:30</code> bị lệch thành <code>02:30</code> do gửi thiếu múi giờ; nhóm thống nhất gửi chuẩn ISO 8601 UTC (<code>...Z</code>) và định dạng hiển thị qua <code>Intl.DateTimeFormat</code> khoá <code>Asia/Ho_Chi_Minh</code>."</li>
      <li><strong>Câu trả lời kém:</strong> "Nhóm bị lỗi CORS nên sửa <code>origin: '*'</code> rồi copy đoạn code trên mạng vào thì nó chạy ạ."</li>
      <li><strong>Vì sao:</strong> Nêu được nguyên nhân gốc + bằng chứng gỡ lỗi trên DevTools chứng minh bạn thực sự tự tích hợp code.</li>
    </ul>
  </li>
</ol>

<p><strong>Trắc nghiệm tình huống nhanh (2 câu):</strong></p>
<ul>
  <li><strong>Tình huống A:</strong> Một thành viên thêm <code>API_BASE_URL=http://localhost:5000/api/v1</code> (thiếu <code>VITE_</code>) vào <code>client/.env</code>. Khi gọi <code>apiClient.get('/doctors')</code> (Axios), React văng lỗi <code>TypeError: Cannot read properties of undefined</code> (hoặc <code>doctors.map is not a function</code> / trắng trang) — còn nếu gọi trực tiếp <code>fetch('/doctors').then((r) =&gt; r.json())</code> thì báo <code>SyntaxError: Unexpected token '&lt;'</code>. Chuyện gì xảy ra? <strong>Đáp án:</strong> Vite chỉ đưa biến có tiền tố <code>VITE_</code> vào mã client, nên <code>import.meta.env.API_BASE_URL</code> bị <code>undefined</code>; yêu cầu bị gọi nhầm sang chính dev server của Vite và nhận lại trang <code>index.html</code> với mã <code>200</code> thay vì JSON. Axios lặng lẽ trả chuỗi HTML đó (làm <code>res.data</code> thành <code>undefined</code>), còn <code>fetch().json()</code> lỗi ngay lúc parse <code>&lt;!doctype html&gt;</code> sang JSON.</li>
  <li><strong>Tình huống B:</strong> Người dùng gõ tìm "Khoa", 100ms sau sửa thành "Ha". Request 1 mất 1,2 giây và trả về sau request 2 (0,2 giây), khiến danh sách bác sĩ "Khoa" đè lên kết quả của "Ha". API chuẩn nào của trình duyệt xử lý gọn lỗi này khi viết <code>useEffect</code> thủ công? <strong>Đáp án:</strong> <code>AbortController</code> — gọi <code>controller.abort()</code> trong hàm dọn dẹp (cleanup) của <code>useEffect</code> (hoặc dùng TanStack Query để tự loại bỏ kết quả cũ).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Sinh tự động kiểu TypeScript &amp; API client từ OpenAPI:</strong> Tại nhiều dự án doanh nghiệp, team backend xuất bản đặc tả OpenAPI, còn team frontend dùng công cụ tự sinh type TypeScript và hàm gọi API — bắt chết lỗi sai tên field và sai kiểu dữ liệu ngay lúc biên dịch trước cả khi chạy trình duyệt.</li>
  <li><strong>Tách mỏng tầng truyền tải + tầng cache server state:</strong> Các nhóm React thực chiến thường ghép một lớp bọc Axios/fetch mỏng (gắn auth, khoá refresh single-flight và gắn mã <code>X-Request-Id</code> để đối chiếu log với backend) cùng TanStack Query hoặc RTK Query để quản lý cache, thử lại tự động và cập nhật lạc quan (optimistic update).</li>
  <li><strong>Dùng MSW (Mock Service Worker) để phát triển song song:</strong> Dev FE chặn yêu cầu mạng ở tầng Service Worker để tự test đủ trạng thái Loading, Empty, 401 refresh, 422 và 500 ngay cả khi dev BE chưa code xong endpoint.</li>
</ul>

<div class="note-ct"><strong>Ghi chú dự án thật — <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> tách front end Next.js (React) với backend Node.js + Express + TypeScript, đồng thời dùng công cụ quản lý dự án <strong>CT Work</strong> (kiểu Jira ngay trên web, có board, sprint, issue, review). Nhóm WDP301 có thể áp dụng cách làm tương tự trên GitLab Issues (hoặc một công cụ quản lý issue như CT Work): hễ phát sinh lệch hợp đồng FE–BE thì mở ngay một issue đính kèm Payload và Response từ tab Network để hai bên chốt sửa dứt điểm thay vì đoán mò.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Em hãy mô tả cách em xử lý khi JWT hết hạn ở front end mà không bắt người dùng đăng nhập lại."</strong><br>
  <em>Gợi ý theo khung STAR:</em> <strong>Situation (Bối cảnh):</strong> Access token 15 phút trên dự án ClinicBook hết hạn giữa chừng đúng lúc dashboard bắn 3 request song song. <strong>Task (Nhiệm vụ):</strong> Làm mới phiên âm thầm mà không kích hoạt cảnh báo tái dùng refresh token. <strong>Action (Hành động):</strong> Tự thiết kế lớp API client có response interceptor giữ một Promise <code>inflightRefresh</code> dùng chung (single-flight) và cờ <code>_retry</code>. <strong>Result (Kết quả):</strong> Cả 3 request 401 chỉ kích hoạt đúng 1 lệnh <code>/auth/refresh</code> rồi tự thử lại thành công; nếu phiên đã bị thu hồi thì đăng xuất dứt khoát đúng 1 lần, không lặp vô hạn.</li>
  <li><strong>"Em dựa vào tiêu chí nào để quyết định một dữ liệu đặt ở <code>useState</code>, URL, Context hay TanStack Query/Redux?"</strong><br>
  <em>Gợi ý:</em> Trả lời mạch lạc theo mô hình 4 tầng state ở Mục 5 (UI cục bộ → URL → client state ít đổi → server state) và lấy đúng 4 ví dụ từ dự án của bạn (mở modal, lọc/trang, AuthContext, danh sách bác sĩ/lịch hẹn).</li>
  <li><strong>"Kể một lỗi tích hợp FE–BE khó chịu nhất em từng gỡ trong dự án nhóm."</strong><br>
  <em>Gợi ý:</em> Chọn một lỗi cụ thể (như CORS kèm <code>withCredentials</code> cho cookie <code>HttpOnly</code> hoặc lệch múi giờ GMT+7 sang UTC), nói rõ cách bạn dùng tab Network của Chrome DevTools khoanh vùng và quy ước nhóm đã lập để lỗi không tái diễn.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy cả hai demo thật trên máy bạn:</strong> Chạy <code>node chay/wdp301-d4-3-state-goi-api/01-api-client-va-refresh-mot-lan.mjs</code> và <code>02-validate-form-va-loi-tich-hop.mjs</code>, kiểm tra cả hai đều in <code>ALL ASSERTIONS PASSED</code>.</li>
    <li><strong>Khởi chạy server HTTP thật:</strong> Chạy <code>node chay/wdp301-d4-3-state-goi-api/server.mjs</code> (cổng <code>19963</code>) và thử luồng <code>/auth/login</code> → <code>/auth/refresh</code> bằng <code>curl -c/-b cookies.txt</code>.</li>
    <li><strong>Thử phá rồi sửa khoá single-flight:</strong> Trên một bản sao của <code>api-client.mjs</code>, tạm comment cả khối <code>if (inflightRefresh) { onLog(...); return inflightRefresh; }</code> rồi chạy lại Demo 1. Lưu ý trước rằng script sẽ báo lỗi (dừng ngay tại <code>Promise.all</code> với <code>ApiError</code> mang mã <code>REFRESH_REUSE_DETECTED</code>, hoặc làm trượt dòng kiểm tra <code>assert.equal(refreshDelta, 1, ...)</code> trước khi in hết log). Hãy quan sát mã <code>REFRESH_REUSE_DETECTED</code> trong lỗi trả ra — và nếu in trực tiếp trong <code>onLog</code> hoặc bọc <code>Promise.all</code> bằng <code>Promise.allSettled</code>, bạn sẽ thấy cả 3 lượt refresh song song (<code>refreshCalls=3</code>) đụng nhau khiến backend thu hồi phiên! Sau đó khôi phục lại khối khoá đó.</li>
    <li><strong>Điền ma trận cho dự án của chính bạn:</strong> Chép <code>bang-tich-hop-fe-be-clinicbook-g03.md</code> sang repo dự án của bạn và điền đủ 4 trạng thái (Loading, Empty, Error, Success) cho ít nhất 3 màn hình Iteration 1–2.</li>
    <li><strong>Chế độ nhóm 4–6 người vs Tự học một mình:</strong> Nếu <strong>làm cùng nhóm</strong>, cứ mỗi Merge Request đụng vào endpoint mới, ghép 1 bạn FE + 1 bạn BE dành 15 phút "soi tab Network" đối chiếu đủ 8 mục bảng lỗi ở Mục 6. Nếu <strong>tự học một mình</strong>, hãy đóng cả hai vai: viết kiểm thử Express 422/409 ở vai BE trước, rồi mở React bật chế độ Slow 3G trong Chrome DevTools ở vai FE để tự nghiệm thu đủ 4 trạng thái.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả hai script Node đều chạy xanh không lỗi, lớp <code>apiClient</code> xử lý 3 request 401 song song với đúng 1 lần gọi <code>/auth/refresh</code>, và bảng tích hợp FE–BE của nhóm đã phủ đủ các màn hình chuẩn bị nộp On-going Assessment sắp tới.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">API client (Bộ gọi API tập trung)</span><span class="v">Một module duy nhất (bọc Axios hoặc fetch) quản lý baseURL, header, gắn token và chuẩn hoá lỗi cho toàn bộ front end.</span></div>
  <div class="kv"><span class="k">Interceptor (Bộ chặn request/response)</span><span class="v">Hàm móc tự động chạy trước mọi yêu cầu HTTP đi ra hoặc sau mọi phản hồi/lỗi trả về.</span></div>
  <div class="kv"><span class="k">Single-flight refresh (Làm mới đơn luồng)</span><span class="v">Cho nhiều yêu cầu 401 chạy song song chờ chung một Promise <code>/auth/refresh</code> duy nhất để tránh xoay vòng token hai lần.</span></div>
  <div class="kv"><span class="k">AbortController (Bộ huỷ yêu cầu)</span><span class="v">API chuẩn trình duyệt giúp huỷ request mạng cũ đang chạy dở khi component tháo gỡ hoặc người dùng đổi bộ lọc.</span></div>
  <div class="kv"><span class="k">Server state (Trạng thái dữ liệu máy chủ)</span><span class="v">Dữ liệu bất đồng bộ thuộc quyền sở hữu của CSDL backend, cần tải, lưu cache và làm mới thay vì sao chép vào Context.</span></div>
  <div class="kv"><span class="k">URL state (Trạng thái trên đường dẫn)</span><span class="v">Tham số tìm kiếm, lọc và phân trang lưu trong query string để bấm F5 không mất lọc và chia sẻ link được.</span></div>
  <div class="kv"><span class="k">CORS (Chia sẻ tài nguyên khác nguồn)</span><span class="v">Chính sách bảo mật trình duyệt buộc backend phải cho phép rõ origin của front end (và credentials) qua header phản hồi.</span></div>
  <div class="kv"><span class="k">ISO 8601 UTC (Chuẩn thời gian quốc tế)</span><span class="v">Chuỗi thời gian rõ ràng kết thúc bằng <code>Z</code> hoặc độ lệch múi giờ (vd <code>+07:00</code>) giúp tránh lệch giờ giữa máy khách và máy chủ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đưa mọi lệnh gọi HTTP ở front end qua <strong>một lớp API client duy nhất</strong> đọc <code>VITE_API_BASE_URL</code>, tự gắn Bearer token và chuẩn hoá mọi lỗi về <code>ApiError</code>.</li>
  <li>Xử lý lỗi <code>401</code> bằng <strong>khoá single-flight refresh</strong> kèm cờ <code>_retry</code> để nhiều yêu cầu song song chỉ gọi <code>/auth/refresh</code> đúng 1 lần và không bao giờ rơi vào vòng lặp vô hạn.</li>
  <li>Mọi màn hình bắt buộc thiết kế đủ <strong>4 trạng thái</strong> — Loading, Error (có nút Thử lại), Empty (có nút hành động) và Success — kèm <code>AbortController</code> huỷ request cũ.</li>
  <li>Dùng <strong>validate form phía client</strong> để phản hồi nhanh và khoá bấm đúp, nhưng luôn dựa vào <strong>validate phía server</strong> cho bảo mật và ánh xạ lỗi <code>422</code>/<code>409</code> ngược lại từng ô nhập.</li>
  <li>Tách state front end thành 4 tầng: <code>useState</code> cho UI cục bộ, URL cho lọc/phân trang, Context cho phiên đăng nhập ít đổi, và TanStack Query (hoặc RTK Query) cho dữ liệu server.</li>
  <li>Chấm dứt khủng hoảng ghép FE–BE trước buổi review bằng một hợp đồng JSON camelCase thống nhất, cấu hình đúng CORS + <code>withCredentials</code>, chuẩn múi giờ UTC ISO và quy trình soi tab Network 5 phút.</li>
</ul>

<a class="link-card" href="https://react.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React (react.dev)</span><span class="lc-sub">Hướng dẫn quản lý state, đánh đổi khi dùng Context, cleanup Effect với AbortController và đồng bộ với hệ thống bên ngoài.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Mã trạng thái HTTP</span><span class="lc-sub">Tra cứu chuẩn ý nghĩa 401 Unauthorized, 403 Forbidden, 409 Conflict và 422 Unprocessable Content dùng khi xử lý lỗi FE–BE.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Giải thích vì sao validate đầu vào bắt buộc phải chạy ở server, quy tắc cấu hình CORS an toàn và xử lý token.</span></span>
</a>
<a class="link-card" href="https://jwt.io/introduction" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">JWT.io — Giới thiệu JSON Web Token</span><span class="lc-sub">Cơ chế gửi Bearer access token trong header Authorization và lý do phải kết hợp token ngắn hạn với luồng refresh.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — III. Config</span><span class="lc-sub">Nguyên tắc tách địa chỉ API theo môi trường ra biến môi trường thay vì ghi cứng trong mã nguồn.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.4 — 🧪 Lab 4 + 🛠 Project Milestone 4: Front End Iteration 1–2|||4.4 — 🧪 Lab chương 4 + 🛠 Mốc dự án 4: Front end Iteration 1–2",
      slug: "wdp301-d4-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp thực chiến Chương 4: kiểm toán và sửa 14 lỗi kiến trúc React, ProtectedRoute, API client single-flight 401, 4 trạng thái màn hình và form tích hợp Express 5 cho Nhóm G07, chấm theo rubric 10 điểm và đóng gói Mốc dự án 4.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 &middot; Chapter 4 &middot; Lab 4.4 &amp; Project Milestone 4 &middot; Iteration 1–2 (FLM Sessions 11–30)</span>
<h2>Rescue a broken React front end and ship Project Milestone 4 with clean FE–BE integration</h2>
<p class="lead">Having separate screens that "sort of work on one laptop" is the fastest way to fail an Iteration 2 demo. In this lab, you audit and repair 14 real defects in a team React front end connected to a live Express 5 backend — covering architecture, React-Bootstrap tokens, multi-role routing, a single-flight 401 refresh API client, 4 mandatory screen states, race-condition defense, and Vietnam-to-UTC booking forms — then package <strong>Project Milestone 4</strong> for the topic you chose in Lesson 0.7.</p>

<h3>1. Real-world scenario: 48 hours before the Iteration 1–2 Front End integration review</h3>
<p>Think of building a team front end like assembling a restaurant dining hall where five different carpenters each build one table without sharing measurements. Every table stands on its own, yet the chairs do not fit under the tables, the staff door opens straight into the customer lounge, and every time the kitchen runs out of a dish the waiter simply freezes with a blank white stare. That is exactly what happens in WDP301 when four or five students split screens across Iteration 1 and Iteration 2 without a shared architecture, a single API client, or agreed error states.</p>
<p>This lab synthesizes the entire <strong>Chapter 4</strong> track — connecting the introductory snippet from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Lesson 4.1</a> with the team structure, theme tokens, shared components, and routing rules of <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Lesson 4.2</a> and the API client, 4 screen states, 2-layer validation, and integration checklist of <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a>. It maps directly to <strong>Sessions 11–30</strong> of the FPT University WDP301 syllabus (<strong>FLM sylID 12037</strong>, <strong>CONSTRUCTION Phase — Iteration 1–2</strong>: UI design, React + Bootstrap implementation, self-testing, and FE–BE integration), targeting <strong>CLO3</strong> (front-end web programming), <strong>CLO2</strong> (clean modular design), <strong>CLO4</strong> (team conventions), and <strong>CLO5</strong> (review defense). It directly equips you to answer constructive questions <strong>CQ4.1</strong> (UI theme &amp; shared components), <strong>CQ4.3</strong> (folder architecture &amp; naming), <strong>CQ6.1</strong> (data, components, and events per screen), and <strong>CQ7.3</strong> (common FE–BE integration bugs). Note: separate your routine iteration review sessions (B17–18, B29–30) from the exact On-going Assessment 1/2 grading schedule (20% each, 45 minutes per team, rated LOC target 180 per student per iteration — ask your lecturer for your class's exact grading dates and LOC conversion rubric).</p>
<p>Continuing our lab storyline from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Lab 1</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Lab 2</a>, and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Lab 3</a>, you step in to help <strong>Team G07 — CourtBook</strong> (Campus Badminton Court Booking — intentionally separate from the 6 suggested topics in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a> so you see every technique without copying an answer for your own project). Their Express 5 backend from Lab 3 is already solid, with 4 roles (<code>GUEST</code>, <code>PLAYER</code>, <code>STAFF</code>, <code>ADMIN</code>) and 6 Iteration 1–2 screens (<code>SCR-01..SCR-06</code>). However, 48 hours before demo day, their React front end is full of silent traps: pressing F5 kicks logged-in players back to <code>/login</code>, three simultaneous requests trigger three competing refresh calls, typing quickly in the search box overwrites fresh results with stale data, and submitting a court photo breaks Express with a JSON parse error.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d4-4-lab-a1.webp" alt="Two-pillar Chapter 4 frontend audit diagram showing modular UI routing architecture and the shared API client with single-flight refresh passing through an automated verification gate into a sealed Project Milestone 4 package"></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillar 1 &middot; Lesson 4.2</span> <span class="lz-t">Structure, Theme &amp; Routes</span> <span class="lz-d">One-way folder dependencies, React-Bootstrap tokens without <code>bootstrap.bundle.min.js</code>, 5 shared components, nested layouts, F5-safe <code>ProtectedRoute</code>, <code>403</code>/<code>404</code>, and Open Redirect defense (Checks 1–6).</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 2 &middot; Lessons 4.1 &amp; 4.3</span> <span class="lz-t">API Client, States &amp; Forms</span> <span class="lz-d">Env <code>baseURL</code> + <code>credentials: 'include'</code>, single-flight 401 refresh, 4 screen states, <code>AbortController</code> race guard, GMT+7&rarr;UTC validation, <code>422</code>/<code>409</code> mapping, and CORS/<code>FormData</code> safety (Checks 7–14).</span></div>
  <div class="lz-step"><span class="lz-k">Verification Gate</span> <span class="lz-t">14-Point Automated Audit</span> <span class="lz-d">Run live against Team G07's Express 5 backend in Node.js — zero guesswork before your 45-minute team review.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 4</span> <span class="lz-t">Apply to Your Topic</span> <span class="lz-d">Transfer the same architecture, integration contract, and audit evidence into the project you registered in Lesson 0.7 (tag <code>m4-frontend-iter2-v1.0</code>).</span></div>
</div>

<p class="note-ct"><strong>Prerequisite &amp; deep-dive links:</strong> Basic React hooks and components were covered in <a href="/academy/courses/front-end-web-development-with-react">FER202</a>; if you want deeper React mastery for work or OJT interviews, pair this lab with <a href="/courses/react/learn?lessonSlug=rx-moc-7">React Milestone 7 (Layouts, Protected Routes &amp; Feature Structure)</a>, <a href="/courses/react/learn?lessonSlug=rx-14-1-xac-thuc">React 14.1 (Client Auth &amp; 401 Refresh)</a>, <a href="/courses/react/learn?lessonSlug=rx-14-2-api-that">React 14.2 (Real API Integration)</a>, and <a href="/courses/authentication/learn?lessonSlug=auth-5-5-cuoc-dua-refresh">Authentication 5.5 (The Refresh Race Condition)</a>.</p>

<h3>2. Lab requirements: 6 tasks to rescue Team G07's front end</h3>
<p>Before diving into the starter code, trace how every user interaction flows from a browser URL all the way to the Express 5 API and back into React UI state:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span> <span class="lz-t">URL &amp; Route Guard</span> <span class="lz-d">Match layout route &rarr; if <code>authStatus === 'loading'</code> wait; else check login, role (<code>403</code>), and sanitize <code>?next=</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span> <span class="lz-t">Screen &amp; Loader</span> <span class="lz-d">Cancel stale filter requests with <code>AbortController</code> + <code>requestSeq</code>; pick one of 4 states via <code>AsyncStateView</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span> <span class="lz-t">Shared API Client</span> <span class="lz-d">Read env <code>baseURL</code>, attach RAM <code>Bearer</code> token, include cookies, keep <code>FormData</code> boundary intact.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span> <span class="lz-t">401 Single-Flight</span> <span class="lz-d">Lock concurrent 401s behind one <code>inflightRefresh</code> Promise; retry once with <code>_retry</code> or fire <code>onUnauthorized</code> once.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span> <span class="lz-t">Form &amp; Error Mapper</span> <span class="lz-d">Validate client-side, convert GMT+7 to ISO UTC, map <code>422</code> to field errors and <code>409</code> to a clear slot conflict banner.</span></div>
</div>

<p>Your mission is to repair all <strong>14 failing checks</strong> in Team G07's front-end logic across these <strong>6 numbered tasks</strong>:</p>
<ol>
  <li><strong>Enforce one-way feature architecture &amp; React-Bootstrap standards (Checks 1 &amp; 6 — CQ4.1, CQ4.3):</strong>
    <ul>
      <li>Remove cross-feature imports (<code>features/bookings</code> &rarr; <code>features/courts</code>) and reverse imports (<code>components/common</code> &rarr; <code>features</code>).</li>
      <li>Register all 5 mandatory shared components: <code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, <code>ConfirmModal</code>, and <code>AsyncStateView</code>.</li>
      <li>Disable <code>bootstrap.bundle.min.js</code> (React-Bootstrap handles interactive DOM state cleanly), define Bootstrap 5.3 button tokens (<code>--bs-primary</code> + <code>.btn-primary --bs-btn-bg</code>), and enable ESLint Flat Config + Prettier <code>format:check</code>.</li>
    </ul>
  </li>
  <li><strong>Complete the nested route tree, single-source menu, F5 guard, 403/404, and Open Redirect filter (Checks 2, 3, 4, 5 — CQ4.3):</strong>
    <ul>
      <li>Remove duplicate <code>/courts</code> route, add Iteration 2 Staff Check-in <code>SCR-06</code> (<code>/staff/bookings</code> for <code>STAFF</code>, <code>ADMIN</code>), add <code>SYS-403</code> (<code>/forbidden</code>) and <code>SYS-404</code> (<code>*</code>), and keep <code>/admin/courts</code> out of the <code>PLAYER</code> menu.</li>
      <li>When <code>authStatus === 'loading'</code> (e.g. right after pressing F5), return <code>WAIT</code> (<code>FullPageSpinner</code>) instead of kicking the user to <code>/login</code>.</li>
      <li>When a logged-in <code>PLAYER</code> opens <code>/admin/courts</code> or <code>/staff/bookings</code>, return <code>FORBIDDEN</code> (<code>/forbidden</code>), NOT <code>/login</code>. When a logged-in <code>STAFF</code> opens <code>/login</code>, redirect to their role home (<code>/staff/bookings</code>).</li>
      <li>Harden <code>sanitizeNextPath()</code> to reject <code>https://...</code>, protocol-relative <code>//...</code>, <code>javascript:...</code>, every ASCII control character (including <code>/&#92;t/evil.example</code> and <code>&#92;r&#92;n</code>), and any backslash <code>&#92;</code> anywhere in the path, while preserving valid internal paths like <code>/my-bookings?page=2</code>.</li>
    </ul>
  </li>
  <li><strong>Harden the shared API client with env <code>baseURL</code>, single-flight 401 refresh, and loop protection (Checks 7, 8, 9 — CQ6.1):</strong>
    <ul>
      <li>Use the injected environment <code>baseURL</code> (never hardcode <code>http://localhost:3000/api/v1</code>) and always pass <code>credentials: 'include'</code>.</li>
      <li>Share a single <code>inflightRefresh</code> Promise so 3 parallel requests hitting <code>401</code> call <code>POST /api/v1/auth/refresh</code> <strong>exactly once</strong> and all 3 succeed after retrying once (<code>_retry: true</code>).</li>
      <li>Never trigger refresh when <code>/auth/login</code> returns <code>401</code>; clear the RAM access token and fire <code>onUnauthorized</code> <strong>exactly once</strong> ONLY when <code>/auth/refresh</code> fails with <code>401</code> or <code>403</code> (session truly revoked/expired). On transient network or <code>5xx</code> errors during refresh, keep the session intact and re-throw so the screen can show a "Retry" button instead of logging users out unfairly.</li>
    </ul>
  </li>
  <li><strong>Implement the 4 mandatory screen states &amp; cancel stale search responses (Checks 10 &amp; 11 — CQ6.1):</strong>
    <ul>
      <li>In <code>resolveScreenState()</code>, distinguish initial <code>loading</code> (skeleton) from background refetch (<code>view: 'success', isRefetching: true</code> keeping existing rows visible), provide <code>canRetry: true</code> on errors, and separate <code>empty-filtered</code> ("Clear filters") from <code>empty-initial</code> ("Book your first court").</li>
      <li>In <code>createFilteredListLoader()</code>, abort the previous request via <code>AbortController</code> and verify a monotonic <code>requestSeq</code> so a slow response for <code>"San A"</code> can never overwrite the newer response for <code>"San B"</code>.</li>
    </ul>
  </li>
  <li><strong>Build 2-layer booking validation, GMT+7 &rarr; UTC conversion, and <code>422</code>/<code>409</code> UI mapping (Checks 12 &amp; 13 — CQ6.1, CQ7.3):</strong>
    <ul>
      <li>Convert Vietnam date + time (<code>'2026-12-10'</code>, <code>'18:00'</code>) to strict ISO UTC (<code>'2026-12-10T11:00:00.000Z'</code>) while catching calendar overflow such as <code>2026-02-30</code>.</li>
      <li>Validate required fields client-side before sending any request; map Express 5's <code>422 VALIDATION_ERROR</code> (<code>error.details</code>) directly to <code>fieldErrors</code> and <code>409 SLOT_CONFLICT</code> to a clear banner with <code>shouldHighlightSlot: true</code>.</li>
    </ul>
  </li>
  <li><strong>Verify CORS credentials whitelist &amp; <code>FormData</code> upload headers (Check 14 — CQ7.3):</strong>
    <ul>
      <li>Confirm unknown origins receive <code>403</code> with no <code>Access-Control-Allow-Origin</code> header, whitelisted origins receive an exact <code>Access-Control-Allow-Origin</code> plus <code>Access-Control-Allow-Credentials: true</code> (required whenever the client uses <code>credentials: 'include'</code> with an <code>HttpOnly</code> cookie), and the API client NEVER forces <code>Content-Type: application/json</code> when <code>body instanceof FormData</code>.</li>
    </ul>
  </li>
</ol>

<p><strong>Quick CQ7.3 FE–BE integration troubleshooting map:</strong> Whenever the front end and Express disagree during Iteration 2 integration, check this 4-row table first:</p>
<table>
  <thead>
    <tr><th>Symptom in Browser / DevTools</th><th>Root Cause</th><th>Exact Fix (FE &amp; BE)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>CORS error in Console even though backend logs <code>200</code></strong> (or refresh cookie never sent)</td><td>Using <code>credentials: 'include'</code> / <code>withCredentials: true</code> against a server that omits <code>Access-Control-Allow-Credentials: true</code>, returns <code>*</code>, or sets a cookie without matching <code>SameSite</code>/<code>Secure</code> flags.</td><td>Configure Express with <code>cors({ origin: whitelist, credentials: true })</code> (exact origin, never <code>*</code>). Set refresh cookie with <code>HttpOnly</code>, <code>SameSite=Lax</code> (or <code>SameSite=None; Secure</code> over HTTPS cross-site), and keep CSRF defenses in mind since browsers attach cookies automatically.</td></tr>
    <tr><td><strong><code>400 INVALID_JSON_BODY</code> on image/file upload</strong></td><td>Shared API client hardcoded <code>Content-Type: application/json</code> even for <code>FormData</code>.</td><td>Delete <code>Content-Type</code> whenever <code>body instanceof FormData</code> so the browser generates <code>multipart/form-data; boundary=...</code>.</td></tr>
    <tr><td><strong>Booking time shifts by 7 hours</strong> (e.g. 18:00 saves as 18:00Z &rarr; displays 01:00 next day, or DB 11:00Z displays as 11:00)</td><td>Outbound payload sent a naive string without <code>+07:00</code>, or inbound UI displayed raw UTC without converting to <code>Asia/Ho_Chi_Minh</code>.</td><td>Convert local VN input with explicit <code>+07:00</code> to ISO UTC (<code>Z</code>) before posting, and format UTC timestamps back to GMT+7 on display.</td></tr>
    <tr><td><strong>Random logouts after token expiry or Wi-Fi hiccup</strong></td><td>Parallel 401s fired multiple refresh calls (breaking rotation) or a <code>500</code>/network error during refresh triggered forced logout.</td><td>Lock concurrent 401s behind one <code>inflightRefresh</code> Promise and call <code>onUnauthorized()</code> only on refresh <code>401</code>/<code>403</code>.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>ProtectedRoute</code> as real security, kicking F5 users to <code>/login</code>, and redirecting <code>403</code> back to <code>/login</code>.</strong> Three mistakes ruin almost every Iteration 2 demo. First, hiding a route in React Router is only <em>user experience (UX)</em> — anyone can call <code>DELETE /api/v1/courts/crt-01</code> directly via <code>curl</code>, so Express middleware (<code>requireAuth</code>, <code>requireRole</code>, Anti-IDOR from Lab 3) must always enforce real security. Second, on browser refresh (F5), RAM state resets to <code>user = null</code> while <code>/auth/refresh</code> is still in flight; if <code>ProtectedRoute</code> checks <code>if (!user)</code> before checking <code>authStatus === 'loading'</code>, every F5 kicks the user to <code>/login</code>. Third, if a logged-in <code>PLAYER</code> visits <code>/admin/courts</code> and gets redirected to <code>/login</code> (which immediately redirects logged-in users away), you create a confusing redirect ping-pong instead of showing a clean <code>403 Forbidden</code> screen.</p></div>

<h3>3. Starter code &amp; running the auditor to see all 14 red failures locally</h3>
<p>Below is Team G07's buggy starter module (<code>chay/wdp301-d4-4-lab/frontend.loi.mjs</code>) and the runner (<code>01-kiem-toan-ban-loi.mjs</code>). Every bug inside mirrors a mistake student teams actually submit right before On-going Assessment 2. Read the code carefully and predict which of the 14 checks each bug will trigger:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d4-4-lab/frontend.loi.mjs (Starter code with 14 intentional defects)</span>

export const architectureManifest = {
  <span class="tok-comment">// BUG 1: Cross-feature import &amp; common component importing from features/</span>
  imports: [
    { from: 'features/bookings/BookingPage.jsx', to: 'features/courts/CourtCard.jsx' },
    { from: 'components/common/DataTable.jsx', to: 'features/bookings/bookingApi.js' },
  ],
  sharedComponents: ['DataTable', 'FormField'], <span class="tok-comment">// Missing PaginationBar, ConfirmModal, AsyncStateView</span>
  <span class="tok-comment">// BUG 6: Loads bootstrap.bundle.min.js alongside React + missing --bs-btn-bg + no ESLint/Prettier</span>
  themeConfig: {
    uiLibrary: 'react-bootstrap',
    loadsBootstrapJsBundle: true,
    cssTokens: ['--bs-primary'],
    hasEslintFlatConfig: false,
    hasPrettierCheckScript: false,
  },
};

<span class="tok-comment">// BUG 2: Duplicate /courts, missing SCR-06 (/staff/bookings), SYS-403 (/forbidden), SYS-404 (*), admin leaked into PLAYER menu</span>
export const routeTree = [
  {
    layout: 'PublicLayout',
    children: [
      { path: '/courts', screenId: 'SCR-01', component: 'CourtsPage', access: 'public', navLabel: 'Danh sach san', navRoles: ['GUEST', 'PLAYER', 'STAFF', 'ADMIN'] },
      { path: '/courts', screenId: 'SCR-01-DUP', component: 'CourtsPromoPage', access: 'public' },
    ],
  },
  {
    layout: 'AuthLayout',
    children: [
      { path: '/login', screenId: 'SCR-02', component: 'LoginPage', access: 'guestOnly' },
      { path: '/register', screenId: 'SCR-02', component: 'RegisterPage', access: 'guestOnly' },
    ],
  },
  {
    layout: 'DashboardLayout',
    children: [
      { path: '/courts/:id/book', screenId: 'SCR-03', component: 'BookCourtPage', access: 'protected', allowedRoles: ['PLAYER'] },
      { path: '/my-bookings', screenId: 'SCR-04', component: 'MyBookingsPage', access: 'protected', allowedRoles: ['PLAYER'], navLabel: 'Lich cua toi', navRoles: ['PLAYER'] },
      { path: '/admin/courts', screenId: 'SCR-05', component: 'AdminCourtsPage', access: 'protected', allowedRoles: ['ADMIN'], navLabel: 'Quan tri san', navRoles: ['ADMIN', 'PLAYER'] },
    ],
  },
];

<span class="tok-comment">// BUG 5: No Open Redirect filtering!</span>
export function sanitizeNextPath(rawNext, fallback = '/courts') {
  return rawNext || fallback;
}

export function flattenRoutes(tree) {
  return tree.flatMap((group) =&gt; group.children.map((r) =&gt; ({ ...r, layout: group.layout })));
}

<span class="tok-comment">// BUG 3 &amp; 4: F5 (loading) kicks to /login; wrong role redirects to /login instead of /forbidden</span>
export function evaluateRouteAccess({ routes, fullPath, user, authStatus = 'ready' }) {
  const pathname = fullPath.split('?')[0];
  const matched = routes.find((r) =&gt; {
    if (r.path === pathname) return true;
    const pSegs = r.path.split('/');
    const uSegs = pathname.split('/');
    if (pSegs.length !== uSegs.length) return false;
    return pSegs.every((seg, i) =&gt; seg.startsWith(':') || seg === uSegs[i]);
  });

  if (!matched) return { decision: 'ALLOW', screenId: 'BLANK', component: 'EmptyDiv' };
  if (matched.access === 'public' || matched.access === 'guestOnly') {
    return { decision: 'ALLOW', screenId: matched.screenId, component: matched.component };
  }
  if (!user) {
    return { decision: 'REDIRECT', to: &#96;/login?next=&#36;{encodeURIComponent(sanitizeNextPath(fullPath))}&#96; };
  }
  if (!matched.allowedRoles.includes(user.role)) {
    return { decision: 'REDIRECT', to: '/login' };
  }
  return { decision: 'ALLOW', screenId: matched.screenId, component: matched.component };
}

export function getNavItemsForRole(tree, role) {
  return flattenRoutes(tree)
    .filter((r) =&gt; r.navLabel &amp;&amp; Array.isArray(r.navRoles) &amp;&amp; r.navRoles.includes(role))
    .map((r) =&gt; ({ label: r.navLabel, to: r.path }));
}

<span class="tok-comment">// BUG 7, 8, 9, 14: Hardcoded baseURL, missing credentials:'include', no single-flight lock, forces JSON on FormData</span>
export function createApiClient({ baseURL, getAccessToken, setAccessToken, onUnauthorized = () =&gt; {}, fetchImpl = globalThis.fetch }) {
  const effectiveBase = 'http://localhost:3000/api/v1';

  async function request(path, options = {}) {
    const { method = 'GET', body, headers = {} } = options;
    const finalHeaders = { Accept: 'application/json', 'Content-Type': 'application/json', ...headers };
    const token = getAccessToken();
    if (token) finalHeaders.Authorization = &#96;Bearer &#36;{token}&#96;;

    const res = await fetchImpl(&#96;&#36;{effectiveBase}&#36;{path}&#96;, {
      method,
      headers: finalHeaders,
      body: body !== undefined ? (typeof FormData !== 'undefined' &amp;&amp; body instanceof FormData ? body : JSON.stringify(body)) : undefined,
    });

    const payload = await res.json().catch(() =&gt; null);
    if (res.ok) return payload;

    if (res.status === 401) {
      const refRes = await fetchImpl(&#96;&#36;{effectiveBase}/auth/refresh&#96;, { method: 'POST' });
      const refPayload = await refRes.json().catch(() =&gt; null);
      if (refRes.ok &amp;&amp; refPayload?.data?.accessToken) {
        setAccessToken(refPayload.data.accessToken);
        return request(path, options);
      }
      onUnauthorized('SESSION_EXPIRED');
    }

    const err = new Error(payload?.error?.message || 'Request failed');
    err.status = res.status;
    err.code = payload?.error?.code || &#96;HTTP_&#36;{res.status}&#96;;
    err.details = payload?.error?.details || [];
    throw err;
  }

  return {
    effectiveBase,
    usesCredentialsInclude: false,
    request,
    get: (p, o) =&gt; request(p, { ...o, method: 'GET' }),
    post: (p, b, o) =&gt; request(p, { ...o, method: 'POST', body: b }),
  };
}

<span class="tok-comment">// BUG 10, 11, 12, 13: Incomplete UI states, no AbortController, naive timezone string, raw error string</span>
export function resolveScreenState({ isLoading, error, items = [] }) {
  if (isLoading) return { view: 'loading', showSkeleton: true, isRefetching: false };
  if (error) return { view: 'error', message: String(error), canRetry: false };
  if (items.length === 0) return { view: 'empty', emptyKind: 'generic' };
  return { view: 'success', items, isRefetching: false };
}

export function createFilteredListLoader(fetcher) {
  let latestItems = [];
  return {
    async search(query) {
      const items = await fetcher(query, { signal: undefined });
      latestItems = items;
      return latestItems;
    },
    getItems() { return latestItems; },
  };
}

export function vnDateTimeToUtcIso(dateStr, timeStr) { return &#96;&#36;{dateStr} &#36;{timeStr}&#96;; }
export function validateBookingForm() { return { valid: true, fieldErrors: {} }; }
export function mapApiErrorToUi(err) {
  return { bannerMessage: String(err), fieldErrors: {}, shouldHighlightSlot: false };
}</code></pre>

<p>Now run the automated 14-point auditor against the starter code:</p>
<pre><code class="language-bash">node chay/wdp301-d4-4-lab/01-kiem-toan-ban-loi.mjs</code></pre>

<div class="out">=== KIEM TOAN CHUONG 4 — BAN KHOI DAU (CON LOI) ===
Du an: G07 — CourtBook | Iteration 1-2 (B11-B30) — Front End React SPA &amp; Tich hop FE-BE
Tong so kiem tra: 14 | Dat: 0 | Loi nang: 14

--- CHI TIET 14 HANG MUC KIEM TOAN ---
  1. [FAIL] [4.2-ARCH-DEPS] Vi pham kien truc (violations=[cross-feature bookings-&gt;courts, common-&gt;features (components/common/DataTable.jsx)], thieuShared=[PaginationBar, ConfirmModal, AsyncStateView]).
  2. [FAIL] [4.2-ROUTE-COVERAGE] Loi cay route/menu (dup=[/courts], thieu=[SCR-06, SYS-403, SYS-404], loAdminMenu=true).
  3. [FAIL] [4.2-PROTECTED-F5] F5/Guest guard sai (f5=REDIRECT-&gt;/login?next=%2Fmy-bookings%3Fstatus%3DCONFIRMED, guest=REDIRECT-&gt;/login?next=%2Fmy-bookings%3Fstatus%3DCONFIRMED).
  4. [FAIL] [4.2-ROLE-403] Sai phan quyen route (admin=REDIRECT:/login, login=ALLOW:undefined, 404=ALLOW).
  5. [FAIL] [4.2-OPEN-REDIRECT] Lo hong Open Redirect (https-&gt;https://evil.example/phish, //-&gt;//evil.example/steal, /&#92;-&gt;/&#92;evil.example, js-&gt;javascript:alert(1), tab-&gt;/&#92;t/evil.example).
  6. [FAIL] [4.2-THEME-BOOTSTRAP] Cau hinh UI/Lint sai (bundleJs=true, btnToken=false, eslint=false, prettier=false).
  7. [FAIL] [4.3-BASEURL-ENV] Hardcode baseURL (http://localhost:3000/api/v1) hoac thieu credentials: 'include' (false).
  8. [FAIL] [4.3-SINGLE-FLIGHT-401] 3 request 401 song song that bai: TOKEN_EXPIRED (refreshCalls=3).
  9. [FAIL] [4.3-NO-INFINITE-LOOP] Loi xu ly phien het han (badLoginRefresh=1, refreshCalls=3, logoutEvents=3, tokenCleared=false, keptOn500=false).
  10. [FAIL] [4.3-FOUR-STATES] Thieu trang thai UI (refetchView=loading, isRefetching=false, canRetry=false, emptyKind=generic).
  11. [FAIL] [4.3-RACE-CONDITION] Loi race condition: response cu ghi de thanh 'San A'.
  12. [FAIL] [4.3-FORM-TIMEZONE] Loi form/mui gio (badValid=true, utcIso='2026-12-10 18:00').
  13. [FAIL] [4.3-ERROR-MAPPING] Anh xa 422/409 chua dung (f422=0, highlight409=false).
  14. [FAIL] [4.3-INTEGRATION-CORS-CT] Loi tich hop FormData/CORS: INVALID_JSON_BODY

KET QUA: KHONG DAT (FAIL — phai sua het loi nang truoc khi nop Moc 4)</div>

<p>Notice Check #14: because the starter API client forced <code>Content-Type: application/json</code> even when sending a <code>FormData</code> upload, Express's <code>express.json()</code> middleware tried to parse multipart text as JSON and immediately rejected the request with <code>400 INVALID_JSON_BODY</code>! On your own machine with Node 22 LTS, you can also run the standalone HTTP test (<code>audit-local.mjs</code>, which opens a real Express 5 socket on <code>127.0.0.1:0</code> and calls native <code>fetch</code> — no helper tool required):</p>
<pre><code class="language-bash"><span class="tok-comment"># Run directly on your own laptop (Node 22 LTS) against starter vs fixed module</span>
node chay/wdp301-d4-4-lab/audit-local.mjs chay/wdp301-d4-4-lab/frontend.loi.mjs
node chay/wdp301-d4-4-lab/audit-local.mjs chay/wdp301-d4-4-lab/frontend.chuan.mjs</code></pre>

<p><strong>Why are these starter files pure JavaScript instead of JSX?</strong> Isolating routing decisions (<code>evaluateRouteAccess</code>), API refresh locking (<code>createApiClient</code>), and screen-state transitions (<code>resolveScreenState</code>, <code>createFilteredListLoader</code>) into pure JS modules lets Node.js verify all 14 rules against live Express 5 in under a second — and keeps your real React components tiny. In the Reference Solution below, you will also see the two ~15-line React JSX wrappers (<code>ProtectedRoute.jsx</code> and <code>CourtsPage.jsx</code>) that plug these pure functions straight into <code>&lt;Navigate&gt;</code>, <code>&lt;Outlet&gt;</code>, and <code>useEffect</code> cleanup.</p>

<div class="callout danger"><p><strong>Attacker's perspective — How these front-end defects get exploited in real apps:</strong></p>
<ul>
  <li><strong>Open Redirect phishing &amp; tab-bypass tricks (Check #5):</strong> An attacker sends a legitimate-looking link <code>https://courtbook.fpt.edu.vn/login?next=//evil.example/fake-login</code> — or sneaks a control character inside <code>/&#92;t/evil.example</code>. Because browsers strip ASCII tab/control characters during URL parsing, <code>/&#92;t/evil.example</code> silently becomes <code>//evil.example</code>, redirecting the logged-in student straight to a phishing clone! Defense: accept only relative paths starting with a single <code>/</code> (not <code>//</code>) and reject every ASCII control character plus any backslash anywhere via <code>/[&#92;u0000-&#92;u001f&#92;u007f&#92;&#92;]/</code>.</li>
  <li><strong>Bypassing client-side guards &amp; form validation (Checks #4 &amp; #12):</strong> A student thinks "I hid the Admin button and validated <code>durationMinutes</code> in React, so nobody can hack it." An attacker opens DevTools or runs <code>curl</code> directly against Express, skipping React completely. Defense: client validation and <code>ProtectedRoute</code> are for UX; Express middleware (<code>requireRole</code>, Anti-IDOR, schema validation) is the non-negotiable security gate.</li>
  <li><strong>Token theft via XSS &amp; Refresh Race Storms (Checks #7 &amp; #8):</strong> Storing refresh tokens in <code>localStorage</code> lets any injected XSS script steal a 7-day session in one line (<code>localStorage.getItem('refreshToken')</code>). Keeping refresh tokens in an <code>HttpOnly</code> cookie (sent automatically via <code>credentials: 'include'</code>) and access tokens in RAM — paired with a single-flight refresh lock — cuts both XSS exposure and accidental refresh token reuse revocations.</li>
</ul></div>

<h3>4. Three-tier hints — open the next tier only when stuck</h3>
<p>Try fixing <code>frontend.loi.mjs</code> on your own first. Read Tier 1 if you need direction; only look at Tier 2 and Tier 3 when you have been stuck on a specific failing check for more than 10 minutes.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 &middot; Direction</span><span class="lz-v">Split your work cleanly into 3 modules matching CQ4.3: (1) <code>routes</code> (manifest + route tree + guard + menu), (2) <code>apiClient</code> (single-flight refresh + FormData header handling), and (3) <code>screenState</code> (4 UI states + <code>AbortController</code> + form/timezone/error mapping). Fix Checks 1–6 first so routing is rock-solid before touching network code.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 &middot; Pinpoint Traps</span><span class="lz-v"><strong>Check 3, 4 &amp; 5:</strong> Check <code>authStatus === 'loading'</code> BEFORE checking <code>if (!user)</code>; return <code>{ decision: 'FORBIDDEN', to: '/forbidden' }</code> when role mismatches; check <code>if (user)</code> inside <code>guestOnly</code>; reject control chars &amp; backslashes anywhere with <code>/[&#92;u0000-&#92;u001f&#92;u007f&#92;&#92;]/</code> so <code>/&#92;t/evil.example</code> cannot slip through.<br><strong>Check 8 &amp; 9:</strong> Hold a closure variable <code>let inflightRefresh = null</code> and clear it in <code>finally</code>. Skip refresh whenever <code>path === '/auth/login'</code> or <code>path === '/auth/refresh'</code> or <code>_retry === true</code>. Inside the single-flight <code>catch</code> block, clear the token and call <code>onUnauthorized()</code> ONLY when <code>refreshErr?.status === 401 || refreshErr?.status === 403</code> — for network/<code>5xx</code> errors, keep the session intact and re-throw so the UI shows "Retry".<br><strong>Check 12:</strong> JavaScript silently turns <code>new Date('2026-02-30T18:00:00+07:00')</code> into March 2! Re-check the Vietnam calendar date after parsing to catch invalid days.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 &middot; Near Solution</span><span class="lz-v"><strong>Check 11:</strong> Keep both <code>activeController.abort()</code> and <code>const mySeq = ++seq</code>; after <code>await fetcher(query, { signal })</code>, ignore the result if <code>controller.signal.aborted || mySeq !== seq</code>.<br><strong>Check 14:</strong> Only set <code>finalHeaders['Content-Type'] = 'application/json'</code> when <code>!(body instanceof FormData)</code>; if <code>body instanceof FormData</code>, delete any <code>Content-Type</code> header so the browser/fetch runtime generates the multipart boundary automatically.</span></div>
</div>

<h3>5. Grading rubric (10-point scale) — self-grade like your lecturer</h3>
<p>Before opening the reference solution or pushing your Milestone 4 tag, score your own work honestly using this 10-point rubric. Remember: this is a self-assessment rubric for Lab 4; your lecturer determines the official On-going Assessment rubric and LOC conversion table for your class.</p>

<table>
  <thead>
    <tr><th>Criterion (FLM Link)</th><th>Weight</th><th>Full Credit</th><th>Partial Credit</th><th>Unsatisfactory</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Modular architecture, React-Bootstrap tokens &amp; lint</strong><br>(Checks 1, 6 &middot; CQ4.1, CQ4.3)</td><td><strong>2.0</strong></td><td>Zero cross-feature or reverse imports; all 5 shared components registered; no <code>bootstrap.bundle.min.js</code>; <code>--bs-primary</code> + <code>--bs-btn-bg</code> defined; ESLint Flat Config + Prettier check pass.</td><td>Folder structure exists, but 1–2 cross-feature imports remain or Bootstrap 5.3 button tokens / Prettier check are missing.</td><td>All files dumped in one folder, raw <code>bootstrap.bundle.min.js</code> imported, or lint fails.</td></tr>
    <tr><td><strong>2. Multi-role routing, F5 guard, 403/404 &amp; Open Redirect</strong><br>(Checks 2, 3, 4, 5 &middot; CQ4.3)</td><td><strong>2.0</strong></td><td>All screens <code>SCR-01..06</code> + <code>SYS-403</code>/<code>SYS-404</code> covered with 0 duplicate paths; single-source role menu; F5 waits cleanly; wrong role shows <code>403</code>; all 5 Open Redirect vectors (including <code>/&#92;t/evil</code>) blocked.</td><td>Protected routes work for basic logins, but F5 kicks to <code>/login</code>, wrong role redirects to <code>/login</code>, or <code>//evil.example</code> / <code>/&#92;t/evil</code> bypasses <code>?next=</code>.</td><td>No role-based route guard, missing <code>403</code>/<code>404</code> pages, or menu leaks admin links to regular users.</td></tr>
    <tr><td><strong>3. Shared API client &amp; single-flight 401 refresh</strong><br>(Checks 7, 8, 9 &middot; CQ6.1)</td><td><strong>2.5</strong></td><td>Env <code>baseURL</code> + <code>credentials: 'include'</code>; 3 parallel 401s trigger exactly 1 refresh and all 3 recover; revoked refresh (<code>401</code>/<code>403</code>) triggers 0 loops &amp; 1 logout while <code>5xx</code>/network errors keep the session for Retry; login 401 never refreshes.</td><td>API client attaches Bearer token and refreshes 1 sequential request, but parallel 401s trigger multiple refreshes or transient <code>500</code> errors log users out unfairly.</td><td>Raw <code>fetch</code>/<code>axios</code> scattered across pages, hardcoded localhost URL, or infinite 401 refresh loop.</td></tr>
    <tr><td><strong>4. Four screen states, race guard &amp; 2-layer forms</strong><br>(Checks 10, 11, 12, 13 &middot; CQ6.1)</td><td><strong>2.0</strong></td><td>All 4 states + background <code>isRefetching</code> + <code>empty-filtered</code> vs <code>empty-initial</code>; stale search responses discarded; client validation + GMT+7&rarr;UTC verified; <code>422</code> field errors &amp; <code>409</code> slot conflict banner mapped cleanly.</td><td>Basic loading/error shown and form submits, but stale search overwrites results, timezone drifts by 7 hours, or <code>409</code> displays a generic toast.</td><td>Blank white screen on error/empty, no client validation, or unhandled <code>409</code>/<code>422</code> crashes UI.</td></tr>
    <tr><td><strong>5. FE–BE integration (CORS, FormData) &amp; Milestone 4 dossier</strong><br>(Check 14 &middot; CQ7.3, CLO4/5)</td><td><strong>1.5</strong></td><td>CORS whitelist + <code>Access-Control-Allow-Credentials: true</code> verified; <code>FormData</code> upload preserves multipart boundary; Milestone 4 dossier complete for your own topic with GitLab MRs, tag <code>m4-frontend-iter2-v1.0</code>, and every teammate's vertical slice.</td><td>Audit passes on G07 sample, but Milestone 4 dossier or team topic evidence is incomplete.</td><td><code>FormData</code> breaks with <code>400</code>/<code>500</code>, CORS reflects every Origin (<code>origin: true</code>) with credentials or lacks an origin whitelist, or no evidence for own topic.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forcing <code>Content-Type: application/json</code> on <code>FormData</code>, parsing dates without an explicit timezone offset, and loading <code>bootstrap.bundle.min.js</code> in React.</strong> Three subtle bugs waste hours on demo eve. First, setting a default <code>'Content-Type': 'application/json'</code> on your shared API client breaks every file upload because the browser cannot append its automatic <code>multipart/form-data; boundary=...</code> header. Second, <code>new Date('2026-12-10T18:00')</code> without an offset is interpreted in the local timezone of whichever machine executes it (a user's browser in another timezone, or a UTC server if you send a naive string like <code>'2026-12-10 18:00'</code> for the backend to parse). To stay accurate everywhere, always attach an explicit <code>+07:00</code> offset before calling <code>.toISOString()</code> and send strict ISO UTC (<code>Z</code>), then format UTC back to Vietnam time on display. Third, importing <code>bootstrap.bundle.min.js</code> lets Bootstrap's vanilla JS mutate modals and dropdowns directly in the real DOM behind React's back — always use <code>react-bootstrap</code> components with Bootstrap CSS only.</p></div>

<h3>6. 🛠 Project Milestone 4: Complete Iteration 1–2 Front End for your own topic</h3>
<p>Now transfer everything you verified on CourtBook G07 into the <strong>course-long project you registered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a></strong> (connecting directly to your secured Express 5 API from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Project Milestone 3</a>). The table below maps Milestone 4 across all 6 suggested topics and the self-chosen option #7:</p>

<table>
  <thead>
    <tr><th>#</th><th>Your Registered Topic (Lesson 0.7)</th><th>Multi-Role Layouts &amp; Guards (Lesson 4.2)</th><th>Shared Components &amp; 4 States (Lessons 4.2–4.3)</th><th>Critical Form + <code>409</code>/<code>422</code> Integration (Lesson 4.3)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td><strong>Clinic Appointment Booking</strong> <em>(teaching sample)</em></td><td><code>PublicLayout</code> (<code>/doctors</code>), <code>AuthLayout</code>, <code>DashboardLayout</code> for <code>PATIENT</code>, <code>RECEPTIONIST</code>, <code>DOCTOR</code>, <code>ADMIN</code> + <code>/forbidden</code>.</td><td><code>DataTable</code> + <code>PaginationBar</code> on doctor &amp; appointment lists; <code>AsyncStateView</code> + <code>AbortController</code> on specialty filter.</td><td>Booking form converts GMT+7&rarr;UTC, maps <code>422</code> field errors &amp; <code>409 SLOT_CONFLICT</code> to slot picker highlight.</td></tr>
    <tr><td><strong>2</strong></td><td><strong>Event Ticketing Platform</strong></td><td>Public event catalog; protected checkout for <code>BUYER</code>; event manager workspace for <code>ORGANIZER</code>; <code>ADMIN</code> moderation.</td><td><code>AsyncStateView</code> with distinct <code>empty-filtered</code> on date/city filters; <code>ConfirmModal</code> before order cancellation.</td><td>Seat/ticket purchase form blocks double-submit (<code>isSubmitting</code>) and maps <code>409 OUT_OF_STOCK</code> cleanly + poster <code>FormData</code> upload.</td></tr>
    <tr><td><strong>3</strong></td><td><strong>Homestay Booking System</strong></td><td>Public listing search; <code>GUEST</code> reservation history; <code>HOST</code> listing &amp; approval dashboard; <code>ADMIN</code> overview.</td><td>URL query state (<code>useSearchParams</code>) keeps check-in/check-out filters across F5; background <code>isRefetching</code> on page change.</td><td>Check-in/check-out date validation + GMT+7 normalization + <code>409 DATE_OVERLAP</code> banner + room photo <code>FormData</code> upload.</td></tr>
    <tr><td><strong>4</strong></td><td><strong>Internal Helpdesk / Ticketing</strong></td><td><code>REQUESTER</code> ticket portal; <code>AGENT</code> assignment queue; <code>ADMIN</code> SLA &amp; category management + <code>SYS-403</code>/<code>SYS-404</code>.</td><td><code>DataTable</code> with status/priority URL filters; <code>AbortController</code> on live ticket search; <code>ConfirmModal</code> on ticket close.</td><td>Create-ticket form maps <code>422</code> validation errors + attaches screenshot via <code>FormData</code> without forcing JSON header.</td></tr>
    <tr><td><strong>5</strong></td><td><strong>Mini E-Commerce Store</strong></td><td>Public storefront &amp; product detail; <code>CUSTOMER</code> cart &amp; orders; <code>STAFF</code> order fulfillment; <code>ADMIN</code> catalog.</td><td>Shared <code>PaginationBar</code> synced to URL <code>?page=</code>; <code>AsyncStateView</code> separating empty cart vs empty search results.</td><td>Checkout form prevents double click, maps <code>409 INSUFFICIENT_STOCK</code> &amp; <code>422</code> address errors + product image upload.</td></tr>
    <tr><td><strong>6</strong></td><td><strong>Online Learning &amp; Quiz Platform</strong></td><td>Public course catalog; <code>LEARNER</code> lesson player &amp; attempts; <code>INSTRUCTOR</code> course/quiz editor; <code>ADMIN</code> portal.</td><td><code>DataTable</code> for learner scores; <code>ConfirmModal</code> before quiz submit; <code>isRefetching</code> keeps table steady while filtering.</td><td>Quiz submission &amp; course form validate client-side, map <code>422</code> &amp; <code>409 ALREADY_SUBMITTED</code> + cover image <code>FormData</code> upload.</td></tr>
    <tr><td><strong>7</strong></td><td><strong>Self-chosen topic</strong></td><td>At least 3 layouts (<code>Public</code>, <code>Auth</code>, <code>Dashboard</code>), &ge; 2 roles with <code>ProtectedRoute</code> + <code>/forbidden</code> + <code>*</code> + Open Redirect filter.</td><td>At least 4 shared components reused across &ge; 3 screens + <code>AsyncStateView</code> with <code>AbortController</code> on your main list.</td><td>1 core form with client+server <code>422</code> mapping, 1 business conflict <code>409</code> handled gracefully, and single-flight 401 refresh verified.</td></tr>
  </tbody>
</table>

<p>To keep state clean across your whole team (CQ6.1), place every piece of front-end state in exactly one of these 4 layers:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Local UI State</span><span class="lz-v">Modal open/close, active tab, form input draft &rarr; keep inside the component with <code>useState</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. URL State</span><span class="lz-v">Search query <code>?q=</code>, status filter, <code>?page=2</code>, sort order &rarr; store in <code>useSearchParams</code> so F5 and shared links preserve the exact view.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Shared Client State</span><span class="lz-v">Authenticated user profile, RAM access token, <code>authStatus</code> (<code>loading</code>/<code>ready</code>), toast queue &rarr; <code>AuthContext</code> (or Redux Toolkit / Zustand if complex).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Server State</span><span class="lz-v">Lists and detail records fetched from Express (<code>courts</code>, <code>bookings</code>, <code>notifications</code>) &rarr; TanStack Query (or RTK Query) for caching, background <code>isRefetching</code>, and invalidation after mutations.</span></div>
</div>

<p>Here are the <strong>5 concrete deliverables</strong> to submit on GitLab + OneDrive for Project Milestone 4:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Feature-structured <code>client/</code> repo + ESLint/Prettier green</div><div class="lz-nsub">One-way dependencies (<code>app</code> &rarr; <code>features</code> &rarr; <code>components/common</code> &rarr; <code>lib</code>), React-Bootstrap <code>theme.css</code> tokens, <code>.env.example</code> with <code>VITE_API_BASE_URL</code>, zero lint/format errors.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Single-source Route Config + Role Guards + 403/404</div><div class="lz-nsub">Nested layouts covering every Iteration 1–2 screen in your SRS, F5-safe <code>ProtectedRoute</code>, <code>GuestOnlyRoute</code>, <code>sanitizeNextPath()</code>, and role-driven sidebar menu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Shared API Client + Live FE–BE Vertical Slices</div><div class="lz-nsub">Single Axios/Fetch instance with <code>credentials: 'include'</code> / <code>withCredentials: true</code>, single-flight 401 refresh, and at least 2 working end-to-end flows (list with search/pagination + create/update form handling <code>201</code>, <code>422</code>, <code>409</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Updated SDS Front End Section &amp; Integration Table on OneDrive</div><div class="lz-nsub">Screen &times; Route &times; Layout &times; Role &times; 4-State Matrix and audit evidence log placed in the <code>02_SDS/</code> and <code>03_Logs/</code> folders you set up in Lesson 1.3 — with content following the templates your lecturer distributes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">GitLab MRs, Tag <code>m4-frontend-iter2-v1.0</code> &amp; Fair LOC Split</div><div class="lz-nsub">Every screen/component merged via GitLab MR referencing its Issue (<code>Closes #...</code>); every member owns real vertical-slice code toward the 180 rated LOC/iteration target (ask your lecturer for the class LOC conversion rubric).</div></div></div>
</div>

<ul>
  <li><strong>Team Mode (4–6 students per FLM):</strong> Assign 1 Front-End Lead to land the shared shell first (<code>theme.css</code>, <code>AppRoutes</code>, <code>ProtectedRoute</code>, <code>apiClient</code>, and the 5 <code>components/common/*</code>) on Day 1–2, then every teammate branches from <code>main</code>/<code>develop</code> to build their own feature folder (e.g., <code>features/courts</code>, <code>features/bookings</code>, <code>features/staff</code>, <code>features/admin</code>) so nobody overwrites each other's files.</li>
  <li><strong>Solo Mode (self-studying alone):</strong> Wear hats in order — Day 1 Architect (folder tree, theme tokens, ESLint/Prettier), Day 2 Routing &amp; Auth Engineer (<code>routeConfig</code>, <code>ProtectedRoute</code>, <code>apiClient</code>), Day 3–4 Feature Dev (2 vertical slices connected to your Lab 3 backend), Day 5 QA Reviewer (run your audit script + test F5, 403, 409, 422 in Chrome DevTools Network tab). See <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project: Run a 5-Role Software Project like a Company</a> for the full solo rhythm.</li>
</ul>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 4 checklist)</strong></p>
<ul>
  <li>Your Chapter 4 audit for Team G07 passes <strong>14/14 <code>[PASS]</code></strong> and the 9-step FE–BE walkthrough runs green.</li>
  <li>Your own project's React app runs against your Lab 3 Express backend: pressing F5 on a protected page keeps the URL, a wrong role lands on <code>/forbidden</code>, 3 parallel requests with an expired access token call <code>/auth/refresh</code> once, and submitting invalid/duplicate data renders clear <code>422</code> field errors and <code>409</code> banners without crashing.</li>
  <li><code>npm run lint</code> and <code>npm run format:check</code> pass with 0 errors, Milestone 4 dossier is uploaded to OneDrive, and commit/tag <code>m4-frontend-iter2-v1.0</code> is pushed to your team's GitLab repository.</li>
</ul></div>

<h3>7. 🎯 Quick pre-submission check: 4 questions lecturers love to ask</h3>
<p>During your 45-minute team review, lecturers often pick one student at random and test whether they truly understand the front end they merged. Practice answering these 4 questions drawn directly from <strong>CQ4.1</strong>, <strong>CQ4.3</strong>, <strong>CQ6.1</strong>, and <strong>CQ7.3</strong>:</p>

<ol>
  <li><strong>Question 1 (CQ4.1 — UI consistency &amp; shared components): "Your team has 5 people coding 6 screens. How do you guarantee the tables, forms, and buttons look identical and don't duplicate code?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "We standardized on React-Bootstrap with one shared <code>styles/theme.css</code> overriding Bootstrap 5.3 CSS variables (<code>--bs-primary</code> and <code>.btn-primary --bs-btn-bg</code>) and never load <code>bootstrap.bundle.min.js</code>. Before anyone coded feature screens, we shipped 5 domain-agnostic components in <code>components/common/</code> — <code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, <code>ConfirmModal</code>, and <code>AsyncStateView</code> — so every teammate reuses the same pagination contract (<code>{ data, meta }</code>) and error UI."</li>
      <li><strong>Weak answer:</strong> "Everyone installed Bootstrap and tried to pick similar blue colors, and we copied the table JSX from Screen 1 into Screens 4, 5, and 6."</li>
      <li><strong>Why it matters:</strong> Copy-pasting JSX across screens inflates raw lines without adding real quality and breaks visual consistency — violating both CQ4.1 and the rated-LOC quality principle.</li>
    </ul>
  </li>
  <li><strong>Question 2 (CQ4.3 — Architecture &amp; ProtectedRoute F5 behavior): "When I press F5 on <code>/my-bookings</code>, why does your app NOT flash <code>/login</code>, and why does a <code>PLAYER</code> visiting <code>/admin/courts</code> see <code>/forbidden</code> instead of <code>/login</code>?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "Because our access token lives in RAM, pressing F5 starts with <code>authStatus = 'loading'</code> while the app calls <code>POST /api/v1/auth/refresh</code> using the <code>HttpOnly</code> cookie. <code>ProtectedRoute</code> checks <code>authStatus === 'loading'</code> first and renders <code>FullPageSpinner</code> until the session check finishes. Once ready, an unauthenticated visitor redirects to <code>/login?next=...</code> (filtered by <code>sanitizeNextPath</code> against Open Redirect), whereas an authenticated user with the wrong role is routed to <code>/forbidden</code> (403) because they are already logged in — only lacking role permission. And the backend enforces the real security check anyway."</li>
      <li><strong>Weak answer:</strong> "We stored the user object in <code>localStorage</code> so F5 works, and if the role is wrong we just kick them back to <code>/login</code> to sign in again."</li>
      <li><strong>Why it matters:</strong> Trusting <code>localStorage</code> for auth state breaks when sessions are revoked and exposes tokens to XSS, while kicking 403 users to <code>/login</code> causes confusing redirect loops.</li>
    </ul>
  </li>
  <li><strong>Question 3 (CQ6.1 — Single-flight 401 refresh &amp; 4 screen states): "When the dashboard loads <code>/courts</code>, <code>/bookings</code>, and <code>/notifications</code> at the same instant and the access token has just expired, how many times does your front end call <code>/auth/refresh</code>?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "Exactly once. Inside our shared <code>apiClient</code>, the first 401 starts <code>POST /api/v1/auth/refresh</code> and stores its Promise in a closure variable <code>inflightRefresh</code>. The other two 401 requests detect <code>inflightRefresh</code>, await the same Promise, and all three retry once with <code>_retry: true</code> using the new token. If refresh fails because the session was revoked, <code>onUnauthorized</code> fires only once so the user isn't bombarded with three logout popups. Without this lock, refresh token rotation from Chapter 3 would flag the second parallel call as token reuse and revoke the entire session."</li>
      <li><strong>Weak answer:</strong> "Each API call catches 401 and calls <code>/auth/refresh</code> on its own — it works fine in Postman!"</li>
      <li><strong>Why it matters:</strong> Postman sends one request at a time; a real React SPA fires parallel requests on mount, triggering false-positive reuse detection unless single-flight locking is implemented.</li>
    </ul>
  </li>
  <li><strong>Question 4 (CQ7.3 — FE–BE integration debugging): "During demo, uploading a court photo fails with HTTP 400, booking 18:00 Vietnam time gets saved as 18:00Z and displays as 01:00 the next day (or the DB correctly stores 11:00Z while the UI shows 11:00), and <code>/auth/refresh</code> throws a CORS error even when the server logs 200. Where do you look first in Chrome DevTools?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "Open the Network tab and inspect both Request and Response details. For the upload 400, check Request Headers to see if <code>apiClient</code> accidentally forced <code>Content-Type: application/json</code> instead of letting the browser send <code>multipart/form-data; boundary=...</code>. For the 7-hour shift, inspect both directions: first check the outbound Request Payload to see if the front end sent a naive string like <code>2026-12-10 18:00</code> (which a UTC server stores as <code>18:00Z</code> &rarr; <code>01:00</code> next day in GMT+7) instead of ISO UTC <code>2026-12-10T11:00:00.000Z</code>; second, if the DB/API already returns <code>11:00Z</code> (which is right for 18:00 VN), check whether the UI display formatter forgot to convert UTC &rarr; <code>Asia/Ho_Chi_Minh</code> (GMT+7). For the CORS error on a 200 response, check Response Headers for <code>Access-Control-Allow-Credentials: true</code> plus an exact whitelisted <code>Access-Control-Allow-Origin</code> (never <code>*</code>), and verify the refresh cookie's <code>SameSite</code>/<code>Secure</code> flags."</li>
      <li><strong>Weak answer:</strong> "Probably a backend bug — I'll ask the backend teammate to check MongoDB."</li>
      <li><strong>Why it matters:</strong> Reading the Network tab takes 60 seconds and immediately proves whether the contract mismatch is on outbound request headers/payload, inbound UI formatting, or backend CORS/cookie headers — ending FE vs BE finger-pointing.</li>
    </ul>
  </li>
</ol>

<div class="callout warn"><p><strong>Quick situational quiz:</strong> A player types <code>"San A"</code> into the search box and immediately changes it to <code>"San B"</code>. The network delays the first request by 800 ms, while the second request finishes in 90 ms. Without <code>AbortController</code> or a request sequence counter, what ends up displayed on screen?<br>
A. <code>"San B"</code>, because React always keeps the input value and API result synchronized.<br>
B. <code>"San A"</code>, because the older, slower Promise resolves last and overwrites state with stale data.<br>
C. Both lists merged together.<br>
D. An automatic HTTP <code>409 Conflict</code> error from Express.<br>
<strong>Correct answer: B.</strong> Network responses do not guarantee arrival order; calling <code>controller.abort()</code> on cleanup (or using TanStack Query) prevents stale responses from overwriting newer UI state.</p></div>

<div class="note-ct"><p><strong>How companies work &amp; OJT interview angle (STAR):</strong> In real engineering teams — including real web systems like <strong>cuongthai.com</strong> (Next.js/React front end talking to a Node.js + Express + TypeScript backend, tracked with issues and reviews on <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">CT Work</a>) — front-end teams never scatter raw <code>fetch</code> calls across pages. They enforce folder boundaries with ESLint rules, pair a shared API client with automated component tests (see <a href="/courses/testing/learn?lessonSlug=tst-6-1-testing-library">Testing 6.1 — Testing Library</a>), and agree on API error schemas before coding starts. In an <strong>FPT Software OJT interview</strong>, when asked <em>"Tell me about a tough front-end integration bug you fixed in a team project"</em>, answer with <strong>STAR</strong>: <strong>S</strong> (5-person MERN project with JWT refresh rotation), <strong>T</strong> (dashboard kept logging users out randomly right after access token expiry), <strong>A</strong> (reproduced 3 parallel 401s in DevTools Network, implemented a single-flight <code>inflightRefresh</code> lock + <code>_retry</code> flag in our shared API client and verified it with an automated Node integration test), <strong>R</strong> (eliminated random logouts and cut duplicate refresh calls from 3 to 1 during our 45-minute panel demo).</p></div>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your fixes against the table of all 14 repairs and the 3 clean modules below:</p>

<table>
  <thead>
    <tr><th>#</th><th>Check ID</th><th>Defect in <code>frontend.loi.mjs</code></th><th>Fix in Reference Solution</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>4.2-ARCH-DEPS</code></td><td><code>features/bookings</code> imported <code>features/courts</code>; <code>common</code> imported <code>features</code>; missing 3 shared components.</td><td>Enforced one-way imports (<code>app</code>&rarr;<code>features</code>&rarr;<code>common</code>) and registered all 5 shared components in <code>routes.chuan.mjs</code>.</td></tr>
    <tr><td>2</td><td><code>4.2-ROUTE-COVERAGE</code></td><td>Duplicate <code>/courts</code>; missing <code>SCR-06</code>, <code>SYS-403</code>, <code>SYS-404</code>; <code>/admin/courts</code> leaked to <code>PLAYER</code> menu.</td><td>Deduplicated routes, added <code>/staff/bookings</code>, <code>/forbidden</code>, <code>*</code>, and restricted <code>navRoles</code> per role.</td></tr>
    <tr><td>3</td><td><code>4.2-PROTECTED-F5</code></td><td>Checked <code>!user</code> before <code>authStatus === 'loading'</code>, kicking F5 users to <code>/login</code>.</td><td>Return <code>WAIT</code> (<code>FullPageSpinner</code>) while <code>authStatus === 'loading'</code> on protected/guestOnly routes.</td></tr>
    <tr><td>4</td><td><code>4.2-ROLE-403</code></td><td>Wrong role redirected to <code>/login</code>; logged-in user allowed on <code>/login</code>; unknown path rendered blank div.</td><td>Return <code>FORBIDDEN</code> (<code>/forbidden</code>), redirect logged-in users from <code>guestOnly</code> to <code>ROLE_HOME_PATH</code>, return <code>NOT_FOUND</code> on <code>*</code>.</td></tr>
    <tr><td>5</td><td><code>4.2-OPEN-REDIRECT</code></td><td><code>sanitizeNextPath</code> returned raw input unchanged.</td><td>Accept only relative strings starting with a single <code>/</code> (not <code>//</code>); reject every control character (<code>/&#92;t/evil</code>, <code>&#92;r&#92;n</code>) and any backslash <code>&#92;</code> anywhere via <code>/[&#92;u0000-&#92;u001f&#92;u007f&#92;&#92;]/</code>.</td></tr>
    <tr><td>6</td><td><code>4.2-THEME-BOOTSTRAP</code></td><td>Loaded <code>bootstrap.bundle.min.js</code>; missing <code>--bs-btn-bg</code>, ESLint Flat Config, Prettier check.</td><td>Set <code>loadsBootstrapJsBundle: false</code>, added Bootstrap 5.3 button tokens, enabled ESLint Flat + Prettier check.</td></tr>
    <tr><td>7</td><td><code>4.3-BASEURL-ENV</code></td><td>Hardcoded <code>http://localhost:3000/api/v1</code> and omitted <code>credentials: 'include'</code>.</td><td>Validated injected env <code>baseURL</code> and passed <code>credentials: 'include'</code> on every request in <code>api-client.chuan.mjs</code>.</td></tr>
    <tr><td>8</td><td><code>4.3-SINGLE-FLIGHT-401</code></td><td>3 parallel 401s fired 3 separate <code>/auth/refresh</code> calls, failing rotation.</td><td>Shared one <code>inflightRefresh</code> Promise cleared in <code>finally</code>; all 3 callers wait and retry once with <code>_retry: true</code>.</td></tr>
    <tr><td>9</td><td><code>4.3-NO-INFINITE-LOOP</code></td><td><code>/auth/login</code> 401 triggered refresh; revoked refresh fired 3 logout events and kept stale token.</td><td>Excluded <code>/auth/login</code> &amp; <code>/auth/refresh</code>; cleared token &amp; called <code>onUnauthorized</code> once ONLY on refresh <code>401</code>/<code>403</code>, while preserving the session on network/<code>5xx</code> errors for Retry.</td></tr>
    <tr><td>10</td><td><code>4.3-FOUR-STATES</code></td><td>Refetch wiped table to skeleton; error had <code>canRetry: false</code>; empty didn't separate filtered vs initial.</td><td>Kept <code>view: 'success', isRefetching: true</code> when items exist; added <code>canRetry: true</code> and <code>empty-filtered</code> vs <code>empty-initial</code>.</td></tr>
    <tr><td>11</td><td><code>4.3-RACE-CONDITION</code></td><td>No <code>AbortController</code> or sequence number; slow <code>"San A"</code> overwrote fast <code>"San B"</code>.</td><td>Aborted previous controller + checked <code>controller.signal.aborted || mySeq !== seq</code> in <code>screen-state.chuan.mjs</code>.</td></tr>
    <tr><td>12</td><td><code>4.3-FORM-TIMEZONE</code></td><td>Skipped validation and concatenated raw <code>"2026-12-10 18:00"</code> without <code>+07:00</code>.</td><td>Parsed explicit <code>+07:00</code> to ISO UTC, guarded calendar overflow (<code>2026-02-30</code>), validated all 4 fields client-side.</td></tr>
    <tr><td>13</td><td><code>4.3-ERROR-MAPPING</code></td><td>Returned raw <code>String(err)</code> with empty <code>fieldErrors</code>.</td><td>Mapped <code>422 error.details</code> to <code>fieldErrors</code> and <code>409 SLOT_CONFLICT</code> to banner + <code>shouldHighlightSlot: true</code>.</td></tr>
    <tr><td>14</td><td><code>4.3-INTEGRATION-CORS-CT</code></td><td>Forced <code>Content-Type: application/json</code> on <code>FormData</code>, causing <code>400 INVALID_JSON_BODY</code>.</td><td>Removed <code>Content-Type</code> whenever <code>body instanceof FormData</code> so multipart boundary is preserved alongside exact CORS whitelist + <code>Access-Control-Allow-Credentials: true</code>.</td></tr>
  </tbody>
</table>

<h4>Module 1 — <code>routes.chuan.mjs</code> (Architecture, Route Tree, ProtectedRoute &amp; Open Redirect Filter)</h4>
<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d4-4-lab/routes.chuan.mjs</span>
export const architectureManifest = {
  imports: [
    { from: 'app/routes/AppRoutes.jsx', to: 'features/bookings/pages/BookCourtPage.jsx' },
    { from: 'features/bookings/pages/BookCourtPage.jsx', to: 'components/common/FormField.jsx' },
    { from: 'features/bookings/pages/MyBookingsPage.jsx', to: 'components/common/DataTable.jsx' },
    { from: 'features/courts/pages/CourtsPage.jsx', to: 'components/common/AsyncStateView.jsx' },
    { from: 'components/common/DataTable.jsx', to: 'components/common/PaginationBar.jsx' },
  ],
  sharedComponents: ['DataTable', 'PaginationBar', 'FormField', 'ConfirmModal', 'AsyncStateView'],
  themeConfig: {
    uiLibrary: 'react-bootstrap',
    loadsBootstrapJsBundle: false,
    cssTokens: ['--bs-primary', '.btn-primary --bs-btn-bg', '--cb-status-confirmed', '--cb-status-cancelled'],
    hasEslintFlatConfig: true,
    hasPrettierCheckScript: true,
  },
};

export const ROLE_HOME_PATH = { PLAYER: '/courts', STAFF: '/staff/bookings', ADMIN: '/admin/courts' };

export const routeTree = [
  {
    layout: 'PublicLayout',
    children: [
      { path: '/courts', screenId: 'SCR-01', component: 'CourtsPage', access: 'public', navLabel: 'Danh sach san', navRoles: ['GUEST', 'PLAYER', 'STAFF', 'ADMIN'] },
    ],
  },
  {
    layout: 'AuthLayout',
    children: [
      { path: '/login', screenId: 'SCR-02', component: 'LoginPage', access: 'guestOnly' },
      { path: '/register', screenId: 'SCR-02', component: 'RegisterPage', access: 'guestOnly' },
    ],
  },
  {
    layout: 'DashboardLayout',
    children: [
      { path: '/courts/:id/book', screenId: 'SCR-03', component: 'BookCourtPage', access: 'protected', allowedRoles: ['PLAYER'] },
      { path: '/my-bookings', screenId: 'SCR-04', component: 'MyBookingsPage', access: 'protected', allowedRoles: ['PLAYER'], navLabel: 'Lich cua toi', navRoles: ['PLAYER'] },
      { path: '/staff/bookings', screenId: 'SCR-06', component: 'StaffCheckInPage', access: 'protected', allowedRoles: ['STAFF', 'ADMIN'], navLabel: 'Ban check-in', navRoles: ['STAFF', 'ADMIN'] },
      { path: '/admin/courts', screenId: 'SCR-05', component: 'AdminCourtsPage', access: 'protected', allowedRoles: ['ADMIN'], navLabel: 'Quan tri san', navRoles: ['ADMIN'] },
    ],
  },
  {
    layout: 'SystemLayout',
    children: [
      { path: '/forbidden', screenId: 'SYS-403', component: 'ForbiddenPage', access: 'public' },
      { path: '*', screenId: 'SYS-404', component: 'NotFoundPage', access: 'fallback' },
    ],
  },
];

export function flattenRoutes(tree) {
  return tree.flatMap((group) =&gt; group.children.map((r) =&gt; ({ ...r, layout: group.layout })));
}

export function sanitizeNextPath(rawNext, fallback = '/courts') {
  if (typeof rawNext !== 'string') return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/')) return fallback;
  if (trimmed.startsWith('//')) return fallback;
  if (/[&#92;u0000-&#92;u001f&#92;u007f&#92;&#92;]/.test(trimmed)) return fallback;
  return trimmed;
}

export function matchRoutePattern(pattern, pathname) {
  if (pattern === '*') return { matched: true, params: {} };
  const cleanPath = pathname.split('?')[0].replace(/&#92;/+&#36;/, '') || '/';
  const cleanPattern = pattern.replace(/&#92;/+&#36;/, '') || '/';
  const pSegs = cleanPattern.split('/');
  const uSegs = cleanPath.split('/');
  if (pSegs.length !== uSegs.length) return { matched: false, params: {} };
  const params = {};
  for (let i = 0; i &lt; pSegs.length; i += 1) {
    if (pSegs[i].startsWith(':')) {
      if (!uSegs[i]) return { matched: false, params: {} };
      params[pSegs[i].slice(1)] = decodeURIComponent(uSegs[i]);
    } else if (pSegs[i] !== uSegs[i]) {
      return { matched: false, params: {} };
    }
  }
  return { matched: true, params };
}

export function resolveRoute(routes, fullPath) {
  const pathname = fullPath.split('?')[0];
  let fallbackRoute = null;
  for (const route of routes) {
    if (route.path === '*') { fallbackRoute = route; continue; }
    const res = matchRoutePattern(route.path, pathname);
    if (res.matched) return { route, params: res.params };
  }
  return { route: fallbackRoute, params: {} };
}

export function evaluateRouteAccess({ routes, fullPath, user, authStatus = 'ready' }) {
  const { route, params } = resolveRoute(routes, fullPath);
  if (!route || route.access === 'fallback') {
    return { decision: 'NOT_FOUND', screenId: route ? route.screenId : 'SYS-404', layout: route ? route.layout : 'SystemLayout', component: route ? route.component : 'NotFoundPage' };
  }
  if (authStatus === 'loading' &amp;&amp; (route.access === 'protected' || route.access === 'guestOnly')) {
    return { decision: 'WAIT', component: 'FullPageSpinner' };
  }
  if (route.access === 'public') {
    return { decision: 'ALLOW', screenId: route.screenId, layout: route.layout, component: route.component, params };
  }
  if (route.access === 'guestOnly') {
    if (user) return { decision: 'REDIRECT', to: ROLE_HOME_PATH[user.role] || '/courts' };
    return { decision: 'ALLOW', screenId: route.screenId, layout: route.layout, component: route.component, params };
  }
  if (!user) {
    const safeNext = sanitizeNextPath(fullPath, '/courts');
    return { decision: 'REDIRECT', to: &#96;/login?next=&#36;{encodeURIComponent(safeNext)}&#96; };
  }
  if (!route.allowedRoles.includes(user.role)) {
    return { decision: 'FORBIDDEN', to: '/forbidden', screenId: 'SYS-403' };
  }
  return { decision: 'ALLOW', screenId: route.screenId, layout: route.layout, component: route.component, params };
}

export function getNavItemsForRole(tree, role) {
  return flattenRoutes(tree)
    .filter((r) =&gt; r.navLabel &amp;&amp; Array.isArray(r.navRoles) &amp;&amp; r.navRoles.includes(role))
    .map((r) =&gt; ({ label: r.navLabel, to: r.path, layout: r.layout }));
}</code></pre>

<h4>Module 2 — <code>api-client.chuan.mjs</code> (Env baseURL, Single-Flight 401 Refresh &amp; FormData Safety)</h4>
<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d4-4-lab/api-client.chuan.mjs</span>
export class ApiError extends Error {
  constructor({ status, code, message, details = [] }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function createApiClient({
  baseURL,
  getAccessToken,
  setAccessToken,
  onUnauthorized = () =&gt; {},
  fetchImpl = globalThis.fetch,
  refreshPath = '/auth/refresh',
  onLog = () =&gt; {},
}) {
  if (!baseURL || typeof baseURL !== 'string') {
    throw new Error('Thieu baseURL tu bien moi truong (vd: import.meta.env.VITE_API_BASE_URL)');
  }
  const effectiveBase = baseURL.replace(/&#92;/+&#36;/, '');
  let inflightRefresh = null;

  async function parsePayload(response) {
    const ct = response.headers.get('content-type') || '';
    if (ct.includes('application/json')) return response.json();
    const text = await response.text();
    return text ? { raw: text } : null;
  }

  function toApiError(status, payload) {
    const errObj = payload &amp;&amp; payload.error ? payload.error : {};
    return new ApiError({
      status,
      code: errObj.code || &#96;HTTP_&#36;{status}&#96;,
      message: errObj.message || 'Yeu cau that bai, vui long thu lai',
      details: Array.isArray(errObj.details) ? errObj.details : [],
    });
  }

  async function refreshAccessTokenOnce() {
    if (inflightRefresh) {
      onLog('REFRESH_WAIT', 'Cho phien refresh dang chay (single-flight)');
      return inflightRefresh;
    }
    onLog('REFRESH_START', &#96;POST &#36;{refreshPath}&#96;);
    inflightRefresh = (async () =&gt; {
      try {
        const res = await fetchImpl(&#96;&#36;{effectiveBase}&#36;{refreshPath}&#96;, {
          method: 'POST',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        const payload = await parsePayload(res);
        if (!res.ok || !payload?.data?.accessToken) throw toApiError(res.status, payload);
        setAccessToken(payload.data.accessToken);
        onLog('REFRESH_OK', 'Cap accessToken moi thanh cong');
        return payload.data.accessToken;
      } catch (refreshErr) {
        const isAuthFailure = refreshErr?.status === 401 || refreshErr?.status === 403;
        if (isAuthFailure) {
          setAccessToken(null);
          onLog('FORCE_LOGOUT', &#96;Refresh bi tu choi (&#36;{refreshErr.status}/&#36;{refreshErr.code}) -&gt; dang xuat 1 lan&#96;);
          onUnauthorized(refreshErr.code || 'SESSION_EXPIRED');
        } else {
          onLog('REFRESH_TRANSIENT_ERR', &#96;Loi tam thoi khi refresh (&#36;{refreshErr?.status || 'NETWORK'}) -&gt; giu phien&#96;);
        }
        throw refreshErr;
      }
    })();

    try { return await inflightRefresh; } finally { inflightRefresh = null; }
  }

  async function request(path, options = {}) {
    const { method = 'GET', body, headers = {}, signal, skipAuth = false, _retry = false } = options;
    const finalHeaders = { Accept: 'application/json', ...headers };
    let serializedBody;

    if (body !== undefined) {
      if (typeof FormData !== 'undefined' &amp;&amp; body instanceof FormData) {
        delete finalHeaders['Content-Type'];
        delete finalHeaders['content-type'];
        serializedBody = body;
      } else {
        finalHeaders['Content-Type'] = 'application/json';
        serializedBody = JSON.stringify(body);
      }
    }

    if (!skipAuth) {
      const token = getAccessToken();
      if (token) finalHeaders.Authorization = &#96;Bearer &#36;{token}&#96;;
    }

    const normalizedPath = path.startsWith('/') ? path : &#96;/&#36;{path}&#96;;
    const res = await fetchImpl(&#96;&#36;{effectiveBase}&#36;{normalizedPath}&#96;, {
      method, headers: finalHeaders, body: serializedBody, credentials: 'include', signal,
    });

    const payload = await parsePayload(res);
    if (res.ok) return payload;

    const isAuthEndpoint = normalizedPath === refreshPath || normalizedPath === '/auth/login';
    if (res.status === 401 &amp;&amp; !skipAuth &amp;&amp; !_retry &amp;&amp; !isAuthEndpoint) {
      onLog('INTERCEPT_401', &#96;&#36;{method} &#36;{normalizedPath} -&gt; 401&#96;);
      await refreshAccessTokenOnce();
      onLog('RETRY_ONCE', &#96;&#36;{method} &#36;{normalizedPath}&#96;);
      return request(normalizedPath, { ...options, _retry: true });
    }

    const apiError = toApiError(res.status, payload);
    if (res.status === 401 &amp;&amp; _retry) {
      setAccessToken(null);
      onUnauthorized(apiError.code);
    }
    throw apiError;
  }

  return {
    effectiveBase,
    usesCredentialsInclude: true,
    request,
    get: (p, o) =&gt; request(p, { ...o, method: 'GET' }),
    post: (p, b, o) =&gt; request(p, { ...o, method: 'POST', body: b }),
    patch: (p, b, o) =&gt; request(p, { ...o, method: 'PATCH', body: b }),
    delete: (p, o) =&gt; request(p, { ...o, method: 'DELETE' }),
  };
}</code></pre>
<p><strong>Why distinguish <code>401</code>/<code>403</code> from network/<code>5xx</code> in <code>refreshAccessTokenOnce</code>?</strong> Only a <code>401</code> or <code>403</code> response from <code>/auth/refresh</code> proves the refresh session was genuinely expired or revoked; a dropped Wi-Fi connection or temporary <code>500</code>/<code>502</code> outage should keep the session intact and re-throw so the screen renders a friendly "Retry" button instead of logging the user out unfairly.</p>

<h4>Module 3 — <code>screen-state.chuan.mjs</code> (4 States, AbortController Race Guard, GMT+7&rarr;UTC &amp; Error Mapper)</h4>
<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d4-4-lab/screen-state.chuan.mjs</span>
export function resolveScreenState({ isLoading, error, items = [], hasActiveFilter = false }) {
  if (isLoading &amp;&amp; items.length === 0) {
    return { view: 'loading', showSkeleton: true, isRefetching: false };
  }
  if (error) {
    return {
      view: 'error',
      message: error.message || 'Khong the tai du lieu, vui long thu lai',
      code: error.code || 'UNKNOWN_ERROR',
      canRetry: true,
    };
  }
  if (items.length === 0) {
    return {
      view: 'empty',
      emptyKind: hasActiveFilter ? 'empty-filtered' : 'empty-initial',
      actionLabel: hasActiveFilter ? 'Xoa bo loc' : 'Dat san dau tien',
    };
  }
  return { view: 'success', items, isRefetching: Boolean(isLoading) };
}

export function createFilteredListLoader(fetcher) {
  let latestItems = [];
  let activeController = null;
  let seq = 0;

  return {
    async search(query, { signal: externalSignal } = {}) {
      if (activeController) activeController.abort();
      const controller = new AbortController();
      activeController = controller;
      const mySeq = ++seq;
      const onExternalAbort = () =&gt; controller.abort();
      if (externalSignal) {
        if (externalSignal.aborted) controller.abort();
        else externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }
      try {
        const items = await fetcher(query, { signal: controller.signal });
        if (controller.signal.aborted || mySeq !== seq) {
          return { ignored: true, items: latestItems };
        }
        latestItems = items;
        return { ignored: false, items: latestItems };
      } catch (err) {
        if (err &amp;&amp; err.name === 'AbortError') return { ignored: true, items: latestItems };
        throw err;
      } finally {
        externalSignal?.removeEventListener('abort', onExternalAbort);
      }
    },
    getItems() { return latestItems; },
  };
}

export function vnDateTimeToUtcIso(dateStr, timeStr) {
  if (!/^&#92;d{4}-&#92;d{2}-&#92;d{2}&#36;/.test(String(dateStr || ''))) return null;
  if (!/^&#92;d{2}:&#92;d{2}&#36;/.test(String(timeStr || ''))) return null;
  const parsed = new Date(&#96;&#36;{dateStr}T&#36;{timeStr}:00+07:00&#96;);
  if (Number.isNaN(parsed.getTime())) return null;
  const vnCheck = new Date(parsed.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
  if (vnCheck !== dateStr) return null;
  return parsed.toISOString();
}

export function validateBookingForm({ courtId, dateStr, timeStr, durationMinutes, note = '' }) {
  const fieldErrors = {};
  if (!courtId || !String(courtId).trim()) fieldErrors.courtId = 'Vui long chon san cau long';
  const iso = vnDateTimeToUtcIso(dateStr, timeStr);
  if (!iso) fieldErrors.startTime = 'Ngay gio khong hop le (dinh dang YYYY-MM-DD va HH:mm)';
  const dur = Number(durationMinutes);
  if (!Number.isInteger(dur) || dur &lt; 60 || dur &gt; 180 || dur % 30 !== 0) {
    fieldErrors.durationMinutes = 'Thoi luong phai tu 60 den 180 phut (boi so 30)';
  }
  if (String(note).length &gt; 120) fieldErrors.note = 'Ghi chu toi da 120 ky tu';
  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
    payload: Object.keys(fieldErrors).length === 0
      ? { courtId: String(courtId).trim(), startTime: iso, durationMinutes: dur, note: String(note).trim() }
      : null,
  };
}

export function mapApiErrorToUi(err) {
  const fieldErrors = {};
  if (err &amp;&amp; err.status === 422 &amp;&amp; Array.isArray(err.details)) {
    for (const d of err.details) {
      if (d.field &amp;&amp; d.message) fieldErrors[d.field] = d.message;
    }
    return { bannerMessage: err.message || 'Vui long kiem tra lai cac truong bi bao do', fieldErrors, shouldHighlightSlot: false };
  }
  if (err &amp;&amp; err.status === 409 &amp;&amp; err.code === 'SLOT_CONFLICT') {
    return {
      bannerMessage: err.message || 'Khung gio da co nguoi dat — vui long chon khung gio khac',
      fieldErrors: { startTime: 'Khung gio vua duoc nguoi khac dat' },
      shouldHighlightSlot: true,
    };
  }
  return { bannerMessage: err?.message || 'Co loi ket noi may chu, vui long thu lai', fieldErrors, shouldHighlightSlot: false };
}</code></pre>

<h4>Wiring the pure modules into React JSX (<code>ProtectedRoute.jsx</code> &amp; <code>CourtsPage.jsx</code>)</h4>
<p>When building your live Milestone 4 React app, keep components thin by calling the pure logic above directly inside React Router and <code>useEffect</code>:</p>
<pre><code class="language-jsx"><span class="tok-comment">// client/src/app/routes/ProtectedRoute.jsx — connects evaluateRouteAccess() to React Router</span>
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../providers/AuthContext';
import { evaluateRouteAccess, flattenRoutes, routeTree } from './routeConfig';

const flatRoutes = flattenRoutes(routeTree);

export function ProtectedRoute() {
  const { user, authStatus } = useAuth();
  const { pathname, search } = useLocation();
  const res = evaluateRouteAccess({ routes: flatRoutes, fullPath: &#96;&#36;{pathname}&#36;{search}&#96;, user, authStatus });

  switch (res.decision) {
    case 'WAIT':      return &lt;FullPageSpinner /&gt;;
    case 'REDIRECT':  return &lt;Navigate to={res.to} replace /&gt;;
    case 'FORBIDDEN': return &lt;Navigate to="/forbidden" replace /&gt;;
    case 'NOT_FOUND': return &lt;NotFoundPage /&gt;;
    default:          return &lt;Outlet /&gt;;
  }
}</code></pre>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/features/courts/pages/CourtsPage.jsx — wires loader.search() with useEffect cleanup</span>
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { resolveScreenState } from '../../../lib/screenState';

export function CourtsPage({ loader }) {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [state, setState] = useState({ isLoading: true, error: null, items: [] });

  useEffect(() =&gt; {
    const controller = new AbortController();
    setState((s) =&gt; ({ ...s, isLoading: true, error: null }));
    loader.search(query, { signal: controller.signal })
      .then((r) =&gt; { if (!r.ignored) setState({ isLoading: false, error: null, items: r.items }); })
      .catch((err) =&gt; { if (!controller.signal.aborted) setState((s) =&gt; ({ ...s, isLoading: false, error: err })); });
    return () =&gt; controller.abort();
  }, [loader, query]);

  return &lt;AsyncStateView state={resolveScreenState({ ...state, hasActiveFilter: Boolean(query) })} /&gt;;
}</code></pre>

<p>Re-run the 14-point auditor on the fixed solution — every single check turns green:</p>
<pre><code class="language-bash">node chay/wdp301-d4-4-lab/02-kiem-toan-ban-chuan.mjs</code></pre>

<div class="out">=== KIEM TOAN CHUONG 4 — BAN DA SUA (LOI GIAI THAM KHAO) ===
Du an: G07 — CourtBook | Iteration 1-2 (B11-B30) — Front End React SPA &amp; Tich hop FE-BE
Tong so kiem tra: 14 | Dat: 14 | Loi nang: 0

--- CHI TIET 14 HANG MUC KIEM TOAN ---
  1. [PASS] [4.2-ARCH-DEPS] 0 vi pham phu thuoc mot chieu; du 5/5 shared components.
  2. [PASS] [4.2-ROUTE-COVERAGE] Du 6 man hinh SCR-01..06 + SYS-403/404, 0 trung path, menu PLAYER=[/courts, /my-bookings].
  3. [PASS] [4.2-PROTECTED-F5] F5 dang khoi phuc phien -&gt; WAIT (FullPageSpinner); chua dang nhap -&gt; /login?next=%2Fmy-bookings%3Fstatus%3DCONFIRMED.
  4. [PASS] [4.2-ROLE-403] PLAYER-&gt;/admin/courts: FORBIDDEN(/forbidden); STAFF-&gt;/login: REDIRECT(/staff/bookings); path la: NOT_FOUND.
  5. [PASS] [4.2-OPEN-REDIRECT] Chan 5 vector Open Redirect (https, //, /&#92;, javascript:, /&#92;t/) va giu duong dan noi bo hop le.
  6. [PASS] [4.2-THEME-BOOTSTRAP] React-Bootstrap khong nap bootstrap.bundle.min.js, co --bs-primary + --bs-btn-bg, du ESLint Flat + Prettier.
  7. [PASS] [4.3-BASEURL-ENV] Dung dung baseURL tu env (http://api.courtbook.local/api/v1) va bat credentials: 'include'.
  8. [PASS] [4.3-SINGLE-FLIGHT-401] 3 request 401 song song chi goi /auth/refresh dung 1 lan va ca 3 deu thanh cong (200).
  9. [PASS] [4.3-NO-INFINITE-LOOP] Login sai khong refresh (0); thu hoi 401: refresh=1, logout=1, token=null; refresh 500: giu phien (logout=0).
  10. [PASS] [4.3-FOUR-STATES] Phan tach du 4 trang thai + giu bang khi refetch + phan biet empty-filtered vs empty-initial.
  11. [PASS] [4.3-RACE-CONDITION] Response cham cua 'San A' bi huy/bo qua; UI giu dung ket qua moi nhat 'San B'.
  12. [PASS] [4.3-FORM-TIMEZONE] Validate client chan du 4 loi + chuyen 2026-12-10 18:00 (GMT+7) -&gt; 2026-12-10T11:00:00.000Z.
  13. [PASS] [4.3-ERROR-MAPPING] Anh xa 422 -&gt; 3 fieldErrors (courtId, startTime, durationMinutes) va 409 -&gt; highlight o khung gio.
  14. [PASS] [4.3-INTEGRATION-CORS-CT] CORS chan evil.example (403), bat ACAO cu the + Allow-Credentials: true, FormData giu boundary (multipart/form-data; boundary=----CourtBookLabBoundary).

KET QUA: DAT (PASS — Front End du chuan nop Moc du an 4 va demo review Iteration 2)</div>

<p>Now watch the full 9-step end-to-end FE–BE walkthrough run live against Express 5:</p>
<pre><code class="language-bash">node chay/wdp301-d4-4-lab/03-demo-luong-fe-be-tich-hop.mjs</code></pre>

<div class="out">=== WALKTHROUGH TICH HOP FE-BE — COURTBOOK (NHOM G07) ===
1. Menu theo role | GUEST=["/courts"] | PLAYER=["/courts","/my-bookings"] | ADMIN=["/courts","/staff/bookings","/admin/courts"]
2. Route Guard | F5(loading)-&gt;WAIT(FullPageSpinner) | PLAYER-&gt;/admin/courts: FORBIDDEN(/forbidden)
3. Login thanh cong | user=Nguyen Van An (PLAYER) | nhan cookie HttpOnly + accessToken het han
4. Single-flight 401 | courts=3, bookings=1, notifs=1 | refreshCalls=1
5. 4 trang thai &amp; Race | emptyFiltered=empty-filtered | searchCuIgnored=true | ketQuaHienThi=SAN-B1
6. Client Validate | valid=false | fields=[courtId, startTime, durationMinutes]
7. Dat san 201 | id=bk-102 | VN 19:00 -&gt; UTC 2026-12-10T12:00:00.000Z | status=PENDING
8. Xu ly 409 SLOT_CONFLICT | highlight=true | banner="Khung gio nay da co nguoi dat, vui long chon gio khac"
9. Phien bi thu hoi | refreshCalls=1 | logoutEvents=1 | tokenCleared=true
--- KET QUA WALKTHROUGH: 9/9 BUOC THANH CONG ---</div>

<p>To test the same Express 5 backend on your own laptop with real HTTP ports and <code>curl</code> (port <code>19964</code>):</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: start CourtBook G07 backend locally on 127.0.0.1:19964</span>
node chay/wdp301-d4-4-lab/server.mjs

<span class="tok-comment"># Terminal 2: test login (save HttpOnly cookie) and 409 conflict with curl</span>
curl -i -c cookies.txt -X POST http://127.0.0.1:19964/api/v1/auth/login &#92;
  -H "Origin: http://localhost:5173" -H "Content-Type: application/json" &#92;
  -d '{"email":"an.player@example.com","password":"Password@123"}'</code></pre>

<p><strong>Milestone 4 dossier template (synced with <code>chay/wdp301-d4-4-lab/mau-ho-so-moc-4-courtbook-g07.md</code>):</strong> place this dossier in the OneDrive <code>02_SDS/</code> and <code>03_Logs/</code> folders you created in Lesson 1.3 — formatting the contents according to the <em>Guides &amp; Templates</em> your lecturer distributes:</p>
<pre><code class="language-text"># Milestone 4 Dossier (Reference Template) — Front End Iteration 1–2
- Project / Team: [Your Project] — Team [Gxx] | Tag: m4-frontend-iter2-v1.0
- UI &amp; Lint: React + React-Bootstrap (no bootstrap.bundle.min.js), theme.css tokens, ESLint Flat + Prettier
- One-way Architecture: app/ -&gt; features/&lt;name&gt;/ -&gt; components/common/ -&gt; lib/
- Shared Components (5): DataTable, PaginationBar, FormField, ConfirmModal, AsyncStateView
- Route &amp; 4-State Matrix: SCR-01..SCR-xx + SYS-403 (/forbidden) + SYS-404 (*)
- API Client Contract: VITE_API_BASE_URL, credentials:'include', single-flight 401 refresh, FormData-safe
- Self-check Evidence: Audit green + DevTools Network screenshots (201, 401-&gt;refresh-&gt;200, 422, 409)</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Multi-tab logout sync:</strong> Extend <code>AuthContext</code> with the browser <code>BroadcastChannel('cb-auth')</code> (or <code>storage</code> event) so clicking Logout in Tab 1 immediately clears the RAM access token and redirects Tab 2 to <code>/login</code>.</li>
  <li><strong>Automated CI guard with <code>node:test</code>:</strong> Rewrite the 14 checks for your own project's route config, <code>apiClient</code>, and form validators using <code>node:test</code> + <code>node:assert/strict</code> so GitLab CI (Chapter 6) blocks any MR that re-introduces an Open Redirect or breaks single-flight refresh.</li>
  <li><strong>Optimistic UI with safe rollback on <code>409</code>:</strong> On your booking cancellation or staff check-in button, update the row status optimistically via TanStack Query <code>useMutation</code> (<code>onMutate</code>), then roll back cleanly in <code>onError</code> if Express returns <code>409</code> or <code>403</code>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/wdp301-d4-4-lab/01-kiem-toan-ban-loi.mjs</code> and observe all 14 <code>[FAIL]</code> items on Team G07's starter front end.</li>
    <li>Copy <code>frontend.loi.mjs</code> to a working copy in your own workspace, fix Checks 1–14 yourself (checking the 3-tier hints only if stuck), and verify with <code>02-kiem-toan-ban-chuan.mjs</code> + <code>audit-local.mjs</code> on Node 22.</li>
    <li>Open your registered project from Lesson 0.7: verify <code>client/src/</code> has zero cross-feature imports, remove any <code>bootstrap.bundle.min.js</code> script, and test two flows in your browser: (a) sign in and press F5 on a protected page (e.g. <code>/my-bookings</code>) — the URL must stay intact instead of redirecting to <code>/login</code>; (b) sign in with a lower-privilege role (e.g. <code>PLAYER</code>) and manually type an admin URL (e.g. <code>/admin/courts</code>) — you must see <code>/forbidden</code> (403).</li>
    <li>Open Chrome DevTools Network tab while submitting one invalid form (<code>422</code>) and one duplicate/conflict action (<code>409</code>) against your Express backend; capture screenshots for your OneDrive <code>03_Logs/</code> folder and tag <code>m4-frontend-iter2-v1.0</code>. <em>(Solo learners: complete Steps 1–4 across your 2 core screens and log both screenshots + lint output in your solo Milestone 4 README.)</em></li>
  </ol>
  <p><strong>Done when:</strong> Your local audit outputs <code>14/14 [PASS]</code> (<code>KET QUA: DAT</code>), your own project's <code>npm run lint</code> &amp; <code>npm run format:check</code> exit with code <code>0</code>, and you have Network-tab proof of <code>201</code>, <code>401 &rarr; 1 refresh &rarr; 200</code>, <code>422</code>, and <code>409</code> on your own topic.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">One-way dependency rule</span><span class="v">Architectural boundary allowing <code>app &rarr; features &rarr; components/common &rarr; lib</code> while forbidding cross-feature or reverse imports.</span></div>
  <div class="kv"><span class="k">Design Tokens (CSS variables)</span><span class="v">Centralized color/spacing variables (e.g., <code>--bs-primary</code>, <code>--bs-btn-bg</code>) in <code>theme.css</code> that keep every screen visually uniform.</span></div>
  <div class="kv"><span class="k">Open Redirect</span><span class="v">Security flaw where an unfiltered <code>?next=</code> query parameter sends logged-in users to an external phishing site.</span></div>
  <div class="kv"><span class="k">Single-flight refresh</span><span class="v">Sharing one in-flight <code>/auth/refresh</code> Promise across concurrent 401 requests so refresh runs exactly once.</span></div>
  <div class="kv"><span class="k">AbortController</span><span class="v">Standard Web/Node API used to cancel outdated in-flight HTTP requests when filters change quickly, preventing race conditions.</span></div>
  <div class="kv"><span class="k">Background refetch (<code>isRefetching</code>)</span><span class="v">Refreshing table data without blanking existing rows into a full-page skeleton, keeping the UI steady.</span></div>
  <div class="kv"><span class="k">Empty-filtered vs Empty-initial</span><span class="v">Distinguishing "no records match your current search filter" (offer Clear Filter) from "no data exists yet" (offer primary CTA).</span></div>
  <div class="kv"><span class="k">Multipart boundary</span><span class="v">Separator string automatically generated by the browser/fetch runtime for <code>FormData</code> uploads when <code>Content-Type</code> is not forced to JSON.</span></div>
  <div class="kv"><span class="k">CORS Credentials &amp; <code>SameSite</code> Cookie</span><span class="v">Sending <code>HttpOnly</code> cookies via <code>credentials: 'include'</code> requires backend <code>Access-Control-Allow-Credentials: true</code> plus an exact whitelisted Origin (never <code>*</code>), paired with <code>SameSite</code>/<code>Secure</code> cookie attributes and CSRF awareness.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A team React front end scales cleanly across Iteration 1–2 only when everyone shares one folder rule (<code>app &rarr; features &rarr; common &rarr; lib</code>), React-Bootstrap CSS tokens (without <code>bootstrap.bundle.min.js</code>), and ESLint/Prettier checks.</li>
  <li><code>ProtectedRoute</code> must wait during <code>authStatus === 'loading'</code> (F5), route wrong roles to <code>/forbidden</code> (403) instead of <code>/login</code>, and filter <code>?next=</code> against Open Redirect — while remembering Express middleware enforces real security.</li>
  <li>One shared API client reading <code>VITE_API_BASE_URL</code> with <code>credentials: 'include'</code> and a single-flight 401 refresh lock prevents concurrent refresh storms, infinite loops, and broken <code>FormData</code> uploads.</li>
  <li>Every data screen requires 4 explicit states (Loading, Error with retry, Empty-filtered vs Empty-initial, Success with <code>isRefetching</code>) plus <code>AbortController</code> / sequence protection against stale search responses.</li>
  <li>Convert Vietnam local date/time (<code>+07:00</code>) explicitly to ISO UTC before posting, and map <code>422</code> field errors and <code>409</code> conflicts directly into friendly UI feedback.</li>
  <li>With Milestone 4 tagged (<code>m4-frontend-iter2-v1.0</code>), finish <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-5-quiz">Lesson 4.5 (Chapter 4 Quiz)</a> before moving to Chapter 5's end-to-end core feature, testing, and React Native client.</li>
</ul>

<a class="link-card" href="https://react.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">React Official Documentation</span><span class="lc-sub">Reference for component composition, Effects cleanup with AbortController, Context, and state architecture.</span></span>
</a>
<a class="link-card" href="https://reactrouter.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">React Router Documentation</span><span class="lc-sub">Official guide to nested routes, Layout Routes (&lt;Outlet /&gt;), navigation guards, useSearchParams, and 404 fallback routes.</span></span>
</a>
<a class="link-card" href="https://react-bootstrap.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎨</span>
  <span class="lc-body"><span class="lc-title">React-Bootstrap Documentation</span><span class="lc-sub">Official Bootstrap 5 components rebuilt for React (Table, Pagination, Form, Modal, Spinner) without loading bootstrap.bundle.min.js.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN — HTTP Response Status Codes</span><span class="lc-sub">Clear definitions of 201, 400, 401, 403, 404, 409, and 422 used in your FE–BE error mapper.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Why client-side guards and validation are only UX and how server-side auth, CORS, and input validation close real attacks.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 &middot; Chương 4 &middot; Lab 4.4 &amp; Mốc dự án 4 &middot; Iteration 1–2 (Buổi FLM 11–30)</span>
<h2>Giải cứu front end React hỏng 14 lỗi và đóng gói Mốc dự án 4 tích hợp sạch FE–BE</h2>
<p class="lead">Làm vài màn hình rời rạc "chạy tạm trên máy em" là cách nhanh nhất để trượt buổi demo Iteration 2. Trong bài lab này, bạn tự tay kiểm toán và sửa trọn 14 lỗi thực tế trên front end React kết nối backend Express 5 chạy thật — từ cấu trúc thư mục, token React-Bootstrap, định tuyến nhiều vai trò, lớp API client làm mới 401 đúng một lần, 4 trạng thái màn hình, chặn race condition tới form đặt sân chuẩn múi giờ GMT+7&rarr;UTC — rồi đóng gói <strong>Mốc dự án 4</strong> cho đúng đề tài bạn đăng ký ở Bài 0.7.</p>

<h3>1. Bối cảnh thực chiến: 48 giờ trước buổi review tích hợp Front End Iteration 1–2</h3>
<p>Hãy liên tưởng việc làm giao diện front end (giao diện người dùng chạy trên trình duyệt) theo nhóm giống như đóng nội thất cho một phòng ăn nhà hàng mà 5 anh thợ mộc mỗi người đóng một bộ bàn ghế nhưng không thống nhất kích thước. Từng chiếc bàn đứng riêng vẫn thấy ổn, nhưng ghép vào phòng thì ghế không đẩy vừa gầm bàn, cửa nhân viên mở thẳng vào khu khách, còn mỗi lần bếp hết món thì người phục vụ đứng đơ nhìn khách không nói một lời. Đó đúng là cảnh xảy ra ở môn WDP301 khi nhóm 4–6 sinh viên chia nhau code màn hình xuyên suốt Iteration 1–2 mà không có kiến trúc thư mục chung, không có một lớp API client (bộ gọi API dùng chung) và không thống nhất cách báo lỗi.</p>
<p>Bài lab này tổng hợp toàn bộ kiến thức <strong>Chương 4</strong> — nối đoạn khởi đầu của <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Bài 4.1</a> với cấu trúc thư mục, bộ theme (giao diện thống nhất), component dùng chung và định tuyến nhiều vai trò của <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Bài 4.2</a>, cùng lớp API client, 4 trạng thái màn hình, validate 2 lớp và bảng lỗi tích hợp của <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a>. Nội dung bám thẳng <strong>Buổi 11–30</strong> của đề cương Đại học FPT (<strong>FLM sylID 12037</strong>, pha <strong>CONSTRUCTION — Iteration 1–2</strong>: thiết kế giao diện, lập trình React + Bootstrap, tự kiểm và tích hợp FE–BE), phủ trực tiếp chuẩn đầu ra <strong>CLO3</strong> (lập trình web front end), <strong>CLO2</strong> (tổ chức module mã sạch), <strong>CLO4</strong> (kỷ luật làm việc nhóm) và <strong>CLO5</strong> (thuyết trình review). Bạn sẽ nắm chắc cách trả lời 4 câu hỏi kiến tạo FLM: <strong>CQ4.1</strong> (theme UI &amp; component dùng chung), <strong>CQ4.3</strong> (cây thư mục &amp; quy ước đặt tên), <strong>CQ6.1</strong> (dữ liệu, component, sự kiện từng màn) và <strong>CQ7.3</strong> (lỗi tích hợp FE–BE hay gặp). Lưu ý: tách bạch buổi review iteration định kỳ (Buổi 17–18, Buổi 29–30) với lịch chấm <strong>On-going Assessment 1/2</strong> cụ thể (mỗi lần 20%, 45 phút/nhóm, mục tiêu 180 LOC quy đổi mỗi sinh viên/iteration tính theo độ phức tạp &amp; chất lượng — hỏi giảng viên lớp lịch chấm và bảng quy đổi LOC chi tiết).</p>
<p>Tiếp nối mạch thực hành từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Lab 1</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Lab 2</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Lab 3</a>, bạn vào vai kỹ sư hỗ trợ <strong>Nhóm G07 — CourtBook</strong> (Hệ thống Đặt sân Cầu lông Khuôn viên Trường — cố ý tách khỏi 6 đề tài gợi ý ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a> để bạn thấy trọn quy trình kỹ thuật mà không bị lộ lời giải cho đề tài của chính mình). Backend Express 5 của nhóm sau Lab 3 đã vững với 4 vai trò (<code>GUEST</code>, <code>PLAYER</code>, <code>STAFF</code>, <code>ADMIN</code>) và 6 màn hình Iteration 1–2 (<code>SCR-01..SCR-06</code>). Thế nhưng chỉ còn 48 giờ trước buổi review, front end React của nhóm lại dính dày đặc bẫy ngầm: bấm F5 là bị đá oan về <code>/login</code>, 3 request gọi cùng lúc bắn ra 3 lệnh refresh tranh nhau, gõ tìm kiếm nhanh thì kết quả cũ chậm hơn đè mất kết quả mới, còn tải ảnh sân lên thì Express báo lỗi parse JSON.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d4-4-lab-a1.webp" alt="Minh hoạ hai trụ cột kiểm toán Chương 4 gồm kiến trúc giao diện định tuyến theo vai trò và lớp API client có làm mới token một lần đi qua cổng kiểm toán tự động để đóng gói Mốc dự án 4 đạt chuẩn"></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ cột 1 &middot; Bài 4.2</span> <span class="lz-t">Cấu trúc, Theme &amp; Route</span> <span class="lz-d">Luật phụ thuộc thư mục một chiều, token React-Bootstrap không nạp <code>bootstrap.bundle.min.js</code>, 5 component dùng chung, layout lồng nhau, <code>ProtectedRoute</code> chịu F5, trang <code>403</code>/<code>404</code> và chặn Open Redirect (Mục 1–6).</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 2 &middot; Bài 4.1 &amp; 4.3</span> <span class="lz-t">API Client, 4 Trạng thái &amp; Form</span> <span class="lz-d"><code>baseURL</code> từ biến môi trường + <code>credentials: 'include'</code>, single-flight refresh 401, 4 trạng thái màn hình, chống race condition bằng <code>AbortController</code>, đổi giờ GMT+7&rarr;UTC, ánh xạ <code>422</code>/<code>409</code> và CORS/<code>FormData</code> (Mục 7–14).</span></div>
  <div class="lz-step"><span class="lz-k">Cổng kiểm toán</span> <span class="lz-t">Bộ kiểm tự động 14 điểm</span> <span class="lz-d">Chạy thật trên Node.js kết nối thẳng backend Express 5 của Nhóm G07 — không đoán mò trước buổi review 45 phút.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc dự án 4</span> <span class="lz-t">Áp vào đề tài của bạn</span> <span class="lz-d">Chuyển nguyên cấu trúc, hợp đồng tích hợp và bằng chứng kiểm toán vào đề tài bạn đã chọn ở Bài 0.7 (gắn tag <code>m4-frontend-iter2-v1.0</code>).</span></div>
</div>

<p class="note-ct"><strong>Kiến thức nền &amp; liên kết học sâu:</strong> Nền tảng component và hook React đã học ở môn <a href="/academy/courses/front-end-web-development-with-react">FER202</a>; nếu muốn học chuyên sâu để đi làm hoặc phỏng vấn OJT, hãy kết hợp thêm <a href="/courses/react/learn?lessonSlug=rx-moc-7">React Mốc 7 (Layout, Chặn truy cập &amp; Cấu trúc mở rộng được)</a>, <a href="/courses/react/learn?lessonSlug=rx-14-1-xac-thuc">React 14.1 (Xác thực phía client &amp; 401 làm mới)</a>, <a href="/courses/react/learn?lessonSlug=rx-14-2-api-that">React 14.2 (Tích hợp API thật)</a> và <a href="/courses/authentication/learn?lessonSlug=auth-5-5-cuoc-dua-refresh">Authentication 5.5 (Cuộc đua refresh)</a>.</p>

<h3>2. Yêu cầu bài Lab: 6 việc cần hoàn thành để cứu Front End Nhóm G07</h3>
<p>Trước khi đọc mã khởi đầu bị lỗi, hãy nhìn toàn cảnh đường đi của một thao tác người dùng từ thanh địa chỉ URL qua chốt chặn route tới Express 5 rồi quay ngược về giao diện React:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span> <span class="lz-t">URL &amp; Chốt Route</span> <span class="lz-d">Khớp layout route &rarr; nếu <code>authStatus === 'loading'</code> thì chờ; ngược lại kiểm đăng nhập, vai trò (<code>403</code>) và lọc <code>?next=</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span> <span class="lz-t">Màn hình &amp; Bộ tải</span> <span class="lz-d">Hủy request lọc cũ bằng <code>AbortController</code> + <code>requestSeq</code>; chọn 1 trong 4 trạng thái qua <code>AsyncStateView</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span> <span class="lz-t">Lớp API Client chung</span> <span class="lz-d">Đọc <code>baseURL</code> từ biến môi trường, gắn <code>Bearer</code> từ RAM, gửi cookie và giữ nguyên boundary của <code>FormData</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span> <span class="lz-t">Refresh 401 một lần</span> <span class="lz-d">Khóa các request 401 song song vào chung 1 Promise <code>inflightRefresh</code>; thử lại đúng 1 lần (<code>_retry</code>) hoặc đăng xuất đúng 1 lần.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span> <span class="lz-t">Form &amp; Ánh xạ lỗi</span> <span class="lz-d">Validate phía client, đổi GMT+7 sang ISO UTC, đưa lỗi <code>422</code> xuống từng ô nhập và hiện banner rõ khi gặp <code>409</code>.</span></div>
</div>

<p>Nhiệm vụ của bạn là sửa sạch toàn bộ <strong>14 lỗi đỏ</strong> trong mã front end Nhóm G07 theo <strong>6 yêu cầu đánh số</strong> sau:</p>
<ol>
  <li><strong>Khóa kiến trúc phụ thuộc một chiều &amp; chuẩn giao diện React-Bootstrap (Mục 1 &amp; 6 — CQ4.1, CQ4.3):</strong>
    <ul>
      <li>Xóa sạch lệnh import chéo giữa các tính năng (<code>features/bookings</code> &rarr; <code>features/courts</code>) và lệnh import ngược từ thành phần chung lên tính năng (<code>components/common</code> &rarr; <code>features</code>).</li>
      <li>Khai báo đủ 5 component dùng chung bắt buộc: <code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, <code>ConfirmModal</code> và <code>AsyncStateView</code>.</li>
      <li>Tắt hoàn toàn <code>bootstrap.bundle.min.js</code> (vì React-Bootstrap tự quản lý đóng/mở DOM trong React), khai báo đủ biến màu Bootstrap 5.3 (<code>--bs-primary</code> + <code>.btn-primary --bs-btn-bg</code>) và bật cấu hình ESLint Flat Config + script kiểm định dạng Prettier (<code>format:check</code>).</li>
    </ul>
  </li>
  <li><strong>Hoàn thiện cây route lồng nhau, menu một nguồn, chốt F5, trang 403/404 và bộ lọc Open Redirect (Mục 2, 3, 4, 5 — CQ4.3):</strong>
    <ul>
      <li>Bỏ route <code>/courts</code> bị khai báo trùng, bổ sung màn hình Iteration 2 cho nhân viên check-in <code>SCR-06</code> (<code>/staff/bookings</code> cho <code>STAFF</code>, <code>ADMIN</code>), thêm <code>SYS-403</code> (<code>/forbidden</code>) và <code>SYS-404</code> (<code>*</code>), đồng thời loại <code>/admin/courts</code> khỏi menu của <code>PLAYER</code>.</li>
      <li>Khi <code>authStatus === 'loading'</code> (lúc người dùng vừa bấm F5 đang chờ khôi phục phiên), trả về <code>WAIT</code> (<code>FullPageSpinner</code>) thay vì đá oan về <code>/login</code>.</li>
      <li>Khi <code>PLAYER</code> đã đăng nhập mà gõ tay vào <code>/admin/courts</code> hoặc <code>/staff/bookings</code>, trả về <code>FORBIDDEN</code> (<code>/forbidden</code>), KHÔNG đẩy về <code>/login</code>. Khi <code>STAFF</code> đã đăng nhập vào <code>/login</code>, tự chuyển về trang chính <code>/staff/bookings</code>.</li>
      <li>Gia cố <code>sanitizeNextPath()</code> để chặn trọn 5 mũi tấn công Open Redirect (chuyển hướng mở sang trang lừa đảo): <code>https://...</code>, <code>//...</code>, <code>javascript:...</code>, mọi ký tự điều khiển ASCII (gồm cả <code>/&#92;t/evil.example</code> và <code>&#92;r&#92;n</code>) cùng mọi dấu <code>&#92;</code> ở bất kỳ vị trí nào, chỉ giữ lại đường dẫn nội bộ hợp lệ như <code>/my-bookings?page=2</code>.</li>
    </ul>
  </li>
  <li><strong>Gia cố lớp API client dùng chung với <code>baseURL</code> từ biến môi trường, single-flight 401 refresh và chống lặp vô hạn (Mục 7, 8, 9 — CQ6.1):</strong>
    <ul>
      <li>Dùng đúng <code>baseURL</code> truyền từ biến môi trường (tuyệt đối không gán cứng <code>http://localhost:3000/api/v1</code>) và luôn bật <code>credentials: 'include'</code> để trình duyệt đính kèm cookie <code>HttpOnly</code>.</li>
      <li>Dùng chung một Promise <code>inflightRefresh</code> (cơ chế <em>single-flight</em> — gộp nhiều lệnh gọi trùng thành đúng một chuyến bay) sao cho 3 request song song cùng gặp <code>401</code> chỉ gọi <code>POST /api/v1/auth/refresh</code> <strong>đúng 1 lần</strong> và cả 3 đều thử lại thành công (<code>200</code>).</li>
      <li>Không bao giờ kích hoạt refresh khi chính <code>/auth/login</code> trả <code>401</code> (sai mật khẩu); chỉ xóa access token khỏi RAM và gọi <code>onUnauthorized</code> <strong>đúng 1 lần duy nhất</strong> khi <code>/auth/refresh</code> thất bại với mã <code>401</code> hoặc <code>403</code> (phiên thật sự hết hạn/bị thu hồi). Với lỗi mạng hoặc <code>5xx</code> tạm thời khi refresh, giữ nguyên phiên và ném lỗi để màn hình hiện nút "Thử lại", không đăng xuất oan người dùng.</li>
    </ul>
  </li>
  <li><strong>Hoàn thiện 4 trạng thái màn hình bắt buộc &amp; hủy kết quả tìm kiếm cũ (Mục 10 &amp; 11 — CQ6.1):</strong>
    <ul>
      <li>Trong <code>resolveScreenState()</code>, tách rạch ròi <code>loading</code> lần đầu (hiện khung xương Skeleton) với tải lại nền khi đã có dữ liệu (<code>view: 'success', isRefetching: true</code> giữ nguyên bảng cũ không làm chớp trắng màn hình), bật <code>canRetry: true</code> lúc lỗi, và phân biệt <code>empty-filtered</code> ("Xóa bộ lọc") với <code>empty-initial</code> ("Đặt sân đầu tiên").</li>
      <li>Trong <code>createFilteredListLoader()</code>, dùng <code>AbortController</code> (bộ điều khiển hủy yêu cầu mạng) kèm bộ đếm thứ tự <code>requestSeq</code> để phản hồi chậm của từ khóa cũ <code>"San A"</code> không bao giờ ghi đè lên kết quả mới <code>"San B"</code>.</li>
    </ul>
  </li>
  <li><strong>Validate form đặt sân 2 lớp, đổi múi giờ GMT+7 &rarr; ISO UTC và ánh xạ lỗi <code>422</code>/<code>409</code> (Mục 12 &amp; 13 — CQ6.1, CQ7.3):</strong>
    <ul>
      <li>Đổi cặp ngày + giờ Việt Nam (<code>'2026-12-10'</code>, <code>'18:00'</code>) sang chuỗi ISO UTC chuẩn (<code>'2026-12-10T11:00:00.000Z'</code>), đồng thời bắt gọn ngày tràn lịch kiểu <code>2026-02-30</code>.</li>
      <li>Chặn sớm các trường sai ngay phía client trước khi gọi mạng; ánh xạ phản hồi <code>422 VALIDATION_ERROR</code> (<code>error.details</code>) của Express 5 xuống từng ô lỗi <code>fieldErrors</code> và ánh xạ <code>409 SLOT_CONFLICT</code> thành banner rõ ràng kèm cờ <code>shouldHighlightSlot: true</code>.</li>
    </ul>
  </li>
  <li><strong>Kiểm chứng whitelist CORS kèm credentials &amp; giữ nguyên header <code>FormData</code> khi tải ảnh (Mục 14 — CQ7.3):</strong>
    <ul>
      <li>Kiểm tra origin lạ bị từ chối rõ ràng <code>403</code> và không có header <code>Access-Control-Allow-Origin</code>; origin trong whitelist nhận đúng <code>Access-Control-Allow-Origin</code> cụ thể kèm <code>Access-Control-Allow-Credentials: true</code> (bắt buộc khi client bật <code>credentials: 'include'</code> dùng cookie <code>HttpOnly</code>); đồng thời API client KHÔNG BAO GIỜ ép <code>Content-Type: application/json</code> khi gửi <code>FormData</code>.</li>
    </ul>
  </li>
</ol>

<p><strong>Bảng tra nhanh lỗi tích hợp FE–BE hay gặp (CQ7.3):</strong> Hễ trình duyệt và Express "không khớp nhịp" trong Iteration 2, hãy dò ngay 4 dòng này trước:</p>
<table>
  <thead>
    <tr><th>Triệu chứng trên Trình duyệt / DevTools</th><th>Nguyên nhân gốc</th><th>Cách sửa đúng (FE &amp; BE)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>CORS error ở Console dù backend log trả <code>200</code></strong> (hoặc cookie refresh không gửi kèm)</td><td>Client bật <code>credentials: 'include'</code> / <code>withCredentials: true</code> nhưng backend thiếu <code>Access-Control-Allow-Credentials: true</code>, trả về <code>*</code>, hoặc cookie thiếu cờ <code>SameSite</code>/<code>Secure</code> phù hợp.</td><td>Cấu hình Express bằng <code>cors({ origin: whitelist, credentials: true })</code> (origin cụ thể, tuyệt đối không <code>*</code>). Đặt cookie refresh có <code>HttpOnly</code>, <code>SameSite=Lax</code> (hoặc <code>SameSite=None; Secure</code> khi khác site qua HTTPS), và lưu ý phòng chống CSRF (giả mạo yêu cầu liên trang) vì trình duyệt tự đính kèm cookie.</td></tr>
    <tr><td><strong>Lỗi <code>400 INVALID_JSON_BODY</code> khi tải ảnh/tệp</strong></td><td>Lớp API client chung gán cứng <code>Content-Type: application/json</code> cho cả <code>FormData</code>.</td><td>Xóa header <code>Content-Type</code> mỗi khi <code>body instanceof FormData</code> để trình duyệt tự sinh <code>multipart/form-data; boundary=...</code>.</td></tr>
    <tr><td><strong>Giờ đặt sân lệch đúng 7 tiếng</strong> (đặt 18:00 lưu thành 18:00Z &rarr; hiện 01:00 hôm sau, hoặc DB đúng 11:00Z nhưng UI in 11:00)</td><td>Chiều gửi đi dùng chuỗi trần không có <code>+07:00</code>, hoặc chiều hiển thị quên đổi từ UTC sang <code>Asia/Ho_Chi_Minh</code>.</td><td>Gắn tường minh <code>+07:00</code> để đổi sang ISO UTC (<code>Z</code>) trước khi gửi, và đổi ngược từ UTC sang GMT+7 khi hiển thị.</td></tr>
    <tr><td><strong>Đang dùng tự văng đăng nhập lúc hết token hoặc mạng chập chờn</strong></td><td>Nhiều request 401 song song bắn nhiều lệnh refresh (vỡ rotation) hoặc lỗi mạng/<code>500</code> lúc refresh bị coi như phiên chết.</td><td>Khóa các request 401 vào chung 1 Promise <code>inflightRefresh</code> và chỉ gọi <code>onUnauthorized()</code> khi refresh trả <code>401</code>/<code>403</code>.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng <code>ProtectedRoute</code> là tường bảo mật thật, bấm F5 bị đá oan về <code>/login</code> và đẩy lỗi <code>403</code> quay lại <code>/login</code>.</strong> Ba lỗi này gần như buổi demo Iteration 2 nào cũng có nhóm mắc. Thứ nhất, ẩn đường dẫn bằng React Router chỉ giúp <em>trải nghiệm người dùng (UX)</em> — kẻ xấu có thể bỏ qua React và gọi thẳng <code>DELETE /api/v1/courts/crt-01</code> bằng <code>curl</code>, nên lớp bảo mật thật luôn phải đặt ở middleware Express (<code>requireAuth</code>, <code>requireRole</code>, Anti-IDOR từ Lab 3). Thứ hai, khi bấm F5, state trong RAM bị đặt lại về <code>user = null</code> trong lúc <code>/auth/refresh</code> đang chạy; nếu <code>ProtectedRoute</code> kiểm <code>if (!user)</code> trước khi kiểm <code>authStatus === 'loading'</code>, cứ bấm F5 là bị đá ra trang đăng nhập. Thứ ba, nếu <code>PLAYER</code> đã đăng nhập gõ nhầm <code>/admin/courts</code> mà bạn đẩy họ về <code>/login</code> (trong khi <code>/login</code> lại đẩy người đã đăng nhập đi chỗ khác), ứng dụng sẽ nhảy vòng vòng thay vì hiện rõ trang <code>403 Forbidden</code>.</p></div>

<h3>3. Mã khởi đầu &amp; chạy bộ kiểm toán thấy 14 lỗi đỏ ngay trên máy</h3>
<p>Dưới đây là tệp mã khởi đầu còn lỗi của Nhóm G07 (<code>chay/wdp301-d4-4-lab/frontend.loi.mjs</code>). Mỗi lỗi bên trong đều được chép lại từ đúng những lỗi đồ án sinh viên hay vướng ngay sát ngày chấm On-going Assessment 2. Hãy đọc lướt và tự đoán xem từng đoạn code sẽ làm đỏ mục kiểm toán nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d4-4-lab/frontend.loi.mjs (Mã khởi đầu cố tình gài 14 lỗi)</span>

export const architectureManifest = {
  <span class="tok-comment">// LỖI 1: Import chéo giữa hai feature và component dùng chung import ngược lên feature</span>
  imports: [
    { from: 'features/bookings/BookingPage.jsx', to: 'features/courts/CourtCard.jsx' },
    { from: 'components/common/DataTable.jsx', to: 'features/bookings/bookingApi.js' },
  ],
  sharedComponents: ['DataTable', 'FormField'], <span class="tok-comment">// Thiếu PaginationBar, ConfirmModal, AsyncStateView</span>
  <span class="tok-comment">// LỖI 6: Nạp bootstrap.bundle.min.js song song với React + thiếu --bs-btn-bg + chưa có ESLint/Prettier</span>
  themeConfig: {
    uiLibrary: 'react-bootstrap',
    loadsBootstrapJsBundle: true,
    cssTokens: ['--bs-primary'],
    hasEslintFlatConfig: false,
    hasPrettierCheckScript: false,
  },
};

<span class="tok-comment">// LỖI 2: Trùng /courts, thiếu SCR-06 (/staff/bookings), SYS-403 (/forbidden), SYS-404 (*), lộ menu Admin cho PLAYER</span>
export const routeTree = [
  {
    layout: 'PublicLayout',
    children: [
      { path: '/courts', screenId: 'SCR-01', component: 'CourtsPage', access: 'public', navLabel: 'Danh sach san', navRoles: ['GUEST', 'PLAYER', 'STAFF', 'ADMIN'] },
      { path: '/courts', screenId: 'SCR-01-DUP', component: 'CourtsPromoPage', access: 'public' },
    ],
  },
  {
    layout: 'AuthLayout',
    children: [
      { path: '/login', screenId: 'SCR-02', component: 'LoginPage', access: 'guestOnly' },
      { path: '/register', screenId: 'SCR-02', component: 'RegisterPage', access: 'guestOnly' },
    ],
  },
  {
    layout: 'DashboardLayout',
    children: [
      { path: '/courts/:id/book', screenId: 'SCR-03', component: 'BookCourtPage', access: 'protected', allowedRoles: ['PLAYER'] },
      { path: '/my-bookings', screenId: 'SCR-04', component: 'MyBookingsPage', access: 'protected', allowedRoles: ['PLAYER'], navLabel: 'Lich cua toi', navRoles: ['PLAYER'] },
      { path: '/admin/courts', screenId: 'SCR-05', component: 'AdminCourtsPage', access: 'protected', allowedRoles: ['ADMIN'], navLabel: 'Quan tri san', navRoles: ['ADMIN', 'PLAYER'] },
    ],
  },
];

<span class="tok-comment">// LỖI 5: Không lọc nextPath -&gt; dính lỗ hổng Open Redirect!</span>
export function sanitizeNextPath(rawNext, fallback = '/courts') {
  return rawNext || fallback;
}

export function flattenRoutes(tree) {
  return tree.flatMap((group) =&gt; group.children.map((r) =&gt; ({ ...r, layout: group.layout })));
}

<span class="tok-comment">// LỖI 3 &amp; 4: F5 (loading) đá oan về /login; sai role cũng đẩy về /login thay vì /forbidden</span>
export function evaluateRouteAccess({ routes, fullPath, user, authStatus = 'ready' }) {
  const pathname = fullPath.split('?')[0];
  const matched = routes.find((r) =&gt; {
    if (r.path === pathname) return true;
    const pSegs = r.path.split('/');
    const uSegs = pathname.split('/');
    if (pSegs.length !== uSegs.length) return false;
    return pSegs.every((seg, i) =&gt; seg.startsWith(':') || seg === uSegs[i]);
  });

  if (!matched) return { decision: 'ALLOW', screenId: 'BLANK', component: 'EmptyDiv' };
  if (matched.access === 'public' || matched.access === 'guestOnly') {
    return { decision: 'ALLOW', screenId: matched.screenId, component: matched.component };
  }
  if (!user) {
    return { decision: 'REDIRECT', to: &#96;/login?next=&#36;{encodeURIComponent(sanitizeNextPath(fullPath))}&#96; };
  }
  if (!matched.allowedRoles.includes(user.role)) {
    return { decision: 'REDIRECT', to: '/login' };
  }
  return { decision: 'ALLOW', screenId: matched.screenId, component: matched.component };
}

export function getNavItemsForRole(tree, role) {
  return flattenRoutes(tree)
    .filter((r) =&gt; r.navLabel &amp;&amp; Array.isArray(r.navRoles) &amp;&amp; r.navRoles.includes(role))
    .map((r) =&gt; ({ label: r.navLabel, to: r.path }));
}

<span class="tok-comment">// LỖI 7, 8, 9, 14: Hardcode baseURL, thiếu credentials:'include', thiếu khóa single-flight, ép JSON cho FormData</span>
export function createApiClient({ baseURL, getAccessToken, setAccessToken, onUnauthorized = () =&gt; {}, fetchImpl = globalThis.fetch }) {
  const effectiveBase = 'http://localhost:3000/api/v1';

  async function request(path, options = {}) {
    const { method = 'GET', body, headers = {} } = options;
    const finalHeaders = { Accept: 'application/json', 'Content-Type': 'application/json', ...headers };
    const token = getAccessToken();
    if (token) finalHeaders.Authorization = &#96;Bearer &#36;{token}&#96;;

    const res = await fetchImpl(&#96;&#36;{effectiveBase}&#36;{path}&#96;, {
      method,
      headers: finalHeaders,
      body: body !== undefined ? (typeof FormData !== 'undefined' &amp;&amp; body instanceof FormData ? body : JSON.stringify(body)) : undefined,
    });

    const payload = await res.json().catch(() =&gt; null);
    if (res.ok) return payload;

    if (res.status === 401) {
      const refRes = await fetchImpl(&#96;&#36;{effectiveBase}/auth/refresh&#96;, { method: 'POST' });
      const refPayload = await refRes.json().catch(() =&gt; null);
      if (refRes.ok &amp;&amp; refPayload?.data?.accessToken) {
        setAccessToken(refPayload.data.accessToken);
        return request(path, options);
      }
      onUnauthorized('SESSION_EXPIRED');
    }

    const err = new Error(payload?.error?.message || 'Request failed');
    err.status = res.status;
    err.code = payload?.error?.code || &#96;HTTP_&#36;{res.status}&#96;;
    err.details = payload?.error?.details || [];
    throw err;
  }

  return {
    effectiveBase,
    usesCredentialsInclude: false,
    request,
    get: (p, o) =&gt; request(p, { ...o, method: 'GET' }),
    post: (p, b, o) =&gt; request(p, { ...o, method: 'POST', body: b }),
  };
}

<span class="tok-comment">// LỖI 10, 11, 12, 13: Thiếu trạng thái UI, không dùng AbortController, chuỗi giờ thiếu +07:00, lỗi in thô</span>
export function resolveScreenState({ isLoading, error, items = [] }) {
  if (isLoading) return { view: 'loading', showSkeleton: true, isRefetching: false };
  if (error) return { view: 'error', message: String(error), canRetry: false };
  if (items.length === 0) return { view: 'empty', emptyKind: 'generic' };
  return { view: 'success', items, isRefetching: false };
}

export function createFilteredListLoader(fetcher) {
  let latestItems = [];
  return {
    async search(query) {
      const items = await fetcher(query, { signal: undefined });
      latestItems = items;
      return latestItems;
    },
    getItems() { return latestItems; },
  };
}

export function vnDateTimeToUtcIso(dateStr, timeStr) { return &#96;&#36;{dateStr} &#36;{timeStr}&#96;; }
export function validateBookingForm() { return { valid: true, fieldErrors: {} }; }
export function mapApiErrorToUi(err) {
  return { bannerMessage: String(err), fieldErrors: {}, shouldHighlightSlot: false };
}</code></pre>

<p>Giờ hãy chạy bộ kiểm toán 14 điểm trên bản mã khởi đầu này:</p>
<pre><code class="language-bash">node chay/wdp301-d4-4-lab/01-kiem-toan-ban-loi.mjs</code></pre>

<div class="out">=== KIEM TOAN CHUONG 4 — BAN KHOI DAU (CON LOI) ===
Du an: G07 — CourtBook | Iteration 1-2 (B11-B30) — Front End React SPA &amp; Tich hop FE-BE
Tong so kiem tra: 14 | Dat: 0 | Loi nang: 14

--- CHI TIET 14 HANG MUC KIEM TOAN ---
  1. [FAIL] [4.2-ARCH-DEPS] Vi pham kien truc (violations=[cross-feature bookings-&gt;courts, common-&gt;features (components/common/DataTable.jsx)], thieuShared=[PaginationBar, ConfirmModal, AsyncStateView]).
  2. [FAIL] [4.2-ROUTE-COVERAGE] Loi cay route/menu (dup=[/courts], thieu=[SCR-06, SYS-403, SYS-404], loAdminMenu=true).
  3. [FAIL] [4.2-PROTECTED-F5] F5/Guest guard sai (f5=REDIRECT-&gt;/login?next=%2Fmy-bookings%3Fstatus%3DCONFIRMED, guest=REDIRECT-&gt;/login?next=%2Fmy-bookings%3Fstatus%3DCONFIRMED).
  4. [FAIL] [4.2-ROLE-403] Sai phan quyen route (admin=REDIRECT:/login, login=ALLOW:undefined, 404=ALLOW).
  5. [FAIL] [4.2-OPEN-REDIRECT] Lo hong Open Redirect (https-&gt;https://evil.example/phish, //-&gt;//evil.example/steal, /&#92;-&gt;/&#92;evil.example, js-&gt;javascript:alert(1), tab-&gt;/&#92;t/evil.example).
  6. [FAIL] [4.2-THEME-BOOTSTRAP] Cau hinh UI/Lint sai (bundleJs=true, btnToken=false, eslint=false, prettier=false).
  7. [FAIL] [4.3-BASEURL-ENV] Hardcode baseURL (http://localhost:3000/api/v1) hoac thieu credentials: 'include' (false).
  8. [FAIL] [4.3-SINGLE-FLIGHT-401] 3 request 401 song song that bai: TOKEN_EXPIRED (refreshCalls=3).
  9. [FAIL] [4.3-NO-INFINITE-LOOP] Loi xu ly phien het han (badLoginRefresh=1, refreshCalls=3, logoutEvents=3, tokenCleared=false, keptOn500=false).
  10. [FAIL] [4.3-FOUR-STATES] Thieu trang thai UI (refetchView=loading, isRefetching=false, canRetry=false, emptyKind=generic).
  11. [FAIL] [4.3-RACE-CONDITION] Loi race condition: response cu ghi de thanh 'San A'.
  12. [FAIL] [4.3-FORM-TIMEZONE] Loi form/mui gio (badValid=true, utcIso='2026-12-10 18:00').
  13. [FAIL] [4.3-ERROR-MAPPING] Anh xa 422/409 chua dung (f422=0, highlight409=false).
  14. [FAIL] [4.3-INTEGRATION-CORS-CT] Loi tich hop FormData/CORS: INVALID_JSON_BODY

KET QUA: KHONG DAT (FAIL — phai sua het loi nang truoc khi nop Moc 4)</div>

<p>Để ý Mục #14: vì API client bị lỗi ép cứng <code>Content-Type: application/json</code> ngay cả khi gửi tệp <code>FormData</code>, middleware <code>express.json()</code> của Express cố giải mã nội dung multipart như JSON và lập tức trả về <code>400 INVALID_JSON_BODY</code>! Trên máy cá nhân cài Node 22 LTS, bạn còn có thể chạy bản kiểm HTTP độc lập (<code>audit-local.mjs</code>, tự mở cổng thật <code>127.0.0.1:0</code> của Express 5 rồi gọi bằng <code>fetch()</code> chuẩn của Node 22 mà không cần công cụ hỗ trợ nào):</p>
<pre><code class="language-bash"><span class="tok-comment"># Chạy trực tiếp trên máy tính của bạn (Node 22 LTS) để so bản lỗi và bản chuẩn</span>
node chay/wdp301-d4-4-lab/audit-local.mjs chay/wdp301-d4-4-lab/frontend.loi.mjs
node chay/wdp301-d4-4-lab/audit-local.mjs chay/wdp301-d4-4-lab/frontend.chuan.mjs</code></pre>

<p><strong>Vì sao các tệp khởi đầu viết bằng JavaScript thuần chứ chưa viết JSX?</strong> Tách phần quyết định route (<code>evaluateRouteAccess</code>), khóa refresh API (<code>createApiClient</code>) và máy trạng thái màn hình (<code>resolveScreenState</code>, <code>createFilteredListLoader</code>) thành hàm thuần giúp Node.js chạy kiểm toán trọn 14 tiêu chí với Express 5 thật trong chưa đầy 1 giây — đồng thời giữ component React rất gọn. Ở phần Lời giải tham khảo cuối bài có sẵn 2 đoạn React JSX ngắn (~15 dòng mỗi đoạn cho <code>ProtectedRoute.jsx</code> và <code>CourtsPage.jsx</code>) hướng dẫn nối thẳng các hàm thuần này vào <code>&lt;Navigate&gt;</code>, <code>&lt;Outlet&gt;</code> và <code>useEffect</code> cleanup.</p>

<div class="callout danger"><p><strong>Góc nhìn kẻ xấu — Những lỗi front end này bị khai thác thật ngoài đời như thế nào:</strong></p>
<ul>
  <li><strong>Lừa đảo qua Open Redirect &amp; chiêu chèn ký tự Tab (Mục #5):</strong> Kẻ xấu gửi đường link có tên miền trường trông rất uy tín: <code>https://courtbook.fpt.edu.vn/login?next=//evil.example/fake-login</code> — hoặc lén chèn ký tự tab như <code>/&#92;t/evil.example</code>. Vì trình duyệt tự lược bỏ ký tự tab/điều khiển khi phân tích URL, <code>/&#92;t/evil.example</code> âm thầm biến thành <code>//evil.example</code>, đưa sinh viên vừa đăng nhập thẳng sang trang giả mạo! Cách phòng: chỉ chấp nhận đường dẫn tương đối bắt đầu bằng đúng 1 dấu <code>/</code> (không phải <code>//</code>) và từ chối mọi ký tự điều khiển ASCII cùng mọi dấu <code>&#92;</code> ở bất kỳ vị trí nào bằng <code>/[&#92;u0000-&#92;u001f&#92;u007f&#92;&#92;]/</code>.</li>
  <li><strong>Vượt mặt <code>ProtectedRoute</code> và validate form phía client (Mục #4 &amp; #12):</strong> Nhiều nhóm nghĩ "em đã giấu nút Admin và chặn <code>durationMinutes</code> bằng React rồi nên an toàn". Kẻ xấu mở DevTools (công cụ nhà phát triển trình duyệt) hoặc gõ lệnh <code>curl</code> bắn thẳng vào Express, bỏ qua hoàn toàn React. Cách phòng: chốt route và validate phía client chỉ để mượt trải nghiệm; middleware Express (<code>requireRole</code>, Anti-IDOR, schema validation) mới là hàng rào bảo mật bắt buộc.</li>
  <li><strong>Đánh cắp phiên qua XSS &amp; bão Refresh Race (Mục #7 &amp; #8):</strong> Cất refresh token trong <code>localStorage</code> khiến bất kỳ đoạn mã XSS (chèn mã độc JavaScript) nào cũng lấy trọn phiên 7 ngày chỉ bằng một dòng <code>localStorage.getItem('refreshToken')</code>. Giữ refresh token trong cookie <code>HttpOnly</code> (gửi tự động qua <code>credentials: 'include'</code>) kết hợp access token trong RAM và khóa single-flight refresh giúp giảm cả rủi ro XSS lẫn lỗi tự hủy phiên oan khi xoay vòng token.</li>
</ul></div>

<h3>4. Gợi ý theo 3 bậc — chỉ đọc bậc sau khi bị kẹt</h3>
<p>Hãy tự mở bản sao của <code>frontend.loi.mjs</code> và sửa từng mục trước. Đọc Bậc 1 để lấy hướng thiết kế; chỉ xem tiếp Bậc 2 và Bậc 3 khi bị kẹt ở một mục đỏ quá 10 phút.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 &middot; Hướng nghĩ</span><span class="lz-v">Tách sạch mã thành 3 module đúng tinh thần CQ4.3: (1) <code>routes</code> (bản khai báo kiến trúc + cây route + chốt bảo vệ + menu), (2) <code>apiClient</code> (khóa single-flight refresh + xử lý <code>FormData</code>), và (3) <code>screenState</code> (4 trạng thái UI + <code>AbortController</code> + validate form/múi giờ/ánh xạ lỗi). Hãy xử lý xong Mục 1–6 trước khi đụng sang phần gọi mạng.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 &middot; Khoanh vùng bẫy</span><span class="lz-v"><strong>Mục 3, 4 &amp; 5:</strong> Kiểm <code>authStatus === 'loading'</code> TRƯỚC khi kiểm <code>if (!user)</code>; trả <code>{ decision: 'FORBIDDEN', to: '/forbidden' }</code> khi sai role; trong nhánh <code>guestOnly</code> nhớ kiểm <code>if (user)</code> để đưa về trang chủ theo vai trò; từ chối mọi ký tự điều khiển và dấu <code>&#92;</code> ở mọi vị trí bằng <code>/[&#92;u0000-&#92;u001f&#92;u007f&#92;&#92;]/</code> để chặn cả <code>/&#92;t/evil.example</code>.<br><strong>Mục 8 &amp; 9:</strong> Tạo biến closure <code>let inflightRefresh = null</code> và dọn sạch trong <code>finally</code>. Bỏ qua nhánh refresh nếu <code>path === '/auth/login'</code>, <code>path === '/auth/refresh'</code> hoặc <code>_retry === true</code>. Trong khối <code>catch</code> của <code>inflightRefresh</code>, CHỈ xóa token và gọi <code>onUnauthorized()</code> khi <code>refreshErr?.status === 401 || refreshErr?.status === 403</code> — còn lỗi mạng/<code>5xx</code> thì giữ phiên và ném lỗi để UI hiện "Thử lại".<br><strong>Mục 12:</strong> JavaScript âm thầm biến <code>new Date('2026-02-30T18:00:00+07:00')</code> thành ngày 2 tháng 3! Sau khi parse, nhớ kiểm đối chiếu ngược lại ngày lịch Việt Nam để bắt ngày tràn.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 &middot; Gần lời giải</span><span class="lz-v"><strong>Mục 11:</strong> Kết hợp cả <code>activeController.abort()</code> lẫn mã thứ tự tăng dần <code>const mySeq = ++seq</code>; sau khi <code>await fetcher(query, { signal })</code> xong, bỏ qua kết quả nếu <code>controller.signal.aborted || mySeq !== seq</code>.<br><strong>Mục 14:</strong> Chỉ gán <code>finalHeaders['Content-Type'] = 'application/json'</code> khi <code>!(body instanceof FormData)</code>; ngược lại nếu là <code>FormData</code> thì xóa hẳn header <code>Content-Type</code> để trình duyệt tự gắn <code>multipart/form-data; boundary=...</code>.</span></div>
</div>

<h3>5. Rubric chấm điểm (thang 10) — tự chấm như giảng viên</h3>
<p>Trước khi xem lời giải tham khảo hoặc gắn tag nộp Mốc dự án 4, hãy tự chấm công tâm theo bảng 5 tiêu chí tổng <strong>10,0 điểm</strong> dưới đây. Lưu ý: đây là rubric tự kiểm của bài Lab 4; thang điểm chính thức cho các buổi On-going Assessment và bảng quy đổi LOC do giảng viên lớp quyết định.</p>

<table>
  <thead>
    <tr><th>Tiêu chí (Gắn FLM)</th><th>Điểm</th><th>Đạt tối đa</th><th>Đạt một phần</th><th>Chưa đạt</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Kiến trúc module, token React-Bootstrap &amp; Lint</strong><br>(Mục 1, 6 &middot; CQ4.1, CQ4.3)</td><td><strong>2,0</strong></td><td>Không có import chéo/ngược; đủ 5 component dùng chung; tắt <code>bootstrap.bundle.min.js</code>; đủ <code>--bs-primary</code> + <code>--bs-btn-bg</code>; đạt ESLint Flat Config + Prettier check.</td><td>Có chia thư mục nhưng còn 1–2 chỗ import chéo hoặc quên biến màu nút Bootstrap 5.3 / chưa có script kiểm Prettier.</td><td>Đổ dồn mọi file vào một thư mục, nạp <code>bootstrap.bundle.min.js</code> hoặc lint còn lỗi đỏ.</td></tr>
    <tr><td><strong>2. Định tuyến nhiều vai trò, chốt F5, 403/404 &amp; Open Redirect</strong><br>(Mục 2, 3, 4, 5 &middot; CQ4.3)</td><td><strong>2,0</strong></td><td>Phủ đủ <code>SCR-01..06</code> + <code>SYS-403</code>/<code>SYS-404</code>, 0 trùng path; menu sinh theo role từ 1 nguồn; F5 chờ mượt; sai role vào <code>403</code>; chặn trọn 5 mũi Open Redirect (gồm cả <code>/&#92;t/evil</code>).</td><td>Route bảo vệ chạy được ca thường nhưng F5 đá về <code>/login</code>, sai role đá về <code>/login</code> hoặc <code>//evil.example</code> / <code>/&#92;t/evil</code> lọt qua <code>?next=</code>.</td><td>Không có chốt bảo vệ theo vai trò, thiếu <code>403</code>/<code>404</code> hoặc lộ link Admin trên menu người chơi.</td></tr>
    <tr><td><strong>3. Lớp API Client &amp; Single-flight 401 Refresh</strong><br>(Mục 7, 8, 9 &middot; CQ6.1)</td><td><strong>2,5</strong></td><td><code>baseURL</code> từ env + <code>credentials: 'include'</code>; 3 request 401 song song chỉ gọi <code>/auth/refresh</code> đúng 1 lần và cả 3 đều về <code>200</code>; phiên thu hồi (<code>401</code>/<code>403</code>) không lặp vô hạn và chỉ logout 1 lần, còn lỗi mạng/<code>5xx</code> giữ phiên để Thử lại; login 401 không refresh.</td><td>Đã gắn Bearer token và refresh được 1 request tuần tự, nhưng 3 request song song bắn 3 lệnh refresh hoặc lỗi <code>500</code> tạm thời làm đăng xuất oan.</td><td>Rải <code>fetch</code>/<code>axios</code> khắp các trang, hardcode localhost hoặc rơi vào vòng lặp 401 vô hạn.</td></tr>
    <tr><td><strong>4. Bốn trạng thái màn hình, chống Race &amp; Form 2 lớp</strong><br>(Mục 10, 11, 12, 13 &middot; CQ6.1)</td><td><strong>2,0</strong></td><td>Đủ 4 trạng thái + tải lại nền <code>isRefetching</code> + tách <code>empty-filtered</code>/<code>empty-initial</code>; hủy kết quả tìm kiếm cũ; validate client + đổi GMT+7&rarr;UTC chuẩn; ánh xạ mượt <code>422</code> &amp; <code>409</code>.</td><td>Có hiện loading/error cơ bản nhưng gõ tìm kiếm nhanh bị ghi đè dữ liệu cũ, lệch múi giờ 7 tiếng hoặc <code>409</code> chỉ báo chuỗi lỗi chung chung.</td><td>Màn hình trắng trơn khi lỗi/rỗng, bỏ trống validate client hoặc crash giao diện khi gặp <code>409</code>/<code>422</code>.</td></tr>
    <tr><td><strong>5. Tích hợp FE–BE (CORS, FormData) &amp; Hồ sơ Mốc 4</strong><br>(Mục 14 &middot; CQ7.3, CLO4/5)</td><td><strong>1,5</strong></td><td>Kiểm chứng whitelist CORS + <code>Access-Control-Allow-Credentials: true</code>; upload <code>FormData</code> giữ đúng multipart boundary; hồ sơ Mốc 4 đầy đủ cho đề tài của chính bạn kèm MR GitLab, tag <code>m4-frontend-iter2-v1.0</code> và phân bổ mã đều theo lát cắt dọc.</td><td>Vượt 14/14 bài kiểm toán trên mẫu G07 nhưng chưa áp đủ sang đề tài nhóm hoặc thiếu ảnh chứng cứ Network tab.</td><td>Upload <code>FormData</code> vỡ <code>400</code>/<code>500</code>, CORS phản chiếu mọi Origin (<code>origin: true</code>) kèm credentials hoặc chưa whitelist origin, hoặc thiếu sản phẩm nộp cho đề tài riêng.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ép cứng <code>Content-Type: application/json</code> cho <code>FormData</code>, parse ngày giờ không ghi rõ múi giờ và nạp <code>bootstrap.bundle.min.js</code> trong React.</strong> Ba lỗi rất hay ngốn sạch thời gian ngay đêm trước buổi demo. Thứ nhất, đặt mặc định <code>'Content-Type': 'application/json'</code> trong lớp API client sẽ phá hỏng mọi chức năng upload ảnh vì trình duyệt không thể tự sinh chuỗi ngăn cách <code>multipart/form-data; boundary=...</code>. Thứ hai, <code>new Date('2026-12-10T18:00')</code> không có offset sẽ được hiểu theo múi giờ của máy đang chạy nó (trình duyệt của người dùng ở múi giờ khác, hoặc máy chủ UTC nếu gửi chuỗi trần kiểu <code>'2026-12-10 18:00'</code> lên cho server tự parse). Muốn đúng ở mọi nơi, phải luôn ghi rõ <code>+07:00</code> trước khi gọi <code>.toISOString()</code> để gửi ISO UTC (<code>Z</code>), rồi đổi từ UTC về giờ Việt Nam khi hiển thị. Thứ ba, nạp <code>bootstrap.bundle.min.js</code> khiến JavaScript thuần của Bootstrap tự sửa DOM của modal và dropdown sau lưng React — hãy chỉ dùng component của <code>react-bootstrap</code> kèm tệp CSS của Bootstrap.</p></div>

<h3>6. 🛠 Mốc dự án 4: Hoàn thiện Front End Iteration 1–2 cho đề tài của chính bạn</h3>
<p>Bây giờ hãy áp đúng kiến trúc 2 trụ cột Chương 4 vào <strong>đề tài xuyên suốt bạn đã đăng ký ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a></strong> (kết nối thẳng với backend Express 5 đã gia cố bảo mật ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Mốc dự án 3</a>). Bảng sau dịch rõ Mốc 4 sang trọn bộ 6 đề tài gợi ý và Ô tự chọn số 7:</p>

<table>
  <thead>
    <tr><th>#</th><th>Đề tài bạn đăng ký (Bài 0.7)</th><th>Layout &amp; Chốt Route theo vai trò (Bài 4.2)</th><th>Component dùng chung &amp; 4 Trạng thái (Bài 4.2–4.3)</th><th>Form cốt lõi + Tích hợp <code>409</code>/<code>422</code> (Bài 4.3)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td><strong>Đặt lịch phòng khám</strong> <em>(đề tài mẫu bài dạy)</em></td><td><code>PublicLayout</code> (<code>/doctors</code>), <code>AuthLayout</code>, <code>DashboardLayout</code> cho <code>PATIENT</code>, <code>RECEPTIONIST</code>, <code>DOCTOR</code>, <code>ADMIN</code> + <code>/forbidden</code>.</td><td><code>DataTable</code> + <code>PaginationBar</code> cho danh sách bác sĩ/lịch hẹn; <code>AsyncStateView</code> + <code>AbortController</code> khi lọc chuyên khoa.</td><td>Form đặt lịch đổi GMT+7&rarr;UTC, ánh xạ <code>422</code> từng ô và <code>409 SLOT_CONFLICT</code> tô nổi ô giờ trùng.</td></tr>
    <tr><td><strong>2</strong></td><td><strong>Bán vé sự kiện</strong></td><td>Danh mục sự kiện công khai; luồng mua vé cho <code>BUYER</code>; không gian quản lý cho <code>ORGANIZER</code>; kiểm duyệt cho <code>ADMIN</code>.</td><td><code>AsyncStateView</code> tách rõ <code>empty-filtered</code> khi lọc ngày/thành phố; <code>ConfirmModal</code> trước khi hủy vé.</td><td>Form mua vé khóa nút chống bấm đúp (<code>isSubmitting</code>), xử lý gọn <code>409 OUT_OF_STOCK</code> + tải ảnh poster bằng <code>FormData</code>.</td></tr>
    <tr><td><strong>3</strong></td><td><strong>Đặt phòng Homestay</strong></td><td>Tìm phòng công khai; lịch sử đặt cho <code>GUEST</code>; bảng duyệt phòng cho <code>HOST</code>; tổng quan cho <code>ADMIN</code>.</td><td>Đồng bộ bộ lọc ngày nhận/trả lên URL (<code>useSearchParams</code>) để sống qua F5; giữ danh sách với <code>isRefetching</code> khi đổi trang.</td><td>Validate ngày nhận &lt; ngày trả, chuẩn hóa GMT+7, hiện banner <code>409 DATE_OVERLAP</code> + tải ảnh phòng qua <code>FormData</code>.</td></tr>
    <tr><td><strong>4</strong></td><td><strong>Helpdesk / Quản lý ticket nội bộ</strong></td><td>Cổng gửi yêu cầu <code>REQUESTER</code>; hàng đợi xử lý <code>AGENT</code>; quản trị SLA <code>ADMIN</code> + <code>SYS-403</code>/<code>SYS-404</code>.</td><td><code>DataTable</code> lọc trạng thái/ưu tiên trên URL; <code>AbortController</code> khi tìm ticket nhanh; <code>ConfirmModal</code> lúc đóng ticket.</td><td>Form tạo ticket map lỗi <code>422</code> xuống từng trường + đính kèm ảnh chụp lỗi bằng <code>FormData</code> không ép header JSON.</td></tr>
    <tr><td><strong>5</strong></td><td><strong>Cửa hàng E-Commerce mini</strong></td><td>Cửa hàng công khai &amp; chi tiết sản phẩm; giỏ/đơn hàng <code>CUSTOMER</code>; giao vận <code>STAFF</code>; danh mục <code>ADMIN</code>.</td><td><code>PaginationBar</code> gắn URL <code>?page=</code>; <code>AsyncStateView</code> phân biệt giỏ hàng trống với tìm kiếm không có kết quả.</td><td>Form đặt hàng chặn gửi đúp, ánh xạ <code>409 INSUFFICIENT_STOCK</code> &amp; <code>422</code> địa chỉ + tải ảnh sản phẩm.</td></tr>
    <tr><td><strong>6</strong></td><td><strong>Nền tảng học trực tuyến &amp; Quiz</strong></td><td>Danh mục khóa học công khai; trình học &amp; làm bài <code>LEARNER</code>; soạn khóa/quiz <code>INSTRUCTOR</code>; cổng <code>ADMIN</code>.</td><td><code>DataTable</code> bảng điểm học viên; <code>ConfirmModal</code> xác nhận nộp bài; <code>isRefetching</code> giữ bảng mượt khi lọc.</td><td>Form nộp quiz &amp; tạo khóa validate phía client, ánh xạ <code>422</code> &amp; <code>409 ALREADY_SUBMITTED</code> + tải ảnh bìa <code>FormData</code>.</td></tr>
    <tr><td><strong>7</strong></td><td><strong>Đề tài tự chọn</strong></td><td>Tối thiểu 3 layout (<code>Public</code>, <code>Auth</code>, <code>Dashboard</code>), &ge; 2 vai trò có <code>ProtectedRoute</code> + <code>/forbidden</code> + <code>*</code> + lọc Open Redirect.</td><td>Tối thiểu 4 component dùng chung tái dùng trên &ge; 3 màn hình + <code>AsyncStateView</code> kèm <code>AbortController</code> ở danh sách chính.</td><td>1 form lõi ánh xạ <code>422</code>, 1 xung đột nghiệp vụ <code>409</code> xử lý đẹp, và xác minh single-flight 401 refresh.</td></tr>
  </tbody>
</table>

<p>Để cả nhóm không tranh cãi xem dữ liệu nào đặt ở đâu (CQ6.1), hãy phân loại mọi state (trạng thái dữ liệu) trên front end vào đúng 4 tầng sau:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. State UI cục bộ</span><span class="lz-v">Đóng/mở modal, tab đang chọn, dữ liệu gõ dở trong form &rarr; giữ ngay trong component bằng <code>useState</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. State trên URL</span><span class="lz-v">Từ khóa <code>?q=</code>, bộ lọc trạng thái, số trang <code>?page=2</code>, thứ tự sắp xếp &rarr; lưu bằng <code>useSearchParams</code> để bấm F5 hoặc chia sẻ link giữ nguyên đúng trang.</span></div>
  <div class="lz-layer"><span class="lz-k">3. State client dùng chung</span><span class="lz-v">Hồ sơ người dùng đang đăng nhập, access token trong RAM, <code>authStatus</code> (<code>loading</code>/<code>ready</code>), hàng đợi toast &rarr; đặt trong <code>AuthContext</code> (hoặc Redux Toolkit / Zustand nếu phức tạp).</span></div>
  <div class="lz-layer"><span class="lz-k">4. State từ Server</span><span class="lz-v">Danh sách và bản ghi lấy từ Express (<code>courts</code>, <code>bookings</code>, <code>notifications</code>) &rarr; ưu tiên TanStack Query (hoặc RTK Query) để cache, giữ bảng khi <code>isRefetching</code> và tự làm mới sau khi tạo/sửa.</span></div>
</div>

<p>Dưới đây là <strong>5 sản phẩm cụ thể</strong> cần đóng gói trên GitLab + OneDrive cho Mốc dự án 4:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kho mã <code>client/</code> theo feature + ESLint/Prettier xanh</div><div class="lz-nsub">Đúng chiều phụ thuộc (<code>app</code> &rarr; <code>features</code> &rarr; <code>components/common</code> &rarr; <code>lib</code>), token <code>theme.css</code> của React-Bootstrap, có <code>.env.example</code> chứa <code>VITE_API_BASE_URL</code>, 0 lỗi lint/format.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Một nguồn Route Config + Chốt vai trò + 403/404</div><div class="lz-nsub">Layout lồng nhau phủ đủ màn hình Iteration 1–2 trong SRS, <code>ProtectedRoute</code> chịu F5, <code>GuestOnlyRoute</code>, <code>sanitizeNextPath()</code> và menu thanh bên tự sinh theo role.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lớp API Client chung + Lát cắt dọc FE–BE chạy thật</div><div class="lz-nsub">Một thực thể Axios/Fetch bật <code>credentials: 'include'</code> / <code>withCredentials: true</code>, khóa single-flight 401 refresh, và ít nhất 2 luồng chạy thật từ UI xuống Express (danh sách có tìm kiếm/phân trang + form tạo/sửa xử lý trọn <code>201</code>, <code>422</code>, <code>409</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cập nhật mục Front End trong SDS &amp; Bảng tích hợp trên OneDrive</div><div class="lz-nsub">Ma trận Màn hình &times; Route &times; Layout &times; Vai trò &times; 4 Trạng thái và bằng chứng tự kiểm đặt trong thư mục <code>02_SDS/</code>, <code>03_Logs/</code> đã dựng ở Bài 1.3 — nội dung trình bày theo mẫu <em>Guides &amp; Templates</em> giảng viên phát.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">GitLab MR, Tag <code>m4-frontend-iter2-v1.0</code> &amp; Chia LOC công bằng</div><div class="lz-nsub">Mỗi màn hình/component hợp nhất qua Merge Request gắn Issue (<code>Closes #...</code>); mọi thành viên đều sở hữu lát cắt mã riêng để đạt mục tiêu 180 LOC quy đổi/iteration (hỏi giảng viên bảng quy đổi LOC của lớp).</div></div></div>
</div>

<ul>
  <li><strong>Chế độ Nhóm (4–6 sinh viên theo FLM):</strong> Cử 1 bạn phụ trách khung Front End chốt trước khung nền trong 1–2 ngày đầu (<code>theme.css</code>, <code>AppRoutes</code>, <code>ProtectedRoute</code>, <code>apiClient</code> và 5 component trong <code>components/common/</code>), sau đó từng thành viên tách nhánh từ <code>main</code>/<code>develop</code> để làm trọn thư mục feature của mình (ví dụ <code>features/courts</code>, <code>features/bookings</code>, <code>features/staff</code>, <code>features/admin</code>) để không đụng file lẫn nhau.</li>
  <li><strong>Chế độ Tự học một mình (Solo Mode):</strong> Đổi mũ lần lượt — Ngày 1 Kiến trúc sư (cây thư mục, token giao diện, ESLint/Prettier), Ngày 2 Kỹ sư Định tuyến &amp; Xác thực (<code>routeConfig</code>, <code>ProtectedRoute</code>, <code>apiClient</code>), Ngày 3–4 Lập trình viên tính năng (2 lát cắt dọc nối thật backend Lab 3), Ngày 5 Kiểm thử viên QA (chạy script kiểm toán + mở Chrome DevTools Network kiểm F5, 403, 409, 422). Xem thêm <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai: Vận hành đồ án như công ty</a> để giữ nhịp làm việc đều đặn.</li>
</ul>

<div class="callout ok"><p><strong>🎯 Đạt khi (Tiêu chí chốt Mốc dự án 4)</strong></p>
<ul>
  <li>Bộ kiểm toán Chương 4 cho mẫu Nhóm G07 báo xanh <strong>14/14 <code>[PASS]</code></strong> và walkthrough 9 bước FE–BE chạy đạt trọn vẹn.</li>
  <li>Ứng dụng React cho đề tài của chính bạn chạy nối thật với backend Express Lab 3: bấm F5 trên trang bảo vệ giữ nguyên URL, vào sai vai trò chuyển tới <code>/forbidden</code>, 3 request song song khi access token hết hạn chỉ gọi <code>/auth/refresh</code> đúng 1 lần, và gửi form sai/trùng hiện rõ lỗi từng ô <code>422</code> lẫn banner <code>409</code> không crash giao diện.</li>
  <li><code>npm run lint</code> và <code>npm run format:check</code> thoát với mã <code>0</code>, hồ sơ Mốc 4 đã cập nhật lên OneDrive và tag <code>m4-frontend-iter2-v1.0</code> đã đẩy lên GitLab nhóm.</li>
</ul></div>

<h3>7. 🎯 Kiểm duyệt nhanh trước khi nộp Mốc 4: 4 câu giảng viên hay hỏi</h3>
<p>Trong buổi review 45 phút mỗi nhóm, giảng viên thường gọi bất kỳ thành viên nào đứng lên giải thích phần front end vừa demo. Hãy tập trả lời trôi chảy 4 câu hỏi bám đúng <strong>CQ4.1</strong>, <strong>CQ4.3</strong>, <strong>CQ6.1</strong> và <strong>CQ7.3</strong>:</p>

<ol>
  <li><strong>Câu 1 (CQ4.1 — Đồng nhất giao diện &amp; component dùng chung): "Nhóm em 5 người làm 6 màn hình, làm sao bảo đảm bảng, form và nút bấm giống nhau mà không copy-paste code?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Nhóm em dùng thống nhất React-Bootstrap kèm một tệp <code>styles/theme.css</code> khóa biến CSS của Bootstrap 5.3 (<code>--bs-primary</code> và <code>.btn-primary --bs-btn-bg</code>) và tuyệt đối không nạp <code>bootstrap.bundle.min.js</code>. Trước khi chia màn hình, nhóm hoàn thiện trước 5 component trung lập nghiệp vụ trong <code>components/common/</code> gồm <code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, <code>ConfirmModal</code> và <code>AsyncStateView</code> — nhờ đó mọi màn hình đều bám chung hợp đồng phân trang <code>{ data, meta }</code> và cách hiển thị lỗi."</li>
      <li><strong>Trả lời kém:</strong> "Cả nhóm cùng cài Bootstrap rồi chọn màu xanh na ná nhau, còn bảng ở màn 4, 5, 6 thì copy JSX từ màn 1 sang sửa lại."</li>
      <li><strong>Vì sao:</strong> Copy-paste JSX làm phình dòng mã thô nhưng giảm chất lượng bảo trì và lệch giao diện — mất điểm cả CQ4.1 lẫn chất lượng quy đổi LOC.</li>
    </ul>
  </li>
  <li><strong>Câu 2 (CQ4.3 — Kiến trúc &amp; hành vi F5 của ProtectedRoute): "Khi thầy bấm F5 ở trang <code>/my-bookings</code>, vì sao app không nháy về <code>/login</code>, và vì sao <code>PLAYER</code> vào <code>/admin/courts</code> lại ra <code>/forbidden</code> chứ không ra <code>/login</code>?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Vì access token chỉ giữ trong RAM nên khi bấm F5, app khởi động ở trạng thái <code>authStatus = 'loading'</code> trong lúc gọi <code>POST /api/v1/auth/refresh</code> bằng cookie <code>HttpOnly</code>. <code>ProtectedRoute</code> kiểm <code>authStatus === 'loading'</code> trước và hiện <code>FullPageSpinner</code> chờ kiểm xong phiên. Khi đã sẵn sàng, khách chưa đăng nhập bị chuyển sang <code>/login?next=...</code> (đã lọc qua <code>sanitizeNextPath</code> chống Open Redirect), còn người đã đăng nhập nhưng sai vai trò được chuyển sang <code>/forbidden</code> (403) vì họ không thiếu danh tính mà thiếu quyền vai trò. Đồng thời backend Express vẫn giữ lớp chặn bảo mật thật."</li>
      <li><strong>Trả lời kém:</strong> "Em lưu sẵn user trong <code>localStorage</code> nên F5 không mất, còn sai role thì đá về <code>/login</code> cho họ đăng nhập lại."</li>
      <li><strong>Vì sao:</strong> Tin vào <code>localStorage</code> dễ bị XSS lấy trộm và lệch phiên khi server đã thu hồi, còn đẩy 403 về <code>/login</code> gây nhảy vòng luẩn quẩn.</li>
    </ul>
  </li>
  <li><strong>Câu 3 (CQ6.1 — Single-flight 401 refresh &amp; 4 trạng thái): "Khi trang tổng quan tải đồng thời <code>/courts</code>, <code>/bookings</code> và <code>/notifications</code> đúng lúc access token vừa hết hạn, front end gọi <code>/auth/refresh</code> mấy lần?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Đúng 1 lần duy nhất. Trong <code>apiClient</code> dùng chung, request gặp 401 đầu tiên khởi chạy <code>POST /api/v1/auth/refresh</code> và giữ Promise đó trong biến <code>inflightRefresh</code>. Hai request 401 đến cùng lúc thấy <code>inflightRefresh</code> đang chạy nên cùng chờ chung Promise đó, rồi cả 3 thử lại đúng 1 lần với cờ <code>_retry: true</code> bằng token mới. Nếu phiên đã bị thu hồi, hàm <code>onUnauthorized</code> cũng chỉ phát đúng 1 lần. Nếu không khóa single-flight, cơ chế xoay vòng refresh token ở Chương 3 sẽ hiểu nhầm request thứ 2 là kẻ xấu dùng lại token cũ và thu hồi oan cả phiên!"</li>
      <li><strong>Trả lời kém:</strong> "Mỗi chỗ gọi API tự bắt 401 rồi tự gọi <code>/auth/refresh</code> — em test trên Postman thấy vẫn chạy bình thường."</li>
      <li><strong>Vì sao:</strong> Postman chỉ bắn từng request một nên che mất lỗi đồng thời; sang React SPA chạy 3 request song song là văng phiên ngay nếu thiếu khóa single-flight.</li>
    </ul>
  </li>
  <li><strong>Câu 4 (CQ7.3 — Sửa lỗi tích hợp FE–BE): "Lúc demo, tải ảnh sân bị báo lỗi 400, đặt lịch 18:00 giờ Việt Nam lại lưu thành 18:00Z rồi hiển thị thành 01:00 hôm sau (hoặc DB đã lưu đúng 11:00Z nhưng giao diện lại in 11:00), còn gọi <code>/auth/refresh</code> dính lỗi CORS dù backend log 200. Em mở chỗ nào kiểm tra trước?"</strong>
    <ul>
      <li><strong>Trả lời tốt:</strong> "Em mở ngay tab Network của Chrome DevTools để soi cả Request lẫn Response. Với lỗi 400 upload, kiểm Request Headers xem <code>apiClient</code> có lỡ gắn <code>Content-Type: application/json</code> đè mất header <code>multipart/form-data; boundary=...</code> của <code>FormData</code> không. Với lỗi lệch 7 tiếng, kiểm đủ cả hai chiều: chiều gửi đi soi JSON payload xem FE có gửi chuỗi trần kiểu <code>2026-12-10 18:00</code> (khiến máy chủ UTC lưu thành <code>18:00Z</code> &rarr; hiện <code>01:00</code> hôm sau ở GMT+7) thay vì ISO UTC <code>2026-12-10T11:00:00.000Z</code> không; chiều hiển thị nếu DB/API đã trả đúng <code>11:00Z</code> (tức 18:00 VN) thì kiểm hàm format trên UI xem có quên đổi UTC &rarr; <code>Asia/Ho_Chi_Minh</code> (GMT+7) không. Với lỗi CORS dù API trả 200, kiểm Response Headers xem backend có trả <code>Access-Control-Allow-Credentials: true</code> kèm <code>Access-Control-Allow-Origin</code> đúng whitelist (không phải <code>*</code>) và cờ cookie <code>SameSite</code>/<code>Secure</code> hợp lệ hay chưa."</li>
      <li><strong>Trả lời kém:</strong> "Chắc do backend lưu sai, em kêu bạn backend vào MongoDB xem lại."</li>
      <li><strong>Vì sao:</strong> Soi tab Network mất chưa đầy 1 phút là phân rõ ranh giới lỗi ở payload/header chiều gửi đi, hàm format chiều hiển thị hay header CORS/cookie phía server — chấm dứt cảnh hai bên đổ lỗi cho nhau.</li>
    </ul>
  </li>
</ol>

<div class="callout warn"><p><strong>Câu hỏi trắc nghiệm tình huống:</strong> Người chơi gõ <code>"San A"</code> vào ô tìm kiếm rồi lập tức đổi sang <code>"San B"</code>. Do mạng chập chờn, request đầu mất 800 ms mới về, còn request thứ hai chỉ mất 90 ms. Nếu không dùng <code>AbortController</code> hoặc biến đếm thứ tự, màn hình cuối cùng sẽ hiển thị kết quả nào?<br>
A. <code>"San B"</code>, vì React luôn tự khớp ô nhập với kết quả API.<br>
B. <code>"San A"</code>, vì Promise gửi trước nhưng về sau cùng sẽ gọi <code>setItems</code> sau và ghi đè dữ liệu mới.<br>
C. Gộp chung cả hai danh sách.<br>
D. Express tự trả lỗi <code>409 Conflict</code>.<br>
<strong>Đáp án đúng: B.</strong> Phản hồi mạng không bảo đảm thứ tự về theo thứ tự gửi; hủy request cũ bằng <code>controller.abort()</code> trong hàm dọn dẹp Effect (hoặc dùng TanStack Query) là cách chặn dứt điểm lỗi này.</p></div>

<div class="note-ct"><p><strong>Ở công ty làm thế nào &amp; góc phỏng vấn OJT (khung STAR):</strong> Ở các đội kỹ thuật thực tế — kể cả những hệ thống web vận hành thật như <strong>cuongthai.com</strong> (front end Next.js/React nối backend Node.js + Express + TypeScript, theo dõi task và review trên công cụ <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">CT Work</a>) — không ai rải <code>fetch</code> trần khắp màn hình. Nhóm dùng luật ESLint chặn import chéo feature, ghép lớp API client chuẩn với bộ test giao diện (xem thêm <a href="/courses/testing/learn?lessonSlug=tst-6-1-testing-library">Testing 6.1 — Testing Library</a>), và chốt hợp đồng lỗi API trước khi code. Khi đi <strong>phỏng vấn OJT FPT Software</strong>, nếu được hỏi <em>"Kể về một lỗi tích hợp FE–BE khó nhất em từng xử lý trong đồ án nhóm"</em>, hãy trả lời gọn theo <strong>STAR</strong>: <strong>S</strong> (đồ án MERN 5 người có xoay vòng JWT refresh token), <strong>T</strong> (vào dashboard cứ hết hạn access token là bị văng đăng nhập ngẫu nhiên), <strong>A</strong> (soi Chrome DevTools Network thấy 3 request 401 bắn đồng thời 3 lệnh refresh, em xây khóa <code>inflightRefresh</code> single-flight + cờ <code>_retry</code> trong lớp API client chung và viết script Node tự động kiểm chứng), <strong>R</strong> (hết sạch lỗi văng phiên, giảm từ 3 lệnh refresh xuống còn 1 và demo mượt trọn 45 phút trước hội đồng).</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu phần tự sửa của bạn với bảng tổng hợp 14 bản vá và 3 module chuẩn dưới đây:</p>

<table>
  <thead>
    <tr><th>#</th><th>Mã kiểm toán</th><th>Lỗi trong <code>frontend.loi.mjs</code></th><th>Cách vá trong lời giải tham khảo</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>4.2-ARCH-DEPS</code></td><td><code>features/bookings</code> import <code>features/courts</code>; <code>common</code> import <code>features</code>; thiếu 3 shared component.</td><td>Khóa import một chiều (<code>app</code>&rarr;<code>features</code>&rarr;<code>common</code>) và đăng ký đủ 5 component dùng chung trong <code>routes.chuan.mjs</code>.</td></tr>
    <tr><td>2</td><td><code>4.2-ROUTE-COVERAGE</code></td><td>Trùng <code>/courts</code>; thiếu <code>SCR-06</code>, <code>SYS-403</code>, <code>SYS-404</code>; menu <code>PLAYER</code> lộ <code>/admin/courts</code>.</td><td>Xóa path trùng, thêm <code>/staff/bookings</code>, <code>/forbidden</code>, <code>*</code> và lọc đúng <code>navRoles</code> theo từng vai trò.</td></tr>
    <tr><td>3</td><td><code>4.2-PROTECTED-F5</code></td><td>Kiểm <code>!user</code> trước <code>authStatus === 'loading'</code> khiến F5 bị đá về <code>/login</code>.</td><td>Trả <code>WAIT</code> (<code>FullPageSpinner</code>) khi <code>authStatus === 'loading'</code> trên route bảo vệ / guestOnly.</td></tr>
    <tr><td>4</td><td><code>4.2-ROLE-403</code></td><td>Sai vai trò đẩy về <code>/login</code>; người đã login vẫn vào được <code>/login</code>; path lạ hiện div rỗng.</td><td>Trả <code>FORBIDDEN</code> (<code>/forbidden</code>), đẩy người đã login khỏi <code>guestOnly</code> về <code>ROLE_HOME_PATH</code>, trả <code>NOT_FOUND</code> ở <code>*</code>.</td></tr>
    <tr><td>5</td><td><code>4.2-OPEN-REDIRECT</code></td><td><code>sanitizeNextPath</code> trả nguyên chuỗi đầu vào không lọc.</td><td>Chỉ cho phép đường dẫn tương đối bắt đầu bằng đúng 1 dấu <code>/</code> (không phải <code>//</code>); chặn mọi ký tự điều khiển (<code>/&#92;t/evil</code>, <code>&#92;r&#92;n</code>) và mọi dấu <code>&#92;</code> ở bất kỳ đâu bằng <code>/[&#92;u0000-&#92;u001f&#92;u007f&#92;&#92;]/</code>.</td></tr>
    <tr><td>6</td><td><code>4.2-THEME-BOOTSTRAP</code></td><td>Nạp <code>bootstrap.bundle.min.js</code>; thiếu <code>--bs-btn-bg</code>, ESLint Flat Config, script Prettier.</td><td>Đặt <code>loadsBootstrapJsBundle: false</code>, thêm token nút Bootstrap 5.3, bật ESLint Flat + Prettier check.</td></tr>
    <tr><td>7</td><td><code>4.3-BASEURL-ENV</code></td><td>Gán cứng <code>http://localhost:3000/api/v1</code> và quên <code>credentials: 'include'</code>.</td><td>Bắt buộc truyền <code>baseURL</code> từ biến môi trường và luôn bật <code>credentials: 'include'</code> trong <code>api-client.chuan.mjs</code>.</td></tr>
    <tr><td>8</td><td><code>4.3-SINGLE-FLIGHT-401</code></td><td>3 request 401 song song bắn 3 lệnh <code>/auth/refresh</code> làm vỡ rotation.</td><td>Dùng chung 1 Promise <code>inflightRefresh</code> dọn ở <code>finally</code>; cả 3 chờ chung rồi thử lại đúng 1 lần với <code>_retry: true</code>.</td></tr>
    <tr><td>9</td><td><code>4.3-NO-INFINITE-LOOP</code></td><td><code>/auth/login</code> trả 401 vẫn refresh; phiên bị thu hồi gọi 3 lần logout và không xóa token.</td><td>Loại trừ <code>/auth/login</code> &amp; <code>/auth/refresh</code>; CHỈ xóa token &amp; gọi <code>onUnauthorized</code> 1 lần khi refresh trả <code>401</code>/<code>403</code>, còn lỗi mạng/<code>5xx</code> giữ phiên để UI hiện "Thử lại".</td></tr>
    <tr><td>10</td><td><code>4.3-FOUR-STATES</code></td><td>Refetch xóa trắng bảng về skeleton; lỗi có <code>canRetry: false</code>; không tách loại rỗng.</td><td>Giữ <code>view: 'success', isRefetching: true</code> khi đã có dòng; bật <code>canRetry: true</code> và tách <code>empty-filtered</code> vs <code>empty-initial</code>.</td></tr>
    <tr><td>11</td><td><code>4.3-RACE-CONDITION</code></td><td>Thiếu <code>AbortController</code> và mã thứ tự; <code>"San A"</code> chậm đè mất <code>"San B"</code>.</td><td>Gọi <code>activeController.abort()</code> và kiểm <code>controller.signal.aborted || mySeq !== seq</code> trong <code>screen-state.chuan.mjs</code>.</td></tr>
    <tr><td>12</td><td><code>4.3-FORM-TIMEZONE</code></td><td>Bỏ qua validate và ghép thô <code>"2026-12-10 18:00"</code> thiếu <code>+07:00</code>.</td><td>Parse rõ <code>+07:00</code> sang ISO UTC, chặn ngày tràn lịch (<code>2026-02-30</code>) và kiểm đủ 4 trường phía client.</td></tr>
    <tr><td>13</td><td><code>4.3-ERROR-MAPPING</code></td><td>In thô <code>String(err)</code> và để trống <code>fieldErrors</code>.</td><td>Ánh xạ <code>422 error.details</code> sang <code>fieldErrors</code> và <code>409 SLOT_CONFLICT</code> sang banner + <code>shouldHighlightSlot: true</code>.</td></tr>
    <tr><td>14</td><td><code>4.3-INTEGRATION-CORS-CT</code></td><td>Ép <code>Content-Type: application/json</code> cho <code>FormData</code> gây lỗi <code>400 INVALID_JSON_BODY</code>.</td><td>Xóa header <code>Content-Type</code> mỗi khi <code>body instanceof FormData</code> để giữ nguyên multipart boundary cùng whitelist CORS cụ thể + <code>Access-Control-Allow-Credentials: true</code>.</td></tr>
  </tbody>
</table>

<h4>Module 1 — <code>routes.chuan.mjs</code> (Kiến trúc, Cây route, ProtectedRoute &amp; Lọc Open Redirect)</h4>
<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d4-4-lab/routes.chuan.mjs</span>
export const architectureManifest = {
  imports: [
    { from: 'app/routes/AppRoutes.jsx', to: 'features/bookings/pages/BookCourtPage.jsx' },
    { from: 'features/bookings/pages/BookCourtPage.jsx', to: 'components/common/FormField.jsx' },
    { from: 'features/bookings/pages/MyBookingsPage.jsx', to: 'components/common/DataTable.jsx' },
    { from: 'features/courts/pages/CourtsPage.jsx', to: 'components/common/AsyncStateView.jsx' },
    { from: 'components/common/DataTable.jsx', to: 'components/common/PaginationBar.jsx' },
  ],
  sharedComponents: ['DataTable', 'PaginationBar', 'FormField', 'ConfirmModal', 'AsyncStateView'],
  themeConfig: {
    uiLibrary: 'react-bootstrap',
    loadsBootstrapJsBundle: false,
    cssTokens: ['--bs-primary', '.btn-primary --bs-btn-bg', '--cb-status-confirmed', '--cb-status-cancelled'],
    hasEslintFlatConfig: true,
    hasPrettierCheckScript: true,
  },
};

export const ROLE_HOME_PATH = { PLAYER: '/courts', STAFF: '/staff/bookings', ADMIN: '/admin/courts' };

export const routeTree = [
  {
    layout: 'PublicLayout',
    children: [
      { path: '/courts', screenId: 'SCR-01', component: 'CourtsPage', access: 'public', navLabel: 'Danh sach san', navRoles: ['GUEST', 'PLAYER', 'STAFF', 'ADMIN'] },
    ],
  },
  {
    layout: 'AuthLayout',
    children: [
      { path: '/login', screenId: 'SCR-02', component: 'LoginPage', access: 'guestOnly' },
      { path: '/register', screenId: 'SCR-02', component: 'RegisterPage', access: 'guestOnly' },
    ],
  },
  {
    layout: 'DashboardLayout',
    children: [
      { path: '/courts/:id/book', screenId: 'SCR-03', component: 'BookCourtPage', access: 'protected', allowedRoles: ['PLAYER'] },
      { path: '/my-bookings', screenId: 'SCR-04', component: 'MyBookingsPage', access: 'protected', allowedRoles: ['PLAYER'], navLabel: 'Lich cua toi', navRoles: ['PLAYER'] },
      { path: '/staff/bookings', screenId: 'SCR-06', component: 'StaffCheckInPage', access: 'protected', allowedRoles: ['STAFF', 'ADMIN'], navLabel: 'Ban check-in', navRoles: ['STAFF', 'ADMIN'] },
      { path: '/admin/courts', screenId: 'SCR-05', component: 'AdminCourtsPage', access: 'protected', allowedRoles: ['ADMIN'], navLabel: 'Quan tri san', navRoles: ['ADMIN'] },
    ],
  },
  {
    layout: 'SystemLayout',
    children: [
      { path: '/forbidden', screenId: 'SYS-403', component: 'ForbiddenPage', access: 'public' },
      { path: '*', screenId: 'SYS-404', component: 'NotFoundPage', access: 'fallback' },
    ],
  },
];

export function flattenRoutes(tree) {
  return tree.flatMap((group) =&gt; group.children.map((r) =&gt; ({ ...r, layout: group.layout })));
}

export function sanitizeNextPath(rawNext, fallback = '/courts') {
  if (typeof rawNext !== 'string') return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/')) return fallback;
  if (trimmed.startsWith('//')) return fallback;
  if (/[&#92;u0000-&#92;u001f&#92;u007f&#92;&#92;]/.test(trimmed)) return fallback;
  return trimmed;
}

export function matchRoutePattern(pattern, pathname) {
  if (pattern === '*') return { matched: true, params: {} };
  const cleanPath = pathname.split('?')[0].replace(/&#92;/+&#36;/, '') || '/';
  const cleanPattern = pattern.replace(/&#92;/+&#36;/, '') || '/';
  const pSegs = cleanPattern.split('/');
  const uSegs = cleanPath.split('/');
  if (pSegs.length !== uSegs.length) return { matched: false, params: {} };
  const params = {};
  for (let i = 0; i &lt; pSegs.length; i += 1) {
    if (pSegs[i].startsWith(':')) {
      if (!uSegs[i]) return { matched: false, params: {} };
      params[pSegs[i].slice(1)] = decodeURIComponent(uSegs[i]);
    } else if (pSegs[i] !== uSegs[i]) {
      return { matched: false, params: {} };
    }
  }
  return { matched: true, params };
}

export function resolveRoute(routes, fullPath) {
  const pathname = fullPath.split('?')[0];
  let fallbackRoute = null;
  for (const route of routes) {
    if (route.path === '*') { fallbackRoute = route; continue; }
    const res = matchRoutePattern(route.path, pathname);
    if (res.matched) return { route, params: res.params };
  }
  return { route: fallbackRoute, params: {} };
}

export function evaluateRouteAccess({ routes, fullPath, user, authStatus = 'ready' }) {
  const { route, params } = resolveRoute(routes, fullPath);
  if (!route || route.access === 'fallback') {
    return { decision: 'NOT_FOUND', screenId: route ? route.screenId : 'SYS-404', layout: route ? route.layout : 'SystemLayout', component: route ? route.component : 'NotFoundPage' };
  }
  if (authStatus === 'loading' &amp;&amp; (route.access === 'protected' || route.access === 'guestOnly')) {
    return { decision: 'WAIT', component: 'FullPageSpinner' };
  }
  if (route.access === 'public') {
    return { decision: 'ALLOW', screenId: route.screenId, layout: route.layout, component: route.component, params };
  }
  if (route.access === 'guestOnly') {
    if (user) return { decision: 'REDIRECT', to: ROLE_HOME_PATH[user.role] || '/courts' };
    return { decision: 'ALLOW', screenId: route.screenId, layout: route.layout, component: route.component, params };
  }
  if (!user) {
    const safeNext = sanitizeNextPath(fullPath, '/courts');
    return { decision: 'REDIRECT', to: &#96;/login?next=&#36;{encodeURIComponent(safeNext)}&#96; };
  }
  if (!route.allowedRoles.includes(user.role)) {
    return { decision: 'FORBIDDEN', to: '/forbidden', screenId: 'SYS-403' };
  }
  return { decision: 'ALLOW', screenId: route.screenId, layout: route.layout, component: route.component, params };
}

export function getNavItemsForRole(tree, role) {
  return flattenRoutes(tree)
    .filter((r) =&gt; r.navLabel &amp;&amp; Array.isArray(r.navRoles) &amp;&amp; r.navRoles.includes(role))
    .map((r) =&gt; ({ label: r.navLabel, to: r.path, layout: r.layout }));
}</code></pre>

<h4>Module 2 — <code>api-client.chuan.mjs</code> (baseURL từ môi trường, Single-Flight 401 Refresh &amp; An toàn FormData)</h4>
<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d4-4-lab/api-client.chuan.mjs</span>
export class ApiError extends Error {
  constructor({ status, code, message, details = [] }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function createApiClient({
  baseURL,
  getAccessToken,
  setAccessToken,
  onUnauthorized = () =&gt; {},
  fetchImpl = globalThis.fetch,
  refreshPath = '/auth/refresh',
  onLog = () =&gt; {},
}) {
  if (!baseURL || typeof baseURL !== 'string') {
    throw new Error('Thieu baseURL tu bien moi truong (vd: import.meta.env.VITE_API_BASE_URL)');
  }
  const effectiveBase = baseURL.replace(/&#92;/+&#36;/, '');
  let inflightRefresh = null;

  async function parsePayload(response) {
    const ct = response.headers.get('content-type') || '';
    if (ct.includes('application/json')) return response.json();
    const text = await response.text();
    return text ? { raw: text } : null;
  }

  function toApiError(status, payload) {
    const errObj = payload &amp;&amp; payload.error ? payload.error : {};
    return new ApiError({
      status,
      code: errObj.code || &#96;HTTP_&#36;{status}&#96;,
      message: errObj.message || 'Yeu cau that bai, vui long thu lai',
      details: Array.isArray(errObj.details) ? errObj.details : [],
    });
  }

  async function refreshAccessTokenOnce() {
    if (inflightRefresh) {
      onLog('REFRESH_WAIT', 'Cho phien refresh dang chay (single-flight)');
      return inflightRefresh;
    }
    onLog('REFRESH_START', &#96;POST &#36;{refreshPath}&#96;);
    inflightRefresh = (async () =&gt; {
      try {
        const res = await fetchImpl(&#96;&#36;{effectiveBase}&#36;{refreshPath}&#96;, {
          method: 'POST',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        const payload = await parsePayload(res);
        if (!res.ok || !payload?.data?.accessToken) throw toApiError(res.status, payload);
        setAccessToken(payload.data.accessToken);
        onLog('REFRESH_OK', 'Cap accessToken moi thanh cong');
        return payload.data.accessToken;
      } catch (refreshErr) {
        const isAuthFailure = refreshErr?.status === 401 || refreshErr?.status === 403;
        if (isAuthFailure) {
          setAccessToken(null);
          onLog('FORCE_LOGOUT', &#96;Refresh bi tu choi (&#36;{refreshErr.status}/&#36;{refreshErr.code}) -&gt; dang xuat 1 lan&#96;);
          onUnauthorized(refreshErr.code || 'SESSION_EXPIRED');
        } else {
          onLog('REFRESH_TRANSIENT_ERR', &#96;Loi tam thoi khi refresh (&#36;{refreshErr?.status || 'NETWORK'}) -&gt; giu phien&#96;);
        }
        throw refreshErr;
      }
    })();

    try { return await inflightRefresh; } finally { inflightRefresh = null; }
  }

  async function request(path, options = {}) {
    const { method = 'GET', body, headers = {}, signal, skipAuth = false, _retry = false } = options;
    const finalHeaders = { Accept: 'application/json', ...headers };
    let serializedBody;

    if (body !== undefined) {
      if (typeof FormData !== 'undefined' &amp;&amp; body instanceof FormData) {
        delete finalHeaders['Content-Type'];
        delete finalHeaders['content-type'];
        serializedBody = body;
      } else {
        finalHeaders['Content-Type'] = 'application/json';
        serializedBody = JSON.stringify(body);
      }
    }

    if (!skipAuth) {
      const token = getAccessToken();
      if (token) finalHeaders.Authorization = &#96;Bearer &#36;{token}&#96;;
    }

    const normalizedPath = path.startsWith('/') ? path : &#96;/&#36;{path}&#96;;
    const res = await fetchImpl(&#96;&#36;{effectiveBase}&#36;{normalizedPath}&#96;, {
      method, headers: finalHeaders, body: serializedBody, credentials: 'include', signal,
    });

    const payload = await parsePayload(res);
    if (res.ok) return payload;

    const isAuthEndpoint = normalizedPath === refreshPath || normalizedPath === '/auth/login';
    if (res.status === 401 &amp;&amp; !skipAuth &amp;&amp; !_retry &amp;&amp; !isAuthEndpoint) {
      onLog('INTERCEPT_401', &#96;&#36;{method} &#36;{normalizedPath} -&gt; 401&#96;);
      await refreshAccessTokenOnce();
      onLog('RETRY_ONCE', &#96;&#36;{method} &#36;{normalizedPath}&#96;);
      return request(normalizedPath, { ...options, _retry: true });
    }

    const apiError = toApiError(res.status, payload);
    if (res.status === 401 &amp;&amp; _retry) {
      setAccessToken(null);
      onUnauthorized(apiError.code);
    }
    throw apiError;
  }

  return {
    effectiveBase,
    usesCredentialsInclude: true,
    request,
    get: (p, o) =&gt; request(p, { ...o, method: 'GET' }),
    post: (p, b, o) =&gt; request(p, { ...o, method: 'POST', body: b }),
    patch: (p, b, o) =&gt; request(p, { ...o, method: 'PATCH', body: b }),
    delete: (p, o) =&gt; request(p, { ...o, method: 'DELETE' }),
  };
}</code></pre>
<p><strong>Vì sao phải tách riêng <code>401</code>/<code>403</code> với lỗi mạng/<code>5xx</code> trong <code>refreshAccessTokenOnce</code>?</strong> Chỉ mã <code>401</code> hoặc <code>403</code> từ <code>/auth/refresh</code> mới khẳng định phiên đã hết hạn hoặc bị thu hồi; nếu mất mạng tạm thời hay server trả <code>500</code>/<code>502</code> mà xóa token ngay thì người dùng bị đăng xuất oan — đúng ra phải giữ phiên và ném lỗi để màn hình hiện nút "Thử lại".</p>

<h4>Module 3 — <code>screen-state.chuan.mjs</code> (4 Trạng thái, Chống Race AbortController, GMT+7&rarr;UTC &amp; Ánh xạ Lỗi)</h4>
<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d4-4-lab/screen-state.chuan.mjs</span>
export function resolveScreenState({ isLoading, error, items = [], hasActiveFilter = false }) {
  if (isLoading &amp;&amp; items.length === 0) {
    return { view: 'loading', showSkeleton: true, isRefetching: false };
  }
  if (error) {
    return {
      view: 'error',
      message: error.message || 'Khong the tai du lieu, vui long thu lai',
      code: error.code || 'UNKNOWN_ERROR',
      canRetry: true,
    };
  }
  if (items.length === 0) {
    return {
      view: 'empty',
      emptyKind: hasActiveFilter ? 'empty-filtered' : 'empty-initial',
      actionLabel: hasActiveFilter ? 'Xoa bo loc' : 'Dat san dau tien',
    };
  }
  return { view: 'success', items, isRefetching: Boolean(isLoading) };
}

export function createFilteredListLoader(fetcher) {
  let latestItems = [];
  let activeController = null;
  let seq = 0;

  return {
    async search(query, { signal: externalSignal } = {}) {
      if (activeController) activeController.abort();
      const controller = new AbortController();
      activeController = controller;
      const mySeq = ++seq;
      const onExternalAbort = () =&gt; controller.abort();
      if (externalSignal) {
        if (externalSignal.aborted) controller.abort();
        else externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }
      try {
        const items = await fetcher(query, { signal: controller.signal });
        if (controller.signal.aborted || mySeq !== seq) {
          return { ignored: true, items: latestItems };
        }
        latestItems = items;
        return { ignored: false, items: latestItems };
      } catch (err) {
        if (err &amp;&amp; err.name === 'AbortError') return { ignored: true, items: latestItems };
        throw err;
      } finally {
        externalSignal?.removeEventListener('abort', onExternalAbort);
      }
    },
    getItems() { return latestItems; },
  };
}

export function vnDateTimeToUtcIso(dateStr, timeStr) {
  if (!/^&#92;d{4}-&#92;d{2}-&#92;d{2}&#36;/.test(String(dateStr || ''))) return null;
  if (!/^&#92;d{2}:&#92;d{2}&#36;/.test(String(timeStr || ''))) return null;
  const parsed = new Date(&#96;&#36;{dateStr}T&#36;{timeStr}:00+07:00&#96;);
  if (Number.isNaN(parsed.getTime())) return null;
  const vnCheck = new Date(parsed.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
  if (vnCheck !== dateStr) return null;
  return parsed.toISOString();
}

export function validateBookingForm({ courtId, dateStr, timeStr, durationMinutes, note = '' }) {
  const fieldErrors = {};
  if (!courtId || !String(courtId).trim()) fieldErrors.courtId = 'Vui long chon san cau long';
  const iso = vnDateTimeToUtcIso(dateStr, timeStr);
  if (!iso) fieldErrors.startTime = 'Ngay gio khong hop le (dinh dang YYYY-MM-DD va HH:mm)';
  const dur = Number(durationMinutes);
  if (!Number.isInteger(dur) || dur &lt; 60 || dur &gt; 180 || dur % 30 !== 0) {
    fieldErrors.durationMinutes = 'Thoi luong phai tu 60 den 180 phut (boi so 30)';
  }
  if (String(note).length &gt; 120) fieldErrors.note = 'Ghi chu toi da 120 ky tu';
  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
    payload: Object.keys(fieldErrors).length === 0
      ? { courtId: String(courtId).trim(), startTime: iso, durationMinutes: dur, note: String(note).trim() }
      : null,
  };
}

export function mapApiErrorToUi(err) {
  const fieldErrors = {};
  if (err &amp;&amp; err.status === 422 &amp;&amp; Array.isArray(err.details)) {
    for (const d of err.details) {
      if (d.field &amp;&amp; d.message) fieldErrors[d.field] = d.message;
    }
    return { bannerMessage: err.message || 'Vui long kiem tra lai cac truong bi bao do', fieldErrors, shouldHighlightSlot: false };
  }
  if (err &amp;&amp; err.status === 409 &amp;&amp; err.code === 'SLOT_CONFLICT') {
    return {
      bannerMessage: err.message || 'Khung gio da co nguoi dat — vui long chon khung gio khac',
      fieldErrors: { startTime: 'Khung gio vua duoc nguoi khac dat' },
      shouldHighlightSlot: true,
    };
  }
  return { bannerMessage: err?.message || 'Co loi ket noi may chu, vui long thu lai', fieldErrors, shouldHighlightSlot: false };
}</code></pre>

<h4>Nối các hàm thuần vào React JSX thật (<code>ProtectedRoute.jsx</code> &amp; <code>CourtsPage.jsx</code>)</h4>
<p>Khi ráp vào ứng dụng React Mốc dự án 4, component chỉ cần là lớp vỏ mỏng gọi trực tiếp các hàm thuần ở trên trong React Router và <code>useEffect</code>:</p>
<pre><code class="language-jsx"><span class="tok-comment">// client/src/app/routes/ProtectedRoute.jsx — nối evaluateRouteAccess() vào React Router</span>
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../providers/AuthContext';
import { evaluateRouteAccess, flattenRoutes, routeTree } from './routeConfig';

const flatRoutes = flattenRoutes(routeTree);

export function ProtectedRoute() {
  const { user, authStatus } = useAuth();
  const { pathname, search } = useLocation();
  const res = evaluateRouteAccess({ routes: flatRoutes, fullPath: &#96;&#36;{pathname}&#36;{search}&#96;, user, authStatus });

  switch (res.decision) {
    case 'WAIT':      return &lt;FullPageSpinner /&gt;;
    case 'REDIRECT':  return &lt;Navigate to={res.to} replace /&gt;;
    case 'FORBIDDEN': return &lt;Navigate to="/forbidden" replace /&gt;;
    case 'NOT_FOUND': return &lt;NotFoundPage /&gt;;
    default:          return &lt;Outlet /&gt;;
  }
}</code></pre>

<pre><code class="language-jsx"><span class="tok-comment">// client/src/features/courts/pages/CourtsPage.jsx — gọi loader.search() kèm hàm dọn dẹp useEffect</span>
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { resolveScreenState } from '../../../lib/screenState';

export function CourtsPage({ loader }) {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [state, setState] = useState({ isLoading: true, error: null, items: [] });

  useEffect(() =&gt; {
    const controller = new AbortController();
    setState((s) =&gt; ({ ...s, isLoading: true, error: null }));
    loader.search(query, { signal: controller.signal })
      .then((r) =&gt; { if (!r.ignored) setState({ isLoading: false, error: null, items: r.items }); })
      .catch((err) =&gt; { if (!controller.signal.aborted) setState((s) =&gt; ({ ...s, isLoading: false, error: err })); });
    return () =&gt; controller.abort();
  }, [loader, query]);

  return &lt;AsyncStateView state={resolveScreenState({ ...state, hasActiveFilter: Boolean(query) })} /&gt;;
}</code></pre>

<p>Chạy lại bộ kiểm toán 14 điểm trên bản đã sửa — toàn bộ 14 hạng mục đều bật xanh:</p>
<pre><code class="language-bash">node chay/wdp301-d4-4-lab/02-kiem-toan-ban-chuan.mjs</code></pre>

<div class="out">=== KIEM TOAN CHUONG 4 — BAN DA SUA (LOI GIAI THAM KHAO) ===
Du an: G07 — CourtBook | Iteration 1-2 (B11-B30) — Front End React SPA &amp; Tich hop FE-BE
Tong so kiem tra: 14 | Dat: 14 | Loi nang: 0

--- CHI TIET 14 HANG MUC KIEM TOAN ---
  1. [PASS] [4.2-ARCH-DEPS] 0 vi pham phu thuoc mot chieu; du 5/5 shared components.
  2. [PASS] [4.2-ROUTE-COVERAGE] Du 6 man hinh SCR-01..06 + SYS-403/404, 0 trung path, menu PLAYER=[/courts, /my-bookings].
  3. [PASS] [4.2-PROTECTED-F5] F5 dang khoi phuc phien -&gt; WAIT (FullPageSpinner); chua dang nhap -&gt; /login?next=%2Fmy-bookings%3Fstatus%3DCONFIRMED.
  4. [PASS] [4.2-ROLE-403] PLAYER-&gt;/admin/courts: FORBIDDEN(/forbidden); STAFF-&gt;/login: REDIRECT(/staff/bookings); path la: NOT_FOUND.
  5. [PASS] [4.2-OPEN-REDIRECT] Chan 5 vector Open Redirect (https, //, /&#92;, javascript:, /&#92;t/) va giu duong dan noi bo hop le.
  6. [PASS] [4.2-THEME-BOOTSTRAP] React-Bootstrap khong nap bootstrap.bundle.min.js, co --bs-primary + --bs-btn-bg, du ESLint Flat + Prettier.
  7. [PASS] [4.3-BASEURL-ENV] Dung dung baseURL tu env (http://api.courtbook.local/api/v1) va bat credentials: 'include'.
  8. [PASS] [4.3-SINGLE-FLIGHT-401] 3 request 401 song song chi goi /auth/refresh dung 1 lan va ca 3 deu thanh cong (200).
  9. [PASS] [4.3-NO-INFINITE-LOOP] Login sai khong refresh (0); thu hoi 401: refresh=1, logout=1, token=null; refresh 500: giu phien (logout=0).
  10. [PASS] [4.3-FOUR-STATES] Phan tach du 4 trang thai + giu bang khi refetch + phan biet empty-filtered vs empty-initial.
  11. [PASS] [4.3-RACE-CONDITION] Response cham cua 'San A' bi huy/bo qua; UI giu dung ket qua moi nhat 'San B'.
  12. [PASS] [4.3-FORM-TIMEZONE] Validate client chan du 4 loi + chuyen 2026-12-10 18:00 (GMT+7) -&gt; 2026-12-10T11:00:00.000Z.
  13. [PASS] [4.3-ERROR-MAPPING] Anh xa 422 -&gt; 3 fieldErrors (courtId, startTime, durationMinutes) va 409 -&gt; highlight o khung gio.
  14. [PASS] [4.3-INTEGRATION-CORS-CT] CORS chan evil.example (403), bat ACAO cu the + Allow-Credentials: true, FormData giu boundary (multipart/form-data; boundary=----CourtBookLabBoundary).

KET QUA: DAT (PASS — Front End du chuan nop Moc du an 4 va demo review Iteration 2)</div>

<p>Giờ xem tiếp chuỗi demo 9 bước tích hợp FE–BE end-to-end (từ đầu tới cuối) chạy thật trên Express 5:</p>
<pre><code class="language-bash">node chay/wdp301-d4-4-lab/03-demo-luong-fe-be-tich-hop.mjs</code></pre>

<div class="out">=== WALKTHROUGH TICH HOP FE-BE — COURTBOOK (NHOM G07) ===
1. Menu theo role | GUEST=["/courts"] | PLAYER=["/courts","/my-bookings"] | ADMIN=["/courts","/staff/bookings","/admin/courts"]
2. Route Guard | F5(loading)-&gt;WAIT(FullPageSpinner) | PLAYER-&gt;/admin/courts: FORBIDDEN(/forbidden)
3. Login thanh cong | user=Nguyen Van An (PLAYER) | nhan cookie HttpOnly + accessToken het han
4. Single-flight 401 | courts=3, bookings=1, notifs=1 | refreshCalls=1
5. 4 trang thai &amp; Race | emptyFiltered=empty-filtered | searchCuIgnored=true | ketQuaHienThi=SAN-B1
6. Client Validate | valid=false | fields=[courtId, startTime, durationMinutes]
7. Dat san 201 | id=bk-102 | VN 19:00 -&gt; UTC 2026-12-10T12:00:00.000Z | status=PENDING
8. Xu ly 409 SLOT_CONFLICT | highlight=true | banner="Khung gio nay da co nguoi dat, vui long chon gio khac"
9. Phien bi thu hoi | refreshCalls=1 | logoutEvents=1 | tokenCleared=true
--- KET QUA WALKTHROUGH: 9/9 BUOC THANH CONG ---</div>

<p>Để tự bật backend Express 5 trên máy cá nhân với cổng HTTP thật (cổng <code>19964</code>) và gọi thử bằng <code>curl</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Cửa sổ Terminal 1: khởi chạy backend CourtBook G07 tại 127.0.0.1:19964</span>
node chay/wdp301-d4-4-lab/server.mjs

<span class="tok-comment"># Cửa sổ Terminal 2: thử đăng nhập (lưu cookie HttpOnly) và kiểm tra phản hồi bằng curl</span>
curl -i -c cookies.txt -X POST http://127.0.0.1:19964/api/v1/auth/login &#92;
  -H "Origin: http://localhost:5173" -H "Content-Type: application/json" &#92;
  -d '{"email":"an.player@example.com","password":"Password@123"}'</code></pre>

<p><strong>Khung tóm tắt hồ sơ nộp Mốc dự án 4 (đồng bộ với tệp đầy đủ <code>chay/wdp301-d4-4-lab/mau-ho-so-moc-4-courtbook-g07.md</code>):</strong> đặt vào thư mục OneDrive <code>02_SDS/</code>, <code>03_Logs/</code> đã dựng ở Bài 1.3 — nội dung trình bày theo mẫu <em>Guides &amp; Templates</em> giảng viên phát:</p>
<pre><code class="language-text"># Hồ sơ Mốc dự án 4 (Khung tham khảo) — Front End Iteration 1–2
- Dự án / Nhóm: [Tên đề tài của bạn] — Nhóm [Gxx] | Tag: m4-frontend-iter2-v1.0
- UI &amp; Lint: React + React-Bootstrap (không nạp bootstrap.bundle.min.js), token theme.css, ESLint Flat + Prettier
- Kiến trúc một chiều: app/ -&gt; features/&lt;tên&gt;/ -&gt; components/common/ -&gt; lib/
- 5 Component dùng chung: DataTable, PaginationBar, FormField, ConfirmModal, AsyncStateView
- Ma trận Route &amp; 4 trạng thái: SCR-01..SCR-xx + SYS-403 (/forbidden) + SYS-404 (*)
- Hợp đồng API Client: VITE_API_BASE_URL, credentials:'include', single-flight 401 refresh, an toàn FormData
- Bằng chứng tự kiểm: Audit xanh + ảnh Chrome DevTools Network (201, 401-&gt;refresh-&gt;200, 422, 409)</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Đồng bộ đăng xuất nhiều tab trình duyệt:</strong> Mở rộng <code>AuthContext</code> bằng API <code>BroadcastChannel('cb-auth')</code> (hoặc sự kiện <code>storage</code>) để khi người dùng bấm Đăng xuất ở Tab 1, Tab 2 lập tức xóa access token khỏi RAM và chuyển về <code>/login</code>.</li>
  <li><strong>Đưa bộ kiểm toán vào CI bằng <code>node:test</code>:</strong> Viết lại 14 phép kiểm cho đúng bộ route, <code>apiClient</code> và form của đề tài nhóm bằng <code>node:test</code> + <code>node:assert/strict</code> để pipeline GitLab CI (Chương 6) tự chặn mọi MR lỡ mở lại Open Redirect hoặc phá khóa single-flight refresh.</li>
  <li><strong>Cập nhật lạc quan (Optimistic UI) có hoàn tác khi gặp <code>409</code>:</strong> Trên nút hủy đơn hoặc check-in của nhân viên, cập nhật trạng thái dòng ngay lập tức qua TanStack Query <code>useMutation</code> (<code>onMutate</code>), sau đó tự hoàn tác sạch trong <code>onError</code> nếu Express trả về <code>409</code> hoặc <code>403</code>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy lệnh <code>node chay/wdp301-d4-4-lab/01-kiem-toan-ban-loi.mjs</code> để nhìn tận mắt 14 dòng <code>[FAIL]</code> trên front end khởi đầu của Nhóm G07.</li>
    <li>Tạo bản sao của <code>frontend.loi.mjs</code> trong thư mục làm việc của bạn, tự sửa hết Mục 1–14 (chỉ đọc gợi ý 3 bậc khi kẹt), rồi đối chiếu với <code>02-kiem-toan-ban-chuan.mjs</code> và chạy thêm <code>audit-local.mjs</code> trên Node 22.</li>
    <li>Mở repo đề tài bạn đã chọn ở Bài 0.7: rà <code>client/src/</code> bảo đảm không có import chéo feature, gỡ sạch thẻ/lệnh nạp <code>bootstrap.bundle.min.js</code> (nếu có), rồi kiểm trực tiếp 2 ca trên trình duyệt: (a) đăng nhập xong bấm F5 ở một trang bảo vệ (như <code>/my-bookings</code>) — URL phải giữ nguyên, không bị đá về <code>/login</code>; (b) đăng nhập bằng tài khoản vai trò thấp (như <code>PLAYER</code>), gõ tay đường dẫn quản trị (như <code>/admin/courts</code>) — màn hình phải hiện trang <code>/forbidden</code> (403).</li>
    <li>Mở tab Network của Chrome DevTools khi gửi 1 form sai (<code>422</code>) và 1 thao tác trùng/xung đột (<code>409</code>) tới backend Express của bạn; lưu ảnh chụp vào OneDrive <code>03_Logs/</code> và gắn tag <code>m4-frontend-iter2-v1.0</code>. <em>(Bạn tự học một mình: làm đủ Bước 1–4 trên 2 màn hình lõi của đề tài và đính ảnh + log lint vào README Mốc 4.)</em></li>
  </ol>
  <p><strong>Đạt khi:</strong> Lần chạy kiểm toán trên máy in ra <code>14/14 [PASS]</code> (<code>KET QUA: DAT</code>), lệnh <code>npm run lint</code> và <code>npm run format:check</code> của dự án bạn trả mã thoát <code>0</code>, và bạn có đủ bằng chứng Network tab cho <code>201</code>, <code>401 &rarr; 1 lần refresh &rarr; 200</code>, <code>422</code> và <code>409</code> trên chính đề tài mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">One-way dependency rule (Luật phụ thuộc một chiều)</span><span class="v">Quy tắc cho phép <code>app &rarr; features &rarr; components/common &rarr; lib</code>, cấm các feature import chéo nhau hoặc tầng chung import ngược lên feature.</span></div>
  <div class="kv"><span class="k">Design Tokens (Biến thiết kế CSS)</span><span class="v">Các biến màu sắc/khoảng cách tập trung (như <code>--bs-primary</code>, <code>--bs-btn-bg</code>) trong <code>theme.css</code> giúp mọi màn hình đồng bộ giao diện.</span></div>
  <div class="kv"><span class="k">Open Redirect (Chuyển hướng mở)</span><span class="v">Lỗ hổng bảo mật khi tham số <code>?next=</code> không được lọc, cho phép kẻ xấu chuyển người dùng đã đăng nhập sang trang lừa đảo bên ngoài.</span></div>
  <div class="kv"><span class="k">Single-flight refresh (Làm mới token gộp một chuyến)</span><span class="v">Cơ chế cho nhiều request 401 cùng chờ chung một Promise <code>/auth/refresh</code> để chỉ gọi làm mới đúng 1 lần duy nhất.</span></div>
  <div class="kv"><span class="k">AbortController (Bộ hủy yêu cầu mạng)</span><span class="v">API chuẩn của trình duyệt và Node.js dùng để hủy request HTTP cũ khi bộ lọc đổi nhanh, triệt tiêu race condition.</span></div>
  <div class="kv"><span class="k">Background refetch (Tải lại nền — <code>isRefetching</code>)</span><span class="v">Tải dữ liệu mới ở chế độ nền mà vẫn giữ nguyên bảng cũ đang hiển thị, tránh màn hình chớp trắng về skeleton.</span></div>
  <div class="kv"><span class="k">Empty-filtered vs Empty-initial (Rỗng do lọc vs Rỗng gốc)</span><span class="v">Phân biệt không có dòng nào khớp bộ lọc hiện tại (hiện nút Xóa bộ lọc) với hệ thống chưa có dữ liệu ban đầu (hiện nút tạo mới).</span></div>
  <div class="kv"><span class="k">Multipart boundary (Ranh giới gói tải tệp)</span><span class="v">Chuỗi ngăn cách do trình duyệt tự sinh cho yêu cầu <code>FormData</code> khi ta không ép cứng <code>Content-Type: application/json</code>.</span></div>
  <div class="kv"><span class="k">CORS Credentials &amp; <code>SameSite</code> Cookie (CORS kèm cookie &amp; chống CSRF)</span><span class="v">Gửi cookie <code>HttpOnly</code> qua <code>credentials: 'include'</code> đòi hỏi backend bật <code>Access-Control-Allow-Credentials: true</code> kèm Origin cụ thể (không <code>*</code>), đồng thời đặt cờ <code>SameSite</code>/<code>Secure</code> cho cookie và lưu ý phòng chống CSRF.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Front end React nhóm 4–6 người chỉ mở rộng sạch qua Iteration 1–2 khi cả nhóm tuân thủ luật phụ thuộc một chiều (<code>app &rarr; features &rarr; common &rarr; lib</code>), dùng chung token CSS React-Bootstrap (không nạp <code>bootstrap.bundle.min.js</code>) và khóa chuẩn ESLint/Prettier.</li>
  <li><code>ProtectedRoute</code> bắt buộc chờ lúc <code>authStatus === 'loading'</code> (F5), đưa người sai vai trò sang trang <code>/forbidden</code> (403) thay vì <code>/login</code>, và lọc <code>?next=</code> chống Open Redirect — trong khi lớp bảo mật thật vẫn nằm ở Express.</li>
  <li>Một lớp API client duy nhất đọc <code>VITE_API_BASE_URL</code>, bật <code>credentials: 'include'</code> và khóa single-flight 401 refresh sẽ chặn đứng bão refresh song song, vòng lặp vô hạn và lỗi hỏng upload <code>FormData</code>.</li>
  <li>Mọi màn hình dữ liệu phải phủ đủ 4 trạng thái (Loading, Error có thử lại, Empty-filtered vs Empty-initial, Success kèm <code>isRefetching</code>) cùng <code>AbortController</code> / biến đếm thứ tự chống dữ liệu cũ ghi đè.</li>
  <li>Chuyển đổi tường minh ngày giờ Việt Nam (<code>+07:00</code>) sang ISO UTC trước khi gửi lên API, và ánh xạ rõ ràng <code>422</code> xuống từng ô nhập cùng banner nổi cho <code>409</code>.</li>
  <li>Sau khi gắn tag Mốc 4 (<code>m4-frontend-iter2-v1.0</code>), hãy hoàn thành <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-5-quiz">Bài 4.5 (Kiểm tra Chương 4)</a> trước khi bước sang Chương 5 xây dựng tính năng lõi end-to-end, kiểm thử tự động và client React Native.</li>
</ul>

<a class="link-card" href="https://react.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React (react.dev)</span><span class="lc-sub">Nguồn chuẩn về tổ chức component, hàm dọn dẹp Effect với AbortController, Context và phân tầng state.</span></span>
</a>
<a class="link-card" href="https://reactrouter.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React Router</span><span class="lc-sub">Hướng dẫn chi tiết Layout Route (&lt;Outlet /&gt;), định tuyến lồng nhau, chốt chuyển hướng, useSearchParams và route 404.</span></span>
</a>
<a class="link-card" href="https://react-bootstrap.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎨</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React-Bootstrap</span><span class="lc-sub">Bộ component Bootstrap 5 viết riêng cho React (Table, Pagination, Form, Modal, Spinner) không cần nạp bootstrap.bundle.min.js.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN — Mã trạng thái HTTP</span><span class="lc-sub">Tra cứu nhanh ý nghĩa các mã 201, 400, 401, 403, 404, 409 và 422 dùng trong lớp ánh xạ lỗi FE–BE.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Giải thích vì sao chốt phía client chỉ phục vụ UX và cách backend bảo vệ xác thực, CORS cùng kiểm dữ liệu đầu vào.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — Chapter 4 quiz|||4.5 — Kiểm tra Chương 4",
      slug: "wdp301-d4-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 4 (Bài 4.1–4.4): React-Bootstrap & token, cây thư mục theo feature, ProtectedRoute & Open Redirect, API client single-flight 401, 4 trạng thái & AbortController, validate form 2 lớp, phân tầng state và lỗi tích hợp FE–BE.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 4 · Lesson 4.5 · Quiz (Iteration 1–2 — Frontend React SPA · CLO2, CLO3, CLO4, CLO5 · CQ4.1, CQ4.3, CQ6.1, CQ7.3)</span>
<h2>Check if your team&#39;s React SPA structure, API client and FE–BE integration are ready for Iteration 2 review</h2>
<p class="lead">Eight scenario-based questions (12 minutes) synthesizing all of Chapter 4 from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Lesson 4.1</a> through <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lesson 4.4</a> across our running project <strong>ClinicBook (Group G03)</strong> and Lab project <strong>CourtBook (Group G07)</strong>. Picture your team&#39;s React front end like a <strong>modern multi-counter clinic reception hall</strong>: unified signage and uniforms are your React-Bootstrap kit plus Bootstrap 5.3 theme tokens, clearly marked corridors with one-way flow are your feature folders and unidirectional imports, the lobby access desk is <code>ProtectedRoute</code> + <code>sanitizeNextPath</code> (convenient signage that never replaces the locked medical vault on Express), the central dispatch window is your shared API client running one single-flight refresh instead of three competing token renewals, and the live queue display board keeps showing current numbers smoothly during updates rather than blanking out on every click. Every question drops you straight into a realistic WDP301 code review, integration debug session, or 45-minute team review checkpoint.</p>

<div class="callout ok"><strong>Target score: 7/8 or higher.</strong> Watch closely for two high-cost mistake groups in WDP301 Iteration 1–2 reviews: (1) <strong>team architecture &amp; routing shortcuts</strong> (loading <code>bootstrap.bundle.min.js</code> alongside React, letting sibling features import each other, turning <code>DataTable</code> into a God Component, redirecting wrong roles to <code>/login</code> instead of <code>/forbidden</code>, missing <code>authStatus === &#39;loading&#39;</code> on F5, or leaving <code>?next=</code> open to <code>//evil.example</code> and <code>/&#92;t/evil.example</code>) and (2) <strong>data-layer &amp; FE–BE integration bugs</strong> (firing 3 concurrent <code>/auth/refresh</code> calls on 401, logging users out on <code>503</code> network blips, letting stale search responses overwrite newer ones, skipping server validation, forcing <code>Content-Type: application/json</code> onto <code>FormData</code>, or sending local Vietnam times without <code>+07:00</code>). Studying solo? Answer each scenario wearing both the Frontend Lead and Code Reviewer hats.</div>

<h3>Self-check before you start</h3>
<p>Every checkpoint below maps directly to the 8 questions in this quiz, linking back to the exact source lesson. Scan each item first — if any point feels fuzzy, review that lesson for five minutes before starting:</p>
<ul>
  <li><strong>I can</strong> standardize one UI kit (<code>react-bootstrap</code> + <code>bootstrap.min.css</code>, never loading <code>bootstrap.bundle.min.js</code> alongside React) and override Bootstrap 5.3 <code>.btn-primary</code> color tokens in <code>theme.css</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Lesson 4.2</a>).</li>
  <li><strong>I can</strong> fix case-only component filename mismatches for Linux CI via <code>git mv</code> (or a temporary name), catch mismatched imports with ESLint <code>import/no-unresolved</code> (<code>caseSensitive</code>), and enforce shared code style with ESLint + Prettier (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Lesson 4.2</a>).</li>
  <li><strong>I can</strong> organize <code>client/src/</code> by domain feature with unidirectional imports (zero cross-feature sibling imports) and keep shared components (<code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, <code>ConfirmModal</code>) domain-agnostic instead of God Components (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Lesson 4.2</a>).</li>
  <li><strong>I can</strong> wire multi-role React Router layouts and role menus from one route config, waiting for session restore on F5 so valid users are never kicked out (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Lesson 4.2</a>).</li>
  <li><strong>I can</strong> separate unauthenticated redirects (<code>/login?next=...</code>) from wrong-role pages (<code>/forbidden</code>) and bounce logged-in users away from <code>/login</code> via <code>GuestOnlyRoute</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Lesson 4.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>I can</strong> sanitize <code>?next=</code> against Open Redirect attacks (allowing only safe relative paths) and always enforce real authorization on Express (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Lesson 4.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>I can</strong> centralize all HTTP requests in one API client reading <code>VITE_API_BASE_URL</code> with cookie credentials enabled (Axios <code>withCredentials: true</code> or <code>fetch</code> <code>credentials: &#39;include&#39;</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Lesson 4.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a>).</li>
  <li><strong>I can</strong> collapse parallel <code>401</code> responses into a single <code>/auth/refresh</code> call so Refresh Token Rotation does not revoke the session, while skipping auto-refresh on login/refresh endpoints (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>I can</strong> log the user out only when token refresh is rejected (<code>401</code>/<code>403</code>), keeping the current session intact on temporary network or <code>5xx</code> errors (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>I can</strong> handle all 4 screen states and cancel stale search responses with <code>AbortController</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a>), plus implement background <code>isRefetching</code>, <code>empty-initial</code> vs <code>empty-filtered</code>, <code>canRetry</code>, and <code>requestSeq</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>I can</strong> build 2-layer form validation (client UX + mandatory Express validation), block double-submits, map <code>422</code>/<code>409</code> errors cleanly onto the form (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>), and split state cleanly across <code>useState</code>, URL params, <code>AuthContext</code>, and TanStack Query (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a>).</li>
  <li><strong>I can</strong> upload files via <code>FormData</code> without forcing a <code>Content-Type</code> header so the browser sets multipart framing automatically (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>I can</strong> reject invalid calendar dates and convert Vietnam local times (<code>+07:00</code>) to ISO UTC for Express, formatting back to <code>Asia/Ho_Chi_Minh</code> on screen (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>I can</strong> configure an explicit <code>CORS_ORIGINS</code> allowlist with credentials enabled (never <code>*</code> or blind reflection) and prefix client Vite environment variables with <code>VITE_</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — believing "the pages render on localhost and fetch returns JSON" means Chapter 4 is finished.</strong> The most missed Chapter 4 questions mirror live Iteration 2 demo crashes: loading <code>bootstrap.bundle.min.js</code> alongside React-Bootstrap, checking only <code>!next.startsWith(&#39;http&#39;)</code> while letting <code>//evil.example</code> or <code>/&#92;t/evil.example</code> hijack redirects, letting 3 parallel dashboard <code>401</code> calls trigger Refresh Token Reuse Detection, blanking the whole table on Page 2, manually hardcoding <code>Content-Type: multipart/form-data</code> without a boundary on <code>FormData</code>, or sending <code>2026-12-10 18:00</code> without <code>+07:00</code> so bookings shift by 7 hours on a UTC cloud server. A team front end only passes review when architecture, UX resilience, and FE–BE contracts hold up together.</p></div>

<h3>Chapter 4 roadmap at a glance</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">4.1 · Baseline</span> <span class="lz-t">Starter Axios &amp; API Call Flow</span> <span class="lz-d">Understand the vertical slice: one central Axios instance, fetching on mount, and catching <code>409</code>/<code>401</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Lesson 4.1</a>). Your React app can wrap either Axios (<code>withCredentials: true</code>, shown in Lessons 4.1 &amp; 4.3) or native <code>fetch</code> (<code>credentials: &#39;include&#39;</code>, used in Lab 4.4 &amp; this quiz) — both are equivalent, as long as the whole team standardizes on one client.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.2 · Structure</span> <span class="lz-t">Theme, Folders &amp; Routing</span> <span class="lz-d">Lock React-Bootstrap tokens, feature folders + unidirectional imports, 4 shared components, multi-role <code>ProtectedRoute</code>, Open Redirect filter, and ESLint/Prettier (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Lesson 4.2</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.3 · Data &amp; API</span> <span class="lz-t">Single-Flight, States &amp; Forms</span> <span class="lz-d">Build the single-flight 401 API client, 4 screen states + <code>AbortController</code>, 2-layer validation + <code>422</code>/<code>409</code> mapping, 4 state layers, and the CQ7.3 integration map (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.4 · Lab &amp; M4</span> <span class="lz-t">14-Point Audit &amp; Milestone 4</span> <span class="lz-d">Repair 14 live front-end &amp; integration defects on CourtBook (Group G07) against Express 5 — including <code>isRefetching</code>, <code>empty-initial</code>/<code>empty-filtered</code>, <code>canRetry</code>, and <code>requestSeq</code> — then apply Milestone 4 to your own project (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.5 · Quiz &amp; Next</span> <span class="lz-t">Chapter 4 Gate &rarr; Core Feature &amp; Testing</span> <span class="lz-d">Pass this 8-question review gate, then move to Chapter 5 (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Lesson 5.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>) to build, self-test, and integrate your core feature end-to-end.</span>
  </div>
</div>

<h3>🎯 What the lecturer asks</h3>
<p>Beyond picking the right quiz answers, rehearse crisp 30-second verbal answers to the FLM Constructive Questions tied to Chapter 4 (<code>CQ4.1</code>, <code>CQ4.3</code>, <code>CQ6.1</code>, <code>CQ7.3</code>) plus one security follow-up at your 45-minute team review:</p>
<ol>
  <li><strong>CQ4.1 — "Which UI theme/template and shared components did your team standardize on, and how do you avoid duplicate UI code?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "We standardized on React-Bootstrap with <code>bootstrap.min.css</code> (never loading <code>bootstrap.bundle.min.js</code> alongside React) and locked brand colors in <code>styles/theme.css</code> including Bootstrap 5.3 <code>.btn-primary</code> variables (<code>--bs-btn-bg</code>, <code>--bs-btn-border-color</code>). We extracted domain-agnostic components — <code>DataTable</code>, <code>PaginationBar</code> (matching <code>{ data, meta }</code>), <code>FormField</code>, <code>ConfirmModal</code>, and <code>AsyncStateView</code> — into <code>components/common/</code> using clean props and render callbacks so nobody copy-pastes tables or modals across screens."</li>
    </ul>
  </li>
  <li><strong>CQ4.3 — "How is your React folder structure organized, what are your import rules, and how do you prevent style/casing conflicts across teammates?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "We organize <code>client/src/</code> by domain feature (<code>features/auth</code>, <code>doctors</code>, <code>appointments</code>, <code>admin</code>) with strict unidirectional dependencies: <code>app/routes</code> &rarr; <code>features/*</code> &rarr; <code>components/common</code> and <code>lib</code>. Sibling features never import each other&#39;s internals; shared pieces move to <code>components/common/</code>. We enforce exact PascalCase component filenames (fixing case-only mismatches via <code>git mv</code> and catching bad imports with ESLint <code>import/no-unresolved</code> <code>caseSensitive</code> so Linux CI never breaks) plus a shared ESLint 9 Flat Config and Prettier check."</li>
    </ul>
  </li>
  <li><strong>CQ6.1 — "Walk me through the data, states, and events on your booking or listing screen when the Access Token expires or the user types quickly."</strong>
    <ul>
      <li><strong>Model answer:</strong> "Every data screen goes through our centralized API client (<code>VITE_API_BASE_URL</code>, <code>credentials: &#39;include&#39;</code>). If 3 parallel calls receive <code>401</code>, a single-flight <code>inflightRefresh</code> Promise collapses them into one <code>/auth/refresh</code> call and retries once with <code>_retry: true</code> (never logging out on transient <code>5xx</code>). Each screen handles all 4 states (keeping rows with <code>isRefetching: true</code> during pagination, splitting <code>empty-initial</code> vs <code>empty-filtered</code>, and offering Retry on error), cancels stale searches via <code>AbortController</code> + <code>requestSeq</code>, and maps <code>422 error.details</code> and <code>409 SLOT_CONFLICT</code> cleanly onto <code>FormField</code>."</li>
    </ul>
  </li>
  <li><strong>CQ7.3 — "What were the hardest FE–BE integration bugs your team faced in Iteration 1–2, and how did you verify the fixes?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "Three classic bugs stood out: (1) forcing <code>Content-Type: application/json</code> broke <code>FormData</code> photo uploads with <code>400</code> — fixed by deleting <code>Content-Type</code> when <code>body instanceof FormData</code> so the browser writes the multipart boundary; (2) booking timestamps shifted by 7 hours on UTC servers — fixed by validating calendar rollover and parsing explicit <code>+07:00</code> into ISO UTC (formatting back to <code>Asia/Ho_Chi_Minh</code> on display); and (3) CORS credentials failing on <code>origin: &#39;*&#39;</code> — fixed with an explicit <code>CORS_ORIGINS</code> allowlist plus <code>Access-Control-Allow-Credentials: true</code>, verified directly in Chrome DevTools Network."</li>
    </ul>
  </li>
  <li><strong>Routing &amp; Security follow-up (CLO3) — "If <code>ProtectedRoute</code> already hides <code>/admin/courts</code> from <code>PLAYER</code> users, why do we still worry about Express role checks and <code>?next=</code> redirects?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "<code>ProtectedRoute</code> runs in the browser, so it only protects UX — anyone can bypass React completely with <code>curl</code> or Postman, making Express <code>requireAuth</code> + <code>requireRole(&#39;ADMIN&#39;)</code> mandatory. Meanwhile, unvalidated <code>?next=</code> parameters enable Open Redirect phishing via <code>//evil.example</code> or <code>/&#92;t/evil.example</code>, so <code>sanitizeNextPath</code> allows only single-slash relative paths and blocks control characters and backslashes via <code>/[&#92;u0000-&#92;u001f&#92;u007f&#92;&#92;]/</code>."</li>
    </ul>
  </li>
</ol>

<h3>🏢 At work: why reviewers block Merge Requests on Chapter 4 mistakes</h3>
<div class="note-ct">
  <p>During an OJT placement or a production React team review (including live setups like <code>cuongthai.com</code>, which runs a Next.js/React front end talking to a Node.js + Express + TypeScript backend and tracks tasks/reviews on its internal Jira-style tool <strong>CT Work</strong>), senior engineers routinely mark a Merge Request as <strong>Request Changes</strong> for three front-end shortcuts:</p>
  <ul>
    <li><strong>Cross-feature spaghetti &amp; mega-Context dumps:</strong> Importing internals across sibling features or stuffing rapidly changing UI flags and server lists into one root <code>AppContext</code> creates brittle coupling and unnecessary re-renders; production teams keep feature boundaries unidirectional, store filters in URL state (<code>useSearchParams</code>), and delegate server caching to TanStack Query or RTK Query.</li>
    <li><strong>Uncoordinated auth retries &amp; unguarded async effects:</strong> Firing parallel refresh requests without a single-flight lock breaks Refresh Token Rotation, while omitting <code>AbortController</code> cleanup or error/empty states leaves race-condition bugs and blank screens in production.</li>
    <li><strong>Breaking FE–BE contracts silently:</strong> Shipping raw local date strings without timezone offsets, hardcoding <code>Content-Type</code> headers over <code>FormData</code>, or trusting client-only validation without matching server checks turns small PRs into cross-team incidents.</li>
  </ul>
</div>

<h3>💼 Interviewer will ask</h3>
<p>OJT and junior React interviews frequently test whether you have built real integrated apps rather than isolated tutorial components. Rehearse crisp 20-second answers to these three questions:</p>
<ol>
  <li><strong>"How do you handle an expired Access Token when a React page fires multiple API requests at the exact same moment?"</strong>
    <ul>
      <li><strong>Short answer:</strong> "I centralize HTTP calls in one API client with a shared single-flight <code>inflightRefresh</code> Promise cleared in <code>finally</code>. All parallel <code>401</code> calls await that single <code>POST /auth/refresh</code> request, then retry once with a <code>_retry</code> flag. I exclude <code>/auth/login</code> and <code>/auth/refresh</code> from auto-refresh to prevent loops, and only trigger logout once if refresh itself returns <code>401</code>/<code>403</code> — not on temporary <code>5xx</code> or network errors."</li>
    </ul>
  </li>
  <li><strong>"How do you decide whether a piece of state belongs in <code>useState</code>, URL query params, React Context, or TanStack Query?"</strong>
    <ul>
      <li><strong>Short answer:</strong> "I split state into four layers: component-only UI toggles (like a modal open flag) stay in <code>useState</code>; search, filters, and pagination live in URL state via <code>useSearchParams</code> so F5 and Back work naturally; low-frequency global client state like <code>user</code>/<code>authStatus</code> fits a lightweight <code>AuthContext</code>; and remote API data belongs in TanStack Query (or RTK Query) for caching, deduplication, and invalidation."</li>
    </ul>
  </li>
  <li><strong>"Tell me about a tricky FE–BE integration bug you debugged in your team project (STAR format)."</strong>
    <ul>
      <li><strong>Short answer:</strong> "In our 5-person MERN booking project, photo uploads returned <code>400</code> and evening slots shifted by 7 hours after deployment, so I took ownership of fixing both before our Iteration 2 review. Inspecting Chrome DevTools Network revealed our shared API client forced <code>Content-Type: application/json</code> onto <code>FormData</code> and sent raw date strings without <code>+07:00</code>. I deleted <code>Content-Type</code> for <code>FormData</code>, converted validated <code>+07:00</code> inputs to ISO UTC (formatting back to <code>Asia/Ho_Chi_Minh</code> on UI), and added an automated Node integration check. As a result, image uploads worked across all 3 tested browsers, booking times matched accurately on the UTC server, all automated checks passed, and the team hit zero FE–BE regressions during the Iteration 2 review."</li>
    </ul>
  </li>
</ol>

<p>Want to go deeper on any React architecture, state, or API integration topic after this quiz? Revisit <a href="/academy/courses/front-end-web-development-with-react">FER202</a> or jump straight to the deep-dive lessons: <a href="/courses/react/learn?lessonSlug=rx-7-3-cau-truc">React — Scalable feature structure</a>, <a href="/courses/react/learn?lessonSlug=rx-7-2-layout">React — Layouts &amp; protected routes</a>, <a href="/courses/react/learn?lessonSlug=rx-6-1-fetch">React — Fetch, race conditions &amp; AbortController</a>, <a href="/courses/react/learn?lessonSlug=rx-6-2-tanstack">React — TanStack Query</a>, <a href="/courses/react/learn?lessonSlug=rx-14-1-xac-thuc">React — Client auth &amp; 401 refresh</a>, <a href="/courses/react/learn?lessonSlug=rx-14-2-api-that">React — Real APIs &amp; Vite env</a>, and <a href="/courses/authentication/learn?lessonSlug=auth-5-5-cuoc-dua-refresh">Authentication — Refresh token race conditions</a>.</p>

<a class="link-card" href="https://react.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">React Official Documentation</span><span class="lc-sub">Reference for component composition, effect cleanup with AbortController, Context trade-offs, and managing state cleanly.</span></span>
</a>
<a class="link-card" href="https://reactrouter.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">React Router Documentation</span><span class="lc-sub">Official guide to nested layout routes (&lt;Outlet /&gt;), &lt;Navigate /&gt;, useSearchParams URL state, and wildcard 404 routes.</span></span>
</a>
<a class="link-card" href="https://react-bootstrap.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎨</span>
  <span class="lc-body"><span class="lc-title">React-Bootstrap Documentation</span><span class="lc-sub">React-native Bootstrap components (Table, Pagination, Form, Modal, Spinner) that replace Bootstrap&#39;s imperative JS bundle cleanly.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">MDN — HTTP Response Status Codes</span><span class="lc-sub">Exact semantics of 400, 401, 403, 404, 409 Conflict, 422 Unprocessable Content, and 5xx errors for consistent FE–BE mapping.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Why client-side guards and validation are UX only, plus strict server-side input validation and CORS allowlist rules.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 4 · Bài 4.5 · Kiểm tra (Iteration 1–2 — Frontend React SPA · CLO2, CLO3, CLO4, CLO5 · CQ4.1, CQ4.3, CQ6.1, CQ7.3)</span>
<h2>Kiểm tra xem cấu trúc React SPA, API client và tích hợp FE–BE của nhóm đã sẵn sàng cho review Iteration 2 chưa</h2>
<p class="lead">Tám câu hỏi tình huống (12 phút) tổng hợp trọn bộ Chương 4 từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Bài 4.1</a> đến <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Bài 4.4</a> xoay quanh đề tài xuyên suốt <strong>ClinicBook (Nhóm G03)</strong> và dự án Lab <strong>CourtBook (Nhóm G07)</strong>. Hãy hình dung tầng front end React của cả nhóm giống <strong>sảnh tiếp đón nhiều quầy của một phòng khám hiện đại</strong>: biển chỉ dẫn và đồng phục thống nhất chính là bộ React-Bootstrap cùng token giao diện Bootstrap 5.3, hành lang phân khu đi một chiều là cây thư mục theo feature và luật import một chiều, bàn hướng dẫn ngay cửa là <code>ProtectedRoute</code> + <code>sanitizeNextPath</code> (chỉ dẫn mượt trải nghiệm chứ không bao giờ thay thế khóa cửa phòng hồ sơ phía Express), quầy điều phối trung tâm là lớp API client dùng chung chỉ đổi thẻ đúng 1 lần theo kiểu single-flight thay vì 3 người chen nhau đi đổi cùng lúc, còn bảng số điện tử giữ nguyên danh sách đang xem lúc cập nhật thay vì tắt đen toàn bộ mỗi cú bấm. Mỗi câu đặt bạn thẳng vào một ca review mã, gỡ lỗi tích hợp hoặc buổi chấm Iteration 1–2 45 phút/nhóm ngoài đời thật.</p>

<div class="callout ok"><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Hãy cảnh giác đặc biệt với hai nhóm lỗi đắt giá nhất ở các buổi review Front End Iteration 1–2 của WDP301: (1) <strong>làm tắt kiến trúc nhóm &amp; định tuyến</strong> (nạp <code>bootstrap.bundle.min.js</code> song song với React, để hai feature ngang hàng import chéo nhau, nhồi cờ biến <code>DataTable</code> thành God Component, đẩy người sai vai trò về <code>/login</code> thay vì <code>/forbidden</code>, quên kiểm <code>authStatus === &#39;loading&#39;</code> lúc bấm F5, hoặc mở hở <code>?next=</code> cho <code>//evil.example</code> và <code>/&#92;t/evil.example</code>) và (2) <strong>bẫy tầng dữ liệu &amp; tích hợp FE–BE</strong> (bắn 3 lệnh <code>/auth/refresh</code> song song khi dính 401, đăng xuất oan người dùng khi gặp <code>503</code> tạm thời, để phản hồi tìm kiếm cũ đè mất kết quả mới, xóa validate phía server, ép <code>Content-Type: application/json</code> lên <code>FormData</code>, hay gửi giờ Việt Nam thô thiếu <code>+07:00</code>). Nếu đang tự học một mình, hãy giải từng tình huống trong vai đồng thời Frontend Lead và Người review mã.</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Mọi gạch đầu dòng dưới đây đều được kiểm tra trực tiếp trong 8 câu hỏi và gắn đường dẫn về đúng bài gốc. Hãy rà nhanh từng ý trước khi bấm bắt đầu — thấy ý nào còn lơ mơ, mở lại bài gốc xem 5 phút:</p>
<ul>
  <li><strong>Tôi làm được:</strong> thống nhất một bộ UI (<code>react-bootstrap</code> + <code>bootstrap.min.css</code>, tuyệt đối không nạp <code>bootstrap.bundle.min.js</code> song song với React) và ghi đè bộ token màu nút <code>.btn-primary</code> của Bootstrap 5.3 trong <code>theme.css</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Bài 4.2</a>).</li>
  <li><strong>Tôi làm được:</strong> sửa tên tệp component lệch hoa/thường cho Linux CI bằng <code>git mv</code> (hoặc đổi qua tên tạm), bắt lỗi import lệch bằng ESLint <code>import/no-unresolved</code> (<code>caseSensitive</code>), và giữ chuẩn mã nguồn chung bằng ESLint + Prettier (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Bài 4.2</a>).</li>
  <li><strong>Tôi làm được:</strong> tổ chức <code>client/src/</code> theo tính năng nghiệp vụ với luật phụ thuộc một chiều (cấm hai feature ngang hàng import chéo) và giữ component dùng chung (<code>DataTable</code>, <code>PaginationBar</code>, <code>FormField</code>, <code>ConfirmModal</code>) trung lập nghiệp vụ để tránh God Component (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Bài 4.2</a>).</li>
  <li><strong>Tôi làm được:</strong> dựng layout React Router nhiều vai trò và menu từ một nguồn cấu hình chung, đồng thời chờ khôi phục phiên lúc bấm F5 để người dùng hợp lệ không bị đá ra ngoài (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Bài 4.2</a>).</li>
  <li><strong>Tôi làm được:</strong> tách rõ chuyển hướng khi chưa đăng nhập (<code>/login?next=...</code>) với trang sai quyền (<code>/forbidden</code>) và đẩy người đã đăng nhập ra khỏi <code>/login</code> bằng <code>GuestOnlyRoute</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Bài 4.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>Tôi làm được:</strong> lọc tham số <code>?next=</code> chống tấn công Open Redirect (chuyển hướng mở — chỉ nhận đường dẫn tương đối an toàn) và luôn giữ kiểm quyền thật ở phía Express (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Bài 4.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>Tôi làm được:</strong> gom mọi lệnh gọi HTTP về một API client đọc <code>VITE_API_BASE_URL</code> kèm gửi cookie xác thực (<code>withCredentials: true</code> trên Axios hoặc <code>credentials: &#39;include&#39;</code> trên <code>fetch</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Bài 4.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a>).</li>
  <li><strong>Tôi làm được:</strong> gom nhiều phản hồi <code>401</code> song song về đúng một lần gọi <code>/auth/refresh</code> để không kích hoạt thu hồi phiên của Xoay vòng Refresh Token, đồng thời loại trừ endpoint đăng nhập/refresh khỏi tự refresh (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>Tôi làm được:</strong> chỉ đăng xuất người dùng khi chính lệnh refresh bị từ chối (<code>401</code>/<code>403</code>), và giữ nguyên phiên khi chỉ gặp lỗi mạng hoặc lỗi máy chủ <code>5xx</code> tạm thời (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>Tôi làm được:</strong> phủ đủ 4 trạng thái màn hình và hủy kết quả tìm kiếm cũ bằng <code>AbortController</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a>), đồng thời triển khai <code>isRefetching</code> khi chuyển trang, tách <code>empty-initial</code> vs <code>empty-filtered</code>, <code>canRetry</code> và <code>requestSeq</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>Tôi làm được:</strong> làm validate form 2 lớp (UX phía client + validate bắt buộc ở Express), chặn gửi đúp, ánh xạ gọn lỗi <code>422</code>/<code>409</code> lên form (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>), và phân đúng 4 tầng state: <code>useState</code>, URL params, <code>AuthContext</code> và TanStack Query (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a>).</li>
  <li><strong>Tôi làm được:</strong> tải tệp qua <code>FormData</code> mà không ép header <code>Content-Type</code> để trình duyệt tự đóng gói multipart đúng chuẩn (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>Tôi làm được:</strong> chặn ngày lịch không hợp lệ và đổi giờ Việt Nam (<code>+07:00</code>) sang chuẩn ISO UTC trước khi gửi Express, rồi hiển thị lại theo <code>Asia/Ho_Chi_Minh</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
  <li><strong>Tôi làm được:</strong> cấu hình danh sách trắng <code>CORS_ORIGINS</code> cụ thể kèm bật gửi cookie (không dùng <code>*</code> hay phản chiếu mù) và đặt tiền tố <code>VITE_</code> cho biến môi trường client (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "mở localhost thấy hiện giao diện và fetch trả ra JSON" là xong Chương 4.</strong> Những câu hay sai nhất của Chương 4 trùng khít với các pha gãy demo Iteration 2 ngoài đời thật: nạp <code>bootstrap.bundle.min.js</code> chung với React-Bootstrap gây xung đột DOM, chỉ kiểm <code>!next.startsWith(&#39;http&#39;)</code> để lọt <code>//evil.example</code> và <code>/&#92;t/evil.example</code>, để 3 request <code>401</code> song song bắn 3 lệnh refresh kích hoạt Phát hiện tái dùng, bấm Trang 2 xóa trắng cả bảng, tự gán tay <code>Content-Type: multipart/form-data</code> thiếu boundary lên <code>FormData</code>, hay gửi <code>2026-12-10 18:00</code> thiếu <code>+07:00</code> khiến lịch đặt bị lệch 7 tiếng trên máy chủ UTC. Front end làm nhóm chỉ qua ải review khi kiến trúc, trải nghiệm chịu lỗi và hợp đồng FE–BE khớp chặt nhau.</p></div>

<h3>Ôn nhanh mạch Chương 4 trước khi bấm làm bài</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">4.1 · Nền tảng</span> <span class="lz-t">Axios &amp; Luồng gọi API khởi đầu</span> <span class="lz-d">Nắm lát cắt dọc cơ bản: một axios client tập trung, gọi API khi mount và bắt lỗi <code>409</code>/<code>401</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-4-1-react-api">Bài 4.1</a>). Ứng dụng React của nhóm có thể bọc Axios (<code>withCredentials: true</code> như ở Bài 4.1 &amp; 4.3) hoặc <code>fetch</code> thuần (<code>credentials: &#39;include&#39;</code> như ở Lab 4.4 &amp; bài quiz này) — hai cách tương đương nhau, miễn cả nhóm chốt dùng thống nhất một loại.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.2 · Cấu trúc</span> <span class="lz-t">Theme, Thư mục &amp; Định tuyến</span> <span class="lz-d">Chốt token React-Bootstrap, thư mục theo feature + import một chiều, 4 component dùng chung, <code>ProtectedRoute</code> nhiều vai trò, lọc Open Redirect và ESLint/Prettier (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-2-cau-truc-frontend">Bài 4.2</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.3 · Dữ liệu</span> <span class="lz-t">Single-Flight, 4 Trạng thái &amp; Form</span> <span class="lz-d">Xây API client single-flight 401, 4 trạng thái + <code>AbortController</code>, validate 2 lớp + ánh xạ <code>422</code>/<code>409</code>, 4 tầng state và bảng lỗi tích hợp CQ7.3 (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.4 · Lab &amp; M4</span> <span class="lz-t">Kiểm toán 14 lỗi &amp; Mốc dự án 4</span> <span class="lz-d">Vá đủ 14 lỗi front end &amp; tích hợp trên CourtBook (Nhóm G07) nối thẳng Express 5 — gồm <code>isRefetching</code>, <code>empty-initial</code>/<code>empty-filtered</code>, <code>canRetry</code> và <code>requestSeq</code> — rồi áp Mốc 4 vào đề tài của chính bạn (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4.4</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">4.5 · Chốt &amp; Tiếp</span> <span class="lz-t">Kiểm tra Chương 4 &rarr; Tính năng lõi &amp; Test</span> <span class="lz-d">Vượt chốt kiểm tra 8 câu này rồi bước sang Chương 5 (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Bài 5.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>) để dựng, tự kiểm và tích hợp tính năng lõi end-to-end.</span>
  </div>
</div>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Ngoài việc chọn đúng 8 câu trắc nghiệm, hãy tập trả lời gọn trong khoảng 30 giây cho các câu hỏi kiến tạo FLM gắn với Chương 4 (<code>CQ4.1</code>, <code>CQ4.3</code>, <code>CQ6.1</code>, <code>CQ7.3</code>) cùng 1 câu hỏi bảo mật định tuyến rất hay gặp trong buổi review 45 phút/nhóm:</p>
<ol>
  <li><strong>CQ4.1 — "Nhóm chọn bộ theme/template UI và những component dùng chung nào, làm sao để tránh chép-dán mã UI lặp?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Nhóm thống nhất dùng React-Bootstrap kèm <code>bootstrap.min.css</code> (không nạp <code>bootstrap.bundle.min.js</code> song song với React) và khóa màu thương hiệu trong <code>styles/theme.css</code> bao gồm bộ biến nút <code>.btn-primary</code> của Bootstrap 5.3 (<code>--bs-btn-bg</code>, <code>--bs-btn-border-color</code>). Nhóm tách các component trung lập nghiệp vụ — <code>DataTable</code>, <code>PaginationBar</code> (khớp hợp đồng <code>{ data, meta }</code>), <code>FormField</code>, <code>ConfirmModal</code> và <code>AsyncStateView</code> — vào <code>components/common/</code> nhận props và hàm render để mọi màn hình tái dùng thống nhất."</li>
    </ul>
  </li>
  <li><strong>CQ4.3 — "Nhóm tổ chức cây thư mục React ra sao, đặt luật import thế nào và làm sao tránh lỗi lệch phong cách/hoa thường giữa các thành viên?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Nhóm chia <code>client/src/</code> theo tính năng nghiệp vụ (<code>features/auth</code>, <code>doctors</code>, <code>appointments</code>, <code>admin</code>) với luật phụ thuộc một chiều: <code>app/routes</code> &rarr; <code>features/*</code> &rarr; <code>components/common</code> và <code>lib</code>. Hai feature ngang hàng không được import nội bộ của nhau; mảnh UI thật sự dùng chung được nhấc lên <code>components/common/</code>. Nhóm khóa tên tệp component PascalCase chuẩn xác (đổi tên lệch hoa/thường bằng <code>git mv</code> và bắt lỗi import lệch bằng ESLint <code>import/no-unresolved</code> <code>caseSensitive</code> để Linux CI không gãy) cùng bộ ESLint 9 Flat Config và Prettier chạy kiểm chung."</li>
    </ul>
  </li>
  <li><strong>CQ6.1 — "Hãy trình bày dữ liệu, trạng thái và sự kiện trên màn danh sách/đặt lịch khi Access Token hết hạn hoặc người dùng gõ tìm liên tục."</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Mọi màn đi qua lớp API client dùng chung (<code>VITE_API_BASE_URL</code>, <code>credentials: &#39;include&#39;</code>). Nếu 3 request nhận <code>401</code> cùng lúc, khóa single-flight <code>inflightRefresh</code> gom chúng thành đúng 1 lệnh <code>/auth/refresh</code> rồi thử lại 1 lần với <code>_retry: true</code> (không đăng xuất oan khi lỗi <code>5xx</code> tạm thời). Màn hình phủ đủ 4 trạng thái (giữ nguyên dòng kèm <code>isRefetching: true</code> lúc chuyển trang, tách <code>empty-initial</code> vs <code>empty-filtered</code>, luôn có nút Thử lại khi lỗi), hủy lệnh tìm cũ bằng <code>AbortController</code> + <code>requestSeq</code>, và ánh xạ <code>422 error.details</code> cùng <code>409 SLOT_CONFLICT</code> thẳng lên <code>FormField</code>."</li>
    </ul>
  </li>
  <li><strong>CQ7.3 — "Những lỗi tích hợp FE–BE khó nhất nhóm gặp ở Iteration 1–2 là gì, và nhóm kiểm chứng bản vá ra sao?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Ba lỗi rõ nhất gồm: (1) ép <code>Content-Type: application/json</code> làm hỏng tải ảnh <code>FormData</code> với mã <code>400</code> — sửa bằng cách xóa <code>Content-Type</code> khi <code>body instanceof FormData</code> để trình duyệt tự gắn boundary; (2) giờ đặt lịch bị lệch 7 tiếng trên server UTC — sửa bằng cách kiểm tràn ngày lịch, parse tường minh <code>+07:00</code> sang ISO UTC rồi format lại theo <code>Asia/Ho_Chi_Minh</code> khi hiển thị; và (3) lỗi CORS credentials khi dùng <code>origin: &#39;*&#39;</code> — sửa bằng whitelist <code>CORS_ORIGINS</code> cụ thể cộng <code>Access-Control-Allow-Credentials: true</code>, kiểm chứng trực tiếp trên Chrome DevTools Network."</li>
    </ul>
  </li>
  <li><strong>Câu hỏi bảo mật định tuyến (CLO3) — "Nếu <code>ProtectedRoute</code> đã ẩn <code>/admin/courts</code> khỏi tài khoản <code>PLAYER</code> rồi, sao vẫn cần kiểm quyền ở Express và lọc tham số <code>?next=</code>?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "<code>ProtectedRoute</code> chạy ở trình duyệt nên chỉ là lớp UX — bất kỳ ai cũng bỏ qua React để gọi thẳng API Express bằng <code>curl</code> hoặc Postman, nên <code>requireAuth</code> + <code>requireRole(&#39;ADMIN&#39;)</code> ở server là bắt buộc. Trong khi đó, tham số <code>?next=</code> không lọc mở đường cho tấn công Open Redirect lừa đảo qua <code>//evil.example</code> hay <code>/&#92;t/evil.example</code>, nên <code>sanitizeNextPath</code> chỉ cho phép đường dẫn tương đối bắt đầu bằng một dấu <code>/</code> và chặn ký tự điều khiển cùng dấu <code>&#92;</code> bằng <code>/[&#92;u0000-&#92;u001f&#92;u007f&#92;&#92;]/</code>."</li>
    </ul>
  </li>
</ol>

<h3>🏢 Ở công ty: vì sao reviewer chặn Merge Request vì những lỗi Chương 4</h3>
<div class="note-ct">
  <p>Khi đi OJT hoặc review mã front end React thật ở doanh nghiệp (kể cả những hệ thống vận hành thực tế như <code>cuongthai.com</code> chạy front end Next.js/React nối backend Node.js + Express + TypeScript và quản lý task/review trên công cụ nội bộ <strong>CT Work</strong>), kỹ sư senior thường bấm <strong>Request Changes</strong> chặn ngay Merge Request nếu thấy ba thói quen làm tắt sau:</p>
  <ul>
    <li><strong>Import chéo feature và nhồi mọi thứ vào một Context gốc:</strong> Để hai feature ngang hàng gọi lẫn nội bộ của nhau hoặc dồn cờ UI đổi liên tục cùng dữ liệu server vào chung một <code>AppContext</code> gây phụ thuộc chằng chịt và re-render dây chuyền; đội sản phẩm giữ chặt phụ thuộc một chiều, đưa bộ lọc lên URL state (<code>useSearchParams</code>) và giao cache dữ liệu server cho TanStack Query hoặc RTK Query.</li>
    <li><strong>Gọi refresh token mạnh ai nấy chạy &amp; bỏ ngỏ dọn dẹp bất đồng bộ:</strong> Bắn song song nhiều lệnh refresh thiếu khóa single-flight sẽ tự làm hỏng Xoay vòng Refresh Token, còn quên <code>AbortController</code> hoặc bỏ trống trạng thái lỗi/rỗng tạo ra bug race condition và màn hình trắng trên production.</li>
    <li><strong>Phá ngầm hợp đồng FE–BE:</strong> Gửi chuỗi ngày giờ cục bộ không ghi múi giờ, gán cứng header <code>Content-Type</code> đè lên <code>FormData</code>, hoặc bỏ kiểm dữ liệu ở server vì tin tưởng form client rất dễ biến một MR nhỏ thành sự cố liên đội.</li>
  </ul>
</div>

<h3>💼 Phỏng vấn viên sẽ hỏi</h3>
<p>Phỏng vấn OJT và vị trí React/Fullstack junior rất hay kiểm tra xem bạn đã thực sự tích hợp ứng dụng thật hay mới chỉ làm component tách lẻ. Hãy tập trả lời gọn trong khoảng 20 giây cho 3 câu sau:</p>
<ol>
  <li><strong>"Khi Access Token hết hạn đúng lúc một trang React bắn đồng thời nhiều request API, bạn xử lý ở front end thế nào?"</strong>
    <ul>
      <li><strong>Trả lời gọn:</strong> "Em gom toàn bộ lời gọi HTTP vào một API client có khóa single-flight <code>inflightRefresh</code> dùng chung (dọn trong <code>finally</code>). Mọi request <code>401</code> song song cùng chờ đúng một lệnh <code>POST /auth/refresh</code> rồi thử lại đúng 1 lần với cờ <code>_retry</code>. Em loại trừ <code>/auth/login</code> và <code>/auth/refresh</code> để tránh lặp vô hạn, và chỉ đăng xuất đúng 1 lần khi chính lệnh refresh trả <code>401</code>/<code>403</code> — giữ phiên nếu chỉ gặp lỗi mạng hoặc <code>5xx</code> tạm thời."</li>
    </ul>
  </li>
  <li><strong>"Bạn quyết định đặt một state vào <code>useState</code>, URL query params, React Context hay TanStack Query dựa trên tiêu chí nào?"</strong>
    <ul>
      <li><strong>Trả lời gọn:</strong> "Em chia 4 tầng rõ ràng: trạng thái UI cục bộ (như đóng/mở modal) để ở <code>useState</code>; tìm kiếm, lọc và phân trang đưa lên URL qua <code>useSearchParams</code> để F5 và nút Back chạy chuẩn; state client toàn cục ít thay đổi như <code>user</code>/<code>authStatus</code> đặt trong <code>AuthContext</code> gọn nhẹ; còn dữ liệu lấy từ API giao cho TanStack Query (hoặc RTK Query) lo cache, gom request trùng và làm mới sau mutation."</li>
    </ul>
  </li>
  <li><strong>"Kể về một lỗi tích hợp FE–BE khó bạn từng gỡ trong đồ án nhóm (theo khung STAR)."</strong>
    <ul>
      <li><strong>Trả lời gọn:</strong> "Trong đồ án MERN 5 người, chức năng tải ảnh bị báo <code>400</code> còn khung giờ đặt buổi tối bị lệch 7 tiếng khi chạy thử trên môi trường deploy, nên em nhận trách nhiệm tìm nguyên nhân và xử lý dứt điểm trước buổi review Iteration 2. Soi Chrome DevTools Network, em thấy API client dùng chung ép <code>Content-Type: application/json</code> lên <code>FormData</code> và gửi chuỗi ngày giờ thiếu <code>+07:00</code>. Em xóa <code>Content-Type</code> với <code>FormData</code>, đổi giờ <code>+07:00</code> đã kiểm tràn ngày sang ISO UTC (format lại <code>Asia/Ho_Chi_Minh</code> lúc hiển thị) và viết script Node kiểm chứng tự động. Kết quả là ảnh tải được ổn định trên cả 3 trình duyệt kiểm thử, giờ đặt lịch khớp chính xác trên server UTC, trọn bộ test tích hợp xanh và nhóm không gặp lại lỗi FE–BE nào ở buổi review Iteration 2."</li>
    </ul>
  </li>
</ol>

<p>Muốn đào sâu thêm về kiến trúc React, quản lý state hoặc tích hợp API thực chiến sau bài kiểm tra này? Bạn có thể ôn lại môn <a href="/academy/courses/front-end-web-development-with-react">FER202</a> hoặc mở thẳng các bài chuyên sâu: <a href="/courses/react/learn?lessonSlug=rx-7-3-cau-truc">React — Cấu trúc dự án mở rộng được</a>, <a href="/courses/react/learn?lessonSlug=rx-7-2-layout">React — Layout &amp; trang cần đăng nhập</a>, <a href="/courses/react/learn?lessonSlug=rx-6-1-fetch">React — Fetch, race condition &amp; AbortController</a>, <a href="/courses/react/learn?lessonSlug=rx-6-2-tanstack">React — TanStack Query</a>, <a href="/courses/react/learn?lessonSlug=rx-14-1-xac-thuc">React — Xác thực client &amp; 401 refresh</a>, <a href="/courses/react/learn?lessonSlug=rx-14-2-api-that">React — API thật &amp; biến môi trường Vite</a>, và <a href="/courses/authentication/learn?lessonSlug=auth-5-5-cuoc-dua-refresh">Authentication — Cuộc đua refresh token</a>.</p>

<a class="link-card" href="https://react.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React (react.dev)</span><span class="lc-sub">Nguồn gốc chuẩn về tách component, hàm dọn dẹp Effect với AbortController, đánh đổi của Context và cách phân tầng state.</span></span>
</a>
<a class="link-card" href="https://reactrouter.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React Router</span><span class="lc-sub">Hướng dẫn chi tiết về layout route lồng nhau (&lt;Outlet /&gt;), &lt;Navigate /&gt;, URL state với useSearchParams và route 404.</span></span>
</a>
<a class="link-card" href="https://react-bootstrap.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎨</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React-Bootstrap</span><span class="lc-sub">Bộ component Bootstrap viết thuần cho React (Table, Pagination, Form, Modal, Spinner) thay thế an toàn cho gói JS DOM của Bootstrap.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">MDN — Mã trạng thái phản hồi HTTP</span><span class="lc-sub">Tra cứu chuẩn ngữ nghĩa các mã 400, 401, 403, 404, 409 Conflict, 422 Unprocessable Content và 5xx để ánh xạ đồng nhất giữa FE và BE.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Cơ sở lý thuyết vì sao route guard và validate client chỉ là UX, cùng chuẩn validate server và whitelist CORS.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "During Iteration 1 code review of ClinicBook (Group G03), you spot three issues in a teammate's Merge Request:\n1) client/src/main.jsx imports BOTH react-bootstrap components AND 'bootstrap/dist/js/bootstrap.bundle.min.js' so modals feel snappier.\n2) theme.css overrides only --bs-primary: #0f766e, yet .btn-primary buttons stay default blue in Bootstrap 5.3.\n3) A file is saved as Patientcard.jsx on macOS/Windows while DoctorsPage imports '../components/PatientCard.jsx' — passing locally but failing on Linux GitLab CI.\nWhich fix resolves ALL THREE cleanly per Lesson 4.2?|||Trong buổi review mã Iteration 1 của ClinicBook (Nhóm G03), bạn phát hiện ba vấn đề trong Merge Request của một thành viên:\n1) client/src/main.jsx nạp CẢ component react-bootstrap LẪN 'bootstrap/dist/js/bootstrap.bundle.min.js' cho modal chạy mượt hơn.\n2) theme.css chỉ ghi đè --bs-primary: #0f766e, nhưng các nút .btn-primary vẫn giữ màu xanh mặc định ở Bootstrap 5.3.\n3) Một tệp đặt tên là Patientcard.jsx trên macOS/Windows nhưng DoctorsPage lại import '../components/PatientCard.jsx' — chạy máy cá nhân bình thường nhưng gãy trên GitLab CI chạy Linux.\nCách sửa nào xử lý SẠCH cả ba vấn đề theo Bài 4.2?",
            "options": [
              "Keep bootstrap.bundle.min.js because React-Bootstrap modals and dropdowns depend on Bootstrap's imperative DOM script, add !important inline styles on every primary button across all screens, and disable case checks in GitLab CI so Linux matches macOS/Windows.|||Giữ lại bootstrap.bundle.min.js vì modal và dropdown của React-Bootstrap phụ thuộc script DOM trực tiếp của Bootstrap, gắn inline style kèm !important lên từng nút chính ở mọi màn, và tắt kiểm hoa/thường trên GitLab CI để Linux khớp macOS/Windows.",
              "Remove bootstrap.bundle.min.js (keep bootstrap.min.css + React-Bootstrap), override .btn-primary tokens (--bs-btn-bg, --bs-btn-border-color, hover/active) in theme.css, and rename the file via git mv Patientcard.jsx PatientCard.jsx (or a temp name) plus ESLint import/no-unresolved (caseSensitive).|||Gỡ bootstrap.bundle.min.js (chỉ giữ bootstrap.min.css + React-Bootstrap), ghi đè token .btn-primary (--bs-btn-bg, --bs-btn-border-color, hover/active) trong theme.css, và đổi tên tệp bằng git mv Patientcard.jsx PatientCard.jsx (hoặc qua tên tạm) kèm luật ESLint import/no-unresolved (caseSensitive).",
              "Remove bootstrap.min.css and rely exclusively on bootstrap.bundle.min.js for styling, replace all Bootstrap CSS variables with global ID selectors in index.html, and switch every React component filename to lowercase kebab-case to avoid casing bugs.|||Gỡ bootstrap.min.css và chỉ dựa vào bootstrap.bundle.min.js để tạo giao diện, thay toàn bộ biến CSS Bootstrap bằng bộ chọn ID toàn cục trong index.html, và đổi mọi tên tệp component React sang chữ thường kebab-case để tránh lỗi hoa/thường.",
              "Install Tailwind CSS and MUI alongside React-Bootstrap in the same project so each teammate picks their preferred buttons, leave --bs-primary untouched, and wrap the import in a try/catch so Linux CI ignores mismatched filenames.|||Cài thêm Tailwind CSS và MUI song song với React-Bootstrap trong cùng dự án để mỗi thành viên chọn nút theo ý thích, giữ nguyên --bs-primary và bọc câu lệnh import trong try/catch để Linux CI bỏ qua tên tệp lệch hoa/thường."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Lesson 4.2 establishes three team front-end rules: (1) Never load bootstrap.bundle.min.js alongside React — Bootstrap's JS mutates the real DOM directly (modals, dropdowns, collapses) and conflicts with React's Virtual DOM; keep only bootstrap/dist/css/bootstrap.min.css plus React-Bootstrap components. (2) In Bootstrap 5.3, .btn-primary reads its own component CSS variables (--bs-btn-bg, --bs-btn-border-color, --bs-btn-hover-bg, etc.), so overriding --bs-primary alone will not recolor primary buttons. (3) Linux CI filesystems are case-sensitive unlike default macOS/Windows filesystems. On macOS/Windows, a plain case-only rename often goes untracked by Git (core.ignorecase=true), so Linux CI stays broken — rename with git mv Patientcard.jsx PatientCard.jsx (or via an intermediate temp name). Note that ESLint and Prettier do NOT fix filename casing automatically; ESLint only catches mismatched import paths when configured with import/no-unresolved (caseSensitive: true). Option A is the most tempting trap: students coming from static HTML/Bootstrap often assume React-Bootstrap still requires bootstrap.bundle.min.js.|||Bài 4.2 chốt ba kỷ luật front end nhóm: (1) Tuyệt đối không nạp bootstrap.bundle.min.js song song với React — JS của Bootstrap tự sửa DOM thật (modal, dropdown, collapse) gây xung đột trực tiếp với Virtual DOM của React; chỉ nạp bootstrap/dist/css/bootstrap.min.css cùng component React-Bootstrap. (2) Ở Bootstrap 5.3, .btn-primary đọc bộ biến CSS riêng của nút (--bs-btn-bg, --bs-btn-border-color, --bs-btn-hover-bg...), nên chỉ đổi --bs-primary một mình sẽ không đổi màu nút chính. (3) Hệ thống tệp Linux trên CI phân biệt chữ hoa/thường khác mặc định Windows/macOS. Trên macOS/Windows, đổi tên thuần chỉ khác hoa/thường thường không được Git ghi nhận (core.ignorecase=true) nên CI Linux vẫn gãy — phải đổi bằng git mv Patientcard.jsx PatientCard.jsx (hoặc đổi qua một tên tạm trung gian). Lưu ý ESLint và Prettier KHÔNG tự sửa tên tệp lệch hoa/thường; ESLint chỉ giúp bắt lỗi đường dẫn import lệch khi bật luật import/no-unresolved kèm caseSensitive: true. Phương án A là bẫy dễ mắc nhất vì sinh viên quen Bootstrap HTML tĩnh hay tưởng React-Bootstrap vẫn cần nạp bootstrap.bundle.min.js."
          },
          {
            "question": "Two weeks into Iteration 1, ClinicBook (11 screens SCR-01..SCR-11) faces a messy Merge Request in features/appointments/:\n1) features/appointments/pages/BookingPage.jsx imports an internal widget straight from features/doctors/components/DoctorSlotCard.jsx.\n2) A teammate proposes adding flags like isMedicalRecordTable, isInvoiceTable, and 12 conditional branches inside components/common/DataTable.jsx to handle every screen.\n3) Three different pages each copy-paste their own confirmation modal and pagination bar instead of reusing ConfirmModal and PaginationBar.\nWhich architectural refactor matches Lesson 4.2 and keeps evaluated LOC quality high?|||Sau hai tuần làm Iteration 1, ClinicBook (11 màn hình SCR-01..SCR-11) nhận một Merge Request lộn xộn trong features/appointments/:\n1) features/appointments/pages/BookingPage.jsx import thẳng một widget nội bộ từ features/doctors/components/DoctorSlotCard.jsx.\n2) Một thành viên đề xuất thêm các cờ isMedicalRecordTable, isInvoiceTable cùng 12 nhánh if bên trong components/common/DataTable.jsx để chiều mọi màn hình.\n3) Ba trang khác nhau tự chép-dán modal xác nhận và thanh phân trang riêng thay vì tái dùng ConfirmModal và PaginationBar.\nCách tái cấu trúc kiến trúc nào đúng chuẩn Bài 4.2 và giữ chất lượng LOC quy đổi tốt?",
            "options": [
              "Flatten all 11 screens into one src/pages/ directory with no feature folders so any file can import any other file freely, and let each member keep their own copy-pasted modal to inflate raw line count before On-going review.|||Gộp phẳng cả 11 màn vào một thư mục src/pages/ bỏ chia theo feature để tệp nào cũng import tự do lẫn nhau, và để mỗi thành viên giữ riêng modal chép-dán nhằm tăng tổng số dòng mã trước buổi review On-going.",
              "Allow bidirectional imports between features/appointments and features/doctors as long as Vite builds without circular warnings, and add every screen's custom flags into DataTable.jsx so individual pages stay shorter and pass zero render props.|||Cho phép import hai chiều giữa features/appointments và features/doctors miễn Vite build không báo lỗi vòng lặp, và dồn mọi cờ riêng của từng màn vào DataTable.jsx để các trang trông ngắn hơn và không phải truyền hàm render.",
              "Move all business pages from features/appointments and features/doctors directly inside components/common/ so every component lives in one shared layer, and skip PaginationBar until the final presentation.|||Chuyển toàn bộ các trang nghiệp vụ từ features/appointments và features/doctors vào thẳng components/common/ để mọi component ở chung một tầng, và bỏ qua PaginationBar tới tận buổi thuyết trình cuối.",
              "Enforce unidirectional imports (app -> features -> common/lib) by lifting shared UI to components/common/, keep DataTable domain-agnostic via columns/render callbacks (no God Component flags), and reuse ConfirmModal + PaginationBar matched to { data, meta }.|||Giữ luật phụ thuộc một chiều (app -> features -> common/lib) bằng cách đưa UI dùng chung lên components/common/, giữ DataTable trung lập qua columns/hàm render (tránh God Component), và tái dùng ConfirmModal + PaginationBar khớp { data, meta }."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Lesson 4.2 teaches two complementary rules for scalable team React codebases: (1) Maintain strict unidirectional layering (app/routes -> features/* -> components/common & lib) and forbid sibling features from importing each other's internals — if two features truly need the same UI piece, promote a clean, decoupled version into components/common/. (2) Keep shared components (DataTable, PaginationBar, FormField, ConfirmModal) domain-agnostic via clean props and render callbacks like col.render(row) instead of turning DataTable into an unmaintainable 'God Component' stuffed with feature flags; meanwhile, eliminating copy-pasted modals/pagination improves design quality when lecturers evaluate rated LOC (complexity and quality, never raw line count). Option B is the most tempting trap: bidirectional feature imports pass Vite initially, then cause tangled regressions and merge conflicts across teammates.|||Bài 4.2 dạy hai nguyên tắc đi đôi nhau cho mã nguồn React làm nhóm: (1) Giữ luật phụ thuộc một chiều (app/routes -> features/* -> components/common & lib) và cấm hai feature ngang hàng import thẳng vào nội bộ của nhau — nếu hai tính năng cùng cần một mảnh UI, hãy tách bản sạch, trung lập đưa lên components/common/. (2) Giữ component dùng chung (DataTable, PaginationBar, FormField, ConfirmModal) trung lập nghiệp vụ qua props và hàm render như col.render(row) thay vì nhồi hàng chục cờ nghiệp vụ thành 'God Component' khó bảo trì; đồng thời loại bỏ modal/phân trang chép-dán giúp giữ chất lượng thiết kế khi giảng viên đánh giá LOC (tính theo độ phức tạp & chất lượng, không đếm dòng thô). Phương án B là bẫy phổ biến: import chéo feature ban đầu vẫn build qua Vite nhưng sớm biến dự án thành mạng nhện xung đột nhánh."
          },
          {
            "question": "You audit CourtBook (Group G07)'s routing before Iteration 2 review and find three defects:\n1) When a logged-in PLAYER manually types /admin/courts, ProtectedRoute redirects them to /login; meanwhile, logged-in users visiting /login still see the empty login form.\n2) After login, LoginPage runs navigate(searchParams.get('next') || '/', { replace: true }) without validation, so /login?next=//evil.example or /login?next=/\\t/evil.example can hijack the redirect.\n3) A teammate argues: 'Because /admin/courts is inside ProtectedRoute allowedRoles=[\"ADMIN\"] and hidden from the PLAYER sidebar, Express does not need requireRole(\"ADMIN\").'\nWhich diagnosis and remediation is COMPLETELY CORRECT per Lesson 4.2 and Lab 4.4?|||Bạn kiểm toán định tuyến của CourtBook (Nhóm G07) trước buổi review Iteration 2 và thấy ba lỗi:\n1) Khi PLAYER đã đăng nhập tự gõ /admin/courts, ProtectedRoute lại đẩy về /login; trong khi người đã đăng nhập vào /login vẫn thấy form đăng nhập trống.\n2) Sau đăng nhập, LoginPage gọi thẳng navigate(searchParams.get('next') || '/', { replace: true }) không lọc, nên /login?next=//evil.example hay /login?next=/\\t/evil.example có thể lái chuyển hướng ra ngoài.\n3) Một thành viên bảo: 'Vì /admin/courts đã nằm trong ProtectedRoute allowedRoles=[\"ADMIN\"] và ẩn khỏi menu PLAYER rồi, Express không cần requireRole(\"ADMIN\") nữa.'\nChẩn đoán và cách vá nào ĐÚNG HOÀN TOÀN theo Bài 4.2 và Lab 4.4?",
            "options": [
              "Send wrong-role users to /forbidden (403) and wrap /login in GuestOnlyRoute -> ROLE_HOME_PATH; validate next via sanitizeNextPath (single leading '/', no '//', blocking control chars & '\\' via /[\\u0000-\\u001f\\u007f\\\\]/); and keep requireRole('ADMIN') on Express (ProtectedRoute is UX only).|||Chuyển sai vai trò sang /forbidden (403) và bọc /login trong GuestOnlyRoute -> ROLE_HOME_PATH; lọc next qua sanitizeNextPath (1 dấu '/', khác '//', chặn ký tự điều khiển & '\\' bằng /[\\u0000-\\u001f\\u007f\\\\]/); và luôn giữ requireRole('ADMIN') ở Express (ProtectedRoute chỉ là UX).",
              "Keep redirecting wrong-role users to /login so they can switch accounts quickly without seeing an error screen; check only !next.startsWith('http') to block Open Redirect; and rely on React Router + hidden sidebar links to block non-admin API calls cleanly.|||Tiếp tục đẩy người sai vai trò về /login để họ đổi tài khoản nhanh mà khỏi thấy màn báo lỗi; chỉ kiểm !next.startsWith('http') là chặn được Open Redirect; và dựa vào React Router cùng menu ẩn để chặn gọn mọi lời gọi API quản trị.",
              "Render an empty <div> when a PLAYER hits /admin/courts so they cannot tell whether the URL exists on the server; allow any next URL matching window.location.hostname via .includes(); and move JWT role checks from Express middleware into React's AuthContext.|||Trả về thẻ <div> rỗng khi PLAYER vào /admin/courts để họ không biết URL có tồn tại trên server không; cho phép mọi URL next có chứa window.location.hostname bằng .includes(); và chuyển bước kiểm vai trò JWT từ middleware Express lên AuthContext của React.",
              "Wait for authStatus === 'loading' only on public routes so /admin/courts redirects immediately on F5 before session restore; strip 'https://' from next before calling navigate(); and hide admin route paths inside a minified Vite bundle so attackers cannot discover Express endpoints.|||Chỉ chờ authStatus === 'loading' trên route công khai để /admin/courts chuyển hướng ngay lúc F5 trước khi khôi phục phiên; cắt chuỗi 'https://' khỏi next trước khi gọi navigate(); và ẩn đường dẫn quản trị trong bundle Vite thu gọn để kẻ xấu không dò ra endpoint Express."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Lesson 4.2 and Lab 4.4 nail all three routing/security disciplines: (1) Separate unauthenticated users (redirect to /login?next=...) from authenticated users lacking permission (redirect to /forbidden, HTTP 403 semantics), and wrap /login in GuestOnlyRoute so logged-in users bounce cleanly to their ROLE_HOME_PATH (while always rendering a spinner when authStatus === 'loading' so F5 never kicks valid users out). (2) Blocking Open Redirect requires an allowlist rule: relative path starting with a single '/' (rejecting protocol-relative '//evil.example'), AND rejecting ASCII control chars + backslashes (/[\\u0000-\\u001f\\u007f\\\\]/) because browsers normalize /\\t/evil.example or /\\evil.example into an external host. (3) ProtectedRoute and role-filtered menus are strictly UX — anyone can call Express directly with curl/Postman, so server-side requireAuth + requireRole('ADMIN') is mandatory. Option B is the classic dual trap: !next.startsWith('http') still fails against '//evil.example' and '/\\t/evil.example', and client-side route guards never secure an API.|||Bài 4.2 và Lab 4.4 chốt đủ ba kỷ luật định tuyến và bảo mật: (1) Tách rõ người chưa đăng nhập (đẩy sang /login?next=...) với người đã đăng nhập nhưng sai quyền (đẩy sang /forbidden ứng ngữ nghĩa 403), và bọc /login trong GuestOnlyRoute để người đã đăng nhập tự quay về ROLE_HOME_PATH (kèm chờ authStatus === 'loading' để bấm F5 không bị đá oan). (2) Chống Open Redirect phải dùng luật danh sách cho phép: đường dẫn tương đối bắt đầu bằng đúng một dấu '/' (chặn '//evil.example') VÀ chặn mọi ký tự điều khiển cùng dấu gạch chéo ngược (/[\\u0000-\\u001f\\u007f\\\\]/) vì trình duyệt có thể chuẩn hóa /\\t/evil.example hay /\\evil.example thành chuyển hướng ra tên miền ngoài. (3) ProtectedRoute và menu lọc theo role thuần túy là UX — bất kỳ ai cũng gọi thẳng Express bằng curl/Postman, nên requireAuth + requireRole('ADMIN') ở server là bắt buộc. Phương án B là bẫy kép kinh điển: kiểm !next.startsWith('http') vẫn lọt '//evil.example' và '/\\t/evil.example', còn chặn route ở client tuyệt đối không bảo vệ được API."
          },
          {
            "question": "On ClinicBook's dashboard, three parallel API calls (GET /appointments, GET /doctors, GET /notifications) fire right as the 15-minute Access Token expires. Backend enforces Refresh Token Rotation + Reuse Detection (Chapter 3 — each refresh issues a new token and invalidates the old one; replaying an already-used token is treated as theft and revokes the entire session). Currently:\n- All 3 calls hit 401 and fire 3 concurrent POST /auth/refresh requests, triggering Reuse Detection and revoking the session.\n- Typing a wrong password at POST /auth/login (401) accidentally triggers /auth/refresh.\n- A brief 503 server restart during refresh immediately logs the user out and wipes their screen.\nWhich API client design fixes ALL THREE per Lesson 4.3 and Lab 4.4?|||Trên bảng điều khiển ClinicBook, ba lời gọi API song song (GET /appointments, GET /doctors, GET /notifications) bắn cùng lúc ngay khi Access Token 15 phút vừa hết hạn. Backend đang bật Xoay vòng Refresh Token + Phát hiện tái dùng (Chương 3 — mỗi lần refresh cấp token mới và hủy token cũ; dùng lại token cũ bị coi là bị đánh cắp nên thu hồi cả phiên). Hiện tại:\n- Cả 3 lệnh nhận 401 đều bắn 3 yêu cầu POST /auth/refresh song song, kích hoạt Phát hiện tái dùng làm thu hồi cả phiên.\n- Nhập sai mật khẩu ở POST /auth/login (401) lại vô tình kích hoạt /auth/refresh.\n- Server khởi động lại vài giây trả 503 lúc refresh cũng lập tức đăng xuất và xóa trắng màn hình người dùng.\nThiết kế lớp API client nào xử lý ĐÚNG cả ba vấn đề theo Bài 4.3 và Lab 4.4?",
            "options": [
              "Store the 7-day Refresh Token in localStorage so all 3 parallel requests read it directly without calling /auth/refresh, retry every 401 response up to 5 times including /auth/login, and call onUnauthorized() on every 5xx server error to protect the session.|||Lưu Refresh Token 7 ngày vào localStorage để cả 3 request song song đọc thẳng mà khỏi gọi /auth/refresh, thử lại mọi phản hồi 401 tối đa 5 lần kể cả /auth/login, và gọi onUnauthorized() ở mọi lỗi server 5xx để bảo vệ phiên.",
              "Call POST /auth/refresh separately per failed request with a random 100ms setTimeout delay so the 3 calls hopefully do not collide, omit credentials: 'include' to skip CORS preflight overhead, and force window.location.reload() on any 401 or 503 error.|||Gọi POST /auth/refresh riêng cho từng request lỗi kèm setTimeout ngẫu nhiên 100ms để hy vọng 3 lệnh khỏi đụng nhau, bỏ credentials: 'include' cho đỡ tốn preflight CORS, và gọi window.location.reload() mỗi khi gặp 401 hoặc 503.",
              "Share one single-flight inflightRefresh Promise (cleared in finally) so all 3 calls await one refresh and retry once (_retry: true); skip auto-refresh on /auth/login & /auth/refresh; and clear token + call onUnauthorized once ONLY on refresh 401/403 (keep session on network/5xx).|||Dùng chung một Promise single-flight inflightRefresh (dọn trong finally) để cả 3 lệnh chờ 1 lần refresh rồi thử lại 1 lần (_retry: true); bỏ qua /auth/login & /auth/refresh; và chỉ xóa token + gọi onUnauthorized 1 lần khi refresh trả 401/403 (giữ phiên khi lỗi mạng/5xx).",
              "Disable Refresh Token Rotation on Express so concurrent /auth/refresh calls always succeed without Reuse Detection warnings, hardcode baseURL to 'http://localhost:5000/api/v1' inside each page component, and catch 401 separately inside every useEffect hook.|||Tắt Xoay vòng Refresh Token trên Express để các lệnh /auth/refresh song song luôn thành công không bị Phát hiện tái dùng, gán cứng baseURL là 'http://localhost:5000/api/v1' trong từng trang, và tự bắt 401 rời rạc ở từng useEffect."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Lesson 4.3 and Lab 4.4 prove this exact single-flight interceptor pattern live against Express 5: (1) Holding a shared inflightRefresh Promise (reset in finally) ensures 3 concurrent 401 responses collapse into exactly ONE POST /auth/refresh request, then each waiting request retries once with _retry: true — preventing Refresh Token Reuse Detection false positives. (2) Always skip auto-refresh for /auth/login and /auth/refresh themselves (and requests already flagged _retry) to eliminate infinite 401 loops. (3) Distinguish real session revocation (refresh returns 401 or 403 -> clear in-memory access token and call onUnauthorized() exactly once inside the shared promise) from transient network outages or 5xx restarts (keep session state and surface a Retry button). Option B is a tempting hack: random setTimeout jitter does NOT guarantee single-flight execution under varying network latency, and omitting credentials: 'include' drops the HttpOnly refresh cookie altogether.|||Bài 4.3 và Lab 4.4 đã chạy kiểm chứng trực tiếp mô hình single-flight interceptor này trên Express 5: (1) Giữ một Promise dùng chung inflightRefresh (dọn sạch trong finally) bảo đảm 3 phản hồi 401 song song gom gọn thành ĐÚNG MỘT lệnh POST /auth/refresh, sau đó cả 3 chờ chung rồi thử lại đúng 1 lần với cờ _retry: true — chấm dứt báo động giả của Phát hiện tái dùng. (2) Luôn loại trừ /auth/login, /auth/refresh và các request đã gắn _retry để chặn tuyệt đối vòng lặp 401 vô hạn. (3) Tách bạch phiên thật sự bị thu hồi (refresh trả 401 hoặc 403 -> xóa access token trên RAM và gọi onUnauthorized() đúng 1 lần trong Promise chung) với lỗi mạng tạm thời hoặc 5xx lúc server khởi động lại (giữ nguyên phiên để giao diện hiện nút Thử lại). Phương án B là mẹo chắp vá đầy rủi ro: setTimeout ngẫu nhiên không bảo đảm chống đua khi độ trễ mạng dao động, còn bỏ credentials: 'include' sẽ làm mất sạch cookie refresh HttpOnly."
          },
          {
            "question": "During a 45-minute demo rehearsal of CourtBook's CourtsPage, reviewers note three data-display defects:\n1) Clicking Page 2 wipes the existing rows off screen and flashes a full-page skeleton.\n2) Filtering with ?district=CauGiay&type=BADMINTON returns 0 rows, yet the UI shows 'No courts exist in the system yet — ask Admin' with no 'Clear filters' button, and network failures show a dead error banner with no Retry action.\n3) Typing quickly still lets a slow earlier search response overwrite a newer fast response, even though the developer added a boolean isLoading state.\nWhich screen-state architecture fixes ALL THREE per Lab 4.4?|||Khi diễn tập demo 45 phút màn CourtsPage của CourtBook, người xem chỉ ra ba lỗi hiển thị dữ liệu:\n1) Bấm Trang 2 làm xóa trắng bảng hiện tại rồi nháy khung skeleton toàn trang.\n2) Lọc với ?district=CauGiay&type=BADMINTON ra 0 dòng, nhưng UI lại báo 'Hệ thống chưa có sân nào — hãy liên hệ Admin' không có nút 'Xóa bộ lọc', còn khi lỗi mạng thì hiện thông báo chết không có nút Thử lại.\n3) Gõ tìm nhanh vẫn để phản hồi cũ chậm hơn ghi đè lên kết quả mới về nhanh hơn, dù lập trình viên đã thêm biến boolean isLoading.\nKiến trúc trạng thái màn hình nào sửa ĐÚNG cả ba lỗi theo Lab 4.4?",
            "options": [
              "Call setItems([]) right before every fetch so old rows never mix with new rows during pagination, show one shared 'No data' text for both empty cases to keep components small, and disable typing inside the search input whenever isLoading === true.|||Gọi setItems([]) ngay trước mỗi lần fetch để dòng cũ không lẫn dòng mới khi chuyển trang, hiện chung một câu 'Không có dữ liệu' cho cả hai kiểu rỗng cho gọn component, và khóa không cho gõ vào ô tìm kiếm mỗi khi isLoading === true.",
              "Keep view='success' with isRefetching: true when rows exist (full skeleton only on initial load), split empty-initial vs empty-filtered (with Clear Filters) plus canRetry: true on error, and block stale responses via AbortController + requestSeq (or TanStack Query).|||Giữ view='success' kèm isRefetching: true khi đã có dòng (skeleton toàn trang chỉ ở lần tải đầu), tách empty-initial vs empty-filtered (có nút Xóa bộ lọc) kèm canRetry: true khi lỗi, và chặn kết quả cũ bằng AbortController + requestSeq (hoặc TanStack Query).",
              "Remove the loading state completely so pages render an empty array silently until data arrives, suppress network errors inside an empty catch block so users never see red alerts, and increase debounce delay to 5 seconds instead of using AbortController.|||Bỏ hẳn trạng thái loading để trang hiển thị mảng rỗng im lặng tới khi có dữ liệu, nuốt lỗi mạng trong khối catch rỗng để người dùng không thấy cảnh báo đỏ, và tăng thời gian debounce lên 5 giây thay vì dùng AbortController.",
              "Store every page's table rows inside window.localStorage before paginating so the screen never flickers, replace empty states with HTTP 404 Not Found pages, and run fetch() inside the React render body instead of useEffect to keep order deterministic.|||Lưu mọi dòng bảng vào window.localStorage trước khi chuyển trang để màn hình không nháy, thay trạng thái rỗng bằng trang lỗi HTTP 404 Not Found, và gọi fetch() thẳng trong thân hàm render của React thay vì useEffect để giữ đúng thứ tự."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Lab 4.4 formalizes this concrete 4-state screen contract (building on the 4-state model and AbortController introduced in Lesson 4.3): (1) Full skeleton belongs only to initial empty load; when paginating or refetching with existing rows, keep view='success' and show an unobtrusive isRefetching: true bar/spinner so the user does not lose context. (2) Always separate empty-initial (truly no data yet) from empty-filtered (search/filter yielded 0 rows -> offer 'Clear filters'), and always provide a working Retry action (canRetry: true) on Error. (3) An isLoading boolean does NOT stop out-of-order Promise resolution; cancel the prior request via controller.abort() in useEffect cleanup AND guard state commits with a monotonic requestSeq (or delegate server state to TanStack Query). Option A is a common beginner trap: calling setItems([]) before every fetch is precisely what causes jarring table flicker, and locking the search input while isLoading ruins typing UX.|||Lab 4.4 chuẩn hóa chi tiết hợp đồng 4 trạng thái màn hình này (cụ thể hóa mô hình 4 trạng thái và AbortController của Bài 4.3): (1) Skeleton toàn trang chỉ dùng ở lần tải đầu tiên chưa có dữ liệu; khi chuyển trang hay tải lại mà bảng đã có dòng, giữ view='success' kèm dấu hiệu isRefetching: true nhẹ nhàng để người dùng không mất mạch nhìn. (2) Luôn tách rỗng ban đầu (empty-initial — chưa có dữ liệu) với rỗng do bộ lọc (empty-filtered — có nút Xóa bộ lọc), và trạng thái Lỗi luôn phải có nút Thử lại (canRetry: true). (3) Riêng biến boolean isLoading không ngăn được hai Promise về lệch thứ tự; phải hủy lệnh cũ qua controller.abort() trong cleanup của useEffect KÈM kiểm số thứ tự requestSeq (hoặc giao cho TanStack Query). Phương án A là bẫy người mới hay gặp: gọi setItems([]) trước mỗi lần fetch chính là nguyên nhân gây nháy trắng bảng, còn khóa ô gõ lúc đang tải làm hỏng hoàn toàn trải nghiệm tìm kiếm."
          },
          {
            "question": "Testing ClinicBook's BookingForm on slow campus Wi-Fi uncovers four issues:\n1) Double-clicking 'Confirm Booking' sends two identical POST /api/v1/appointments requests.\n2) When Express returns HTTP 422 with { error: { code: 'VALIDATION_ERROR', details: [{ field: 'phone', message: 'Invalid phone' }] } }, the UI shows '[object Object]' instead of highlighting the phone field.\n3) When another patient books the slot 1 second earlier and Express returns HTTP 409 SLOT_CONFLICT, the form wipes every input and prints 'Unknown error'.\n4) A teammate deletes server-side validation on Express because 'React already validates the form.'\nWhich fix handles ALL FOUR accurately per Lab 4.4?|||Khi test BookingForm của ClinicBook trên Wi-Fi trường chậm, nhóm phát hiện bốn vấn đề:\n1) Bấm đúp nút 'Xác nhận đặt lịch' gửi đi hai lệnh POST /api/v1/appointments giống hệt nhau.\n2) Khi Express trả HTTP 422 kèm { error: { code: 'VALIDATION_ERROR', details: [{ field: 'phone', message: 'Invalid phone' }] } }, UI lại hiện '[object Object]' thay vì báo đỏ ô phone.\n3) Khi bệnh nhân khác đặt mất khung giờ trước 1 giây và Express trả HTTP 409 SLOT_CONFLICT, form xóa sạch mọi ô đã nhập và in 'Lỗi không xác định'.\n4) Một thành viên xóa bước validate trên Express vì 'React đã kiểm form rồi'.\nCách sửa nào xử lý ĐÚNG cả bốn vấn đề theo Lab 4.4?",
            "options": [
              "Lock submit with isSubmitting (+ ref guard), map 422 error.details to FormField fieldErrors, map 409 SLOT_CONFLICT to a conflict banner + slot highlight while keeping other inputs, and enforce server validation since attackers bypass React via curl/DevTools.|||Khóa gửi bằng isSubmitting (+ ref), ánh xạ 422 error.details sang fieldErrors của FormField, ánh xạ 409 SLOT_CONFLICT sang banner + đánh dấu khung giờ mà giữ nguyên các ô khác, và giữ validate server vì kẻ xấu luôn vượt React qua curl/DevTools.",
              "Keep validation strictly in React to stay DRY and avoid duplicating rules across Express controllers, disable the submit button using a fixed 1-second setTimeout without tracking when the promise resolves, and reset the whole form whenever any 4xx error comes back.|||Chỉ giữ validate ở React theo nguyên tắc DRY để khỏi lặp luật ở controller Express, vô hiệu hóa nút gửi bằng setTimeout cố định 1 giây không cần theo dõi lúc promise xong, và xóa trắng toàn bộ form mỗi khi gặp bất kỳ mã lỗi 4xx nào.",
              "Treat both HTTP 422 and HTTP 409 as transient errors inside the API client interceptor so it retries automatically until the server returns 201 Created, and pass raw err.response.data.error into window.alert() so users can read the full JSON object.|||Coi cả HTTP 422 lẫn HTTP 409 là lỗi tạm trong interceptor của API client để tự thử lại tới khi server trả 201 Created, và đưa thẳng err.response.data.error vào window.alert() để người dùng đọc trọn object JSON.",
              "Rely solely on HTML5 required and maxLength attributes to guarantee valid payloads reach MongoDB safely, convert 409 SLOT_CONFLICT into HTTP 200 OK with an empty body so fetch never rejects, and allow Express to save req.body directly without picking allowed fields.|||Chỉ dựa vào thuộc tính HTML5 required và maxLength để bảo đảm dữ liệu vào MongoDB luôn hợp lệ, đổi 409 SLOT_CONFLICT thành HTTP 200 OK rỗng để fetch không reject, và cho Express lưu thẳng req.body mà không lọc danh sách trường cho phép."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Lab 4.4 implements this exact two-layer validation and structured error-mapping contract (extending Lesson 4.3's form validation rules): (1) Lock the submit flow with isSubmitting (and a synchronous ref/in-flight lock against sub-render double-clicks) until finally completes. (2) Parse the standardized 422 error.details array into a fieldErrors dictionary passed straight to FormField's isInvalid/error props — never stringify an error object into '[object Object]'. (3) Handle 409 SLOT_CONFLICT gracefully with a clear message and slot highlight (shouldHighlightSlot: true in Lab 4.4) while keeping the patient's typed notes/phone intact so they can pick another slot immediately. (4) Client validation only improves UX; Express MUST always validate and whitelist fields on the server because anyone can bypass React via DevTools or curl (and inject extra fields via Mass Assignment). Option B is the classic trap: misapplying DRY to drop server-side validation opens major security and data-integrity holes, and resetting a form on 409 frustrates users.|||Lab 4.4 cài đặt trọn bộ hợp đồng kiểm dữ liệu 2 lớp và ánh xạ lỗi có cấu trúc này (mở rộng nguyên tắc validate form từ Bài 4.3): (1) Khóa luồng gửi bằng isSubmitting (kèm khóa đồng bộ bằng ref chống bấm đúp trước kịp re-render) cho tới khối finally. (2) Ánh xạ mảng 422 error.details thành bảng fieldErrors truyền thẳng vào prop isInvalid/error của FormField — không in thô object thành '[object Object]'. (3) Xử lý 409 SLOT_CONFLICT mượt bằng thông báo rõ ràng kèm làm nổi bật khung giờ (cờ shouldHighlightSlot: true trong Lab 4.4) nhưng giữ nguyên các thông tin người dùng đã gõ để họ đổi giờ ngay. (4) Validate client chỉ để mượt UX; Express BẮT BUỘC tự kiểm và lọc trường cho phép trên server vì bất kỳ ai cũng bỏ qua React bằng DevTools hay curl (thậm chí chèn thêm trường kiểu Mass Assignment). Phương án B là bẫy phổ biến: áp dụng máy móc nguyên tắc DRY để bỏ validate server tạo ra lỗ hổng bảo mật lẫn toàn vẹn dữ liệu nghiêm trọng, còn xóa trắng form khi gặp 409 làm hỏng trải nghiệm người dùng."
          },
          {
            "question": "ClinicBook needs to manage four distinct pieces of front-end state across its 11 screens:\n1) Whether the local 'Cancel Appointment' confirmation modal is open.\n2) Doctor search filters (?specialty=cardiology&page=2&q=an) that users expect to survive F5, support Browser Back, and be shareable as a link.\n3) Logged-in user profile and authStatus (updates rarely: login, refresh, logout).\n4) Server-fetched lists (doctors, appointments, notifications) needing caching, request deduplication, background refetch, and invalidation after mutations.\nA teammate suggests storing ALL FOUR inside one root AppContext. What is the BEST state-layering choice per Lesson 4.3?|||ClinicBook cần quản lý bốn loại state khác nhau trên 11 màn hình:\n1) Trạng thái đóng/mở hộp thoại 'Hủy lịch hẹn' ngay trong một màn.\n2) Bộ lọc tìm bác sĩ (?specialty=cardiology&page=2&q=an) mà người dùng muốn giữ nguyên khi bấm F5, bấm nút Back đúng ý và gửi link chia sẻ được.\n3) Hồ sơ người dùng đang đăng nhập và authStatus (ít thay đổi: chỉ lúc login, refresh, logout).\n4) Các danh sách lấy từ server (bác sĩ, lịch hẹn, thông báo) cần cache, gom request trùng, tải lại nền và làm mới sau mutation.\nMột thành viên đề nghị nhét CẢ BỐN vào chung một AppContext ở gốc. Cách phân tầng state nào TỐT NHẤT theo Bài 4.3?",
            "options": [
              "Put all four into one root AppContext so every screen reads from a single hook; React Context automatically caches HTTP responses, deduplicates parallel fetches, and synchronizes search filters into the browser URL bar across reloads.|||Đưa cả bốn vào chung một AppContext ở gốc để mọi màn chỉ gọi một hook duy nhất; React Context tự động cache phản hồi HTTP, gộp các lần fetch trùng và đồng bộ bộ lọc tìm kiếm lên thanh URL trình duyệt qua các lần tải lại.",
              "Put all four — including modal open flags, doctor search filters, and API lists — into Redux Toolkit slices with redux-persist in localStorage, because URL query strings cannot store pagination or search terms cleanly across F5.|||Đưa cả bốn — gồm cờ mở modal, bộ lọc tìm bác sĩ và danh sách API — vào các slice Redux Toolkit kết hợp redux-persist trong localStorage, vì query string trên URL không lưu được phân trang hay từ khóa tìm kiếm gọn gàng qua F5.",
              "Fetch doctors, appointments, and notifications directly inside AuthContext on mount and avoid local useState hooks, so every modal toggle triggers a fresh server sync across the whole React component tree immediately.|||Fetch danh sách bác sĩ, lịch hẹn và thông báo ngay trong AuthContext lúc mount và tránh dùng useState cục bộ, để mỗi lần bật/tắt modal lại kích hoạt đồng bộ lại dữ liệu toàn cây component React ngay lập tức.",
              "Split into 4 layers: local useState for the modal, URL state (useSearchParams) for F5-safe/shareable filters, lightweight AuthContext for rare user/authStatus updates, and TanStack Query (or RTK Query) for cached server lists & invalidation.|||Tách 4 tầng: useState cục bộ cho modal, URL state (useSearchParams) cho bộ lọc sống qua F5/chia sẻ link, AuthContext gọn nhẹ cho user/authStatus ít đổi, và TanStack Query (hoặc RTK Query) cho dữ liệu server cần cache & làm mới."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Lesson 4.3 maps front-end state cleanly into four distinct layers so teams avoid mega-Context re-render storms and hand-rolled cache bugs: (1) Local UI state (useState) stays inside the component that owns the modal/draft. (2) URL state (useSearchParams) is the right home for filters, search, and pagination — surviving F5, working naturally with Browser Back, and producing shareable links. (3) Lightweight React Context (AuthContext) fits low-frequency global client state like user and authStatus. (4) Server state (doctors, appointments, notifications) belongs in TanStack Query v5 or RTK Query, giving caching, request deduplication, stale-while-revalidate, and invalidateQueries after mutations out of the box. Option A is the most common WDP301 pitfall: stuffing fast-changing UI and server lists into one root Context re-renders unrelated subtrees on every keystroke and never handles caching or F5 filter persistence.|||Bài 4.3 phân rạch ròi state ở front end thành 4 tầng để nhóm tránh bão re-render từ mega-Context và bẫy tự viết cache bằng tay: (1) Local UI state (useState) nằm gọn trong component sở hữu modal/ô nhập tạm. (2) URL state (useSearchParams) là nơi chuẩn cho bộ lọc, tìm kiếm và phân trang — sống qua F5, khớp nút Back trình duyệt và gửi link chia sẻ được. (3) React Context gọn nhẹ (AuthContext) hợp với state client toàn cục ít đổi như user và authStatus. (4) Server state (bác sĩ, lịch hẹn, thông báo) nên giao cho TanStack Query v5 hoặc RTK Query để có sẵn cache, gom request trùng, stale-while-revalidate và invalidateQueries sau khi sửa dữ liệu. Phương án A là bẫy hay gặp nhất ở WDP301: nhồi state UI đổi liên tục và dữ liệu server vào một Context gốc làm re-render dây chuyền toàn trang, vừa không có cache vừa mất sạch bộ lọc khi bấm F5."
          },
          {
            "question": "24 hours before Iteration 2 review, CourtBook (Group G07) hits three classic FE–BE integration failures in Chrome DevTools Network:\n1) Uploading a court photo with FormData fails with Express 400 INVALID_JSON_BODY because the API client always sets 'Content-Type': 'application/json'.\n2) Selecting date '2026-12-10' and time '18:00' (Vietnam GMT+7) sends raw '2026-12-10 18:00' without an offset. Because the cloud server runs in UTC (Coordinated Universal Time, offset +00:00 — 7 hours behind Vietnam), it parses that as 18:00 UTC (01:00 next day in Vietnam!), while '2026-02-30' silently rolls into March 2.\n3) Backend sets cors({ origin: '*', credentials: true }) (or blind origin: true), and a teammate wrote API_BASE_URL (missing VITE_) in client/.env.\nWhich fix set resolves ALL THREE per Lesson 4.3 and Lab 4.4?|||24 giờ trước buổi review Iteration 2, CourtBook (Nhóm G07) gặp ba lỗi tích hợp FE–BE kinh điển trong Chrome DevTools Network:\n1) Tải ảnh sân bằng FormData bị Express báo 400 INVALID_JSON_BODY vì API client lúc nào cũng ép 'Content-Type': 'application/json'.\n2) Chọn ngày '2026-12-10' giờ '18:00' (giờ Việt Nam GMT+7) nhưng gửi chuỗi thô '2026-12-10 18:00' thiếu múi giờ. Vì máy chủ cloud chạy theo múi giờ UTC (Giờ Phối hợp Quốc tế, mốc +00:00 — chậm hơn giờ Việt Nam 7 tiếng), server hiểu đó là 18:00 UTC (01:00 hôm sau ở Việt Nam!), còn '2026-02-30' âm thầm tràn sang 02/03.\n3) Backend cấu hình cors({ origin: '*', credentials: true }) (hoặc origin: true phản chiếu mọi nguồn), và một thành viên ghi API_BASE_URL (thiếu tiền tố VITE_) trong client/.env.\nBộ cách sửa nào giải quyết ĐÚNG cả ba lỗi theo Bài 4.3 và Lab 4.4?",
            "options": [
              "Hardcode 'Content-Type': 'multipart/form-data' manually (without boundary) on FormData requests; subtract 7 hours manually inside MongoDB queries while leaving raw local strings in payloads; and switch CORS to origin: true so any origin can send cookies cleanly.|||Gán cứng thủ công 'Content-Type': 'multipart/form-data' (không kèm boundary) cho request FormData; tự trừ 7 tiếng trong truy vấn MongoDB trong khi vẫn gửi chuỗi giờ cục bộ thô; và đổi CORS sang origin: true để mọi nguồn đều gửi cookie mượt mà.",
              "Convert uploaded images to giant Base64 strings inside JSON bodies so Content-Type stays application/json; parse '2026-12-10T18:00' with plain new Date() without timezone offset so browser and UTC server agree; and read process.env.API_BASE_URL in Vite client code.|||Đổi ảnh tải lên thành chuỗi Base64 khổng lồ trong JSON để giữ nguyên Content-Type application/json; parse '2026-12-10T18:00' bằng new Date() không múi giờ để trình duyệt và server UTC tự khớp; và đọc process.env.API_BASE_URL trong mã Vite client.",
              "Delete Content-Type when body instanceof FormData (so browser sets multipart boundary); block calendar rollover (2026-02-30) and convert +07:00 to ISO UTC (format Asia/Ho_Chi_Minh on UI); and use an explicit CORS_ORIGINS allowlist + credentials: true with VITE_API_BASE_URL.|||Xóa Content-Type khi body instanceof FormData (để trình duyệt tự gắn boundary); chặn tràn ngày (2026-02-30), đổi +07:00 sang ISO UTC (format Asia/Ho_Chi_Minh trên UI); và dùng whitelist CORS_ORIGINS cụ thể + credentials: true cùng VITE_API_BASE_URL.",
              "Remove express.json() from the Express backend so FormData uploads always pass through without 400 errors; store booking dates as separate plain strings like '10/12/2026 6pm' to avoid Date objects; and turn off credentials: 'include' on fetch() so cors({ origin: '*' }) works.|||Gỡ bỏ express.json() khỏi backend Express để FormData luôn đi qua không bị lỗi 400; lưu lịch đặt dạng chuỗi chữ rời như '10/12/2026 6pm' để tránh đối tượng Date; và tắt credentials: 'include' trên fetch() để cors({ origin: '*' }) hết báo lỗi."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Lesson 4.3 and Lab 4.4 verify all three CQ7.3 integration rules directly against Express 5: (1) Never force 'Content-Type': 'application/json' (nor manually hardcode 'multipart/form-data' without boundary!) when sending FormData — deleting/omitting Content-Type lets fetch/browser attach the exact multipart boundary Multer needs. (2) Validate year/month/day against calendar rollover (rejecting 2026-02-30), parse local Vietnam time explicitly with +07:00 into ISO-8601 UTC (...Z) before sending to Express/MongoDB, and format UTC timestamps back into Asia/Ho_Chi_Minh on screen so every teammate's laptop shows identical times. (3) Browsers forbid origin: '*' with credentials: true, and blind origin: true opens cross-origin credential abuse — always configure an explicit CORS_ORIGINS whitelist + Access-Control-Allow-Credentials: true (paired with SameSite=None; Secure over HTTPS + CSRF defense when cross-site), and remember Vite only exposes client env variables prefixed with VITE_. Option A contains two subtle traps: setting 'Content-Type': 'multipart/form-data' manually strips the boundary and breaks Multer, while origin: true reflects attacker origins with credentials enabled.|||Bài 4.3 và Lab 4.4 kiểm chứng trực tiếp cả ba quy tắc tích hợp CQ7.3 này trên Express 5: (1) Không bao giờ ép 'Content-Type': 'application/json' (và cũng không tự gán cứng 'multipart/form-data' thiếu boundary!) khi gửi FormData — xóa/bỏ header Content-Type để fetch/trình duyệt tự sinh đúng chuỗi boundary cho Multer đọc. (2) Kiểm chặn tràn ngày lịch (từ chối 2026-02-30), parse giờ Việt Nam tường minh kèm +07:00 sang chuẩn ISO-8601 UTC (...Z) trước khi gửi Express/MongoDB, rồi format lại sang Asia/Ho_Chi_Minh lúc hiển thị để máy mọi thành viên ra cùng một giờ. (3) Trình duyệt cấm ghép origin: '*' với credentials: true, còn origin: true mù quáng lại phản chiếu cả tên miền kẻ xấu — luôn dùng danh sách trắng CORS_ORIGINS cụ thể + Access-Control-Allow-Credentials: true (kèm SameSite=None; Secure trên HTTPS + phòng CSRF nếu khác site), và nhớ Vite chỉ nhúng biến môi trường có tiền tố VITE_ vào client. Phương án A chứa hai bẫy rất tinh vi: tự gán 'Content-Type': 'multipart/form-data' làm mất boundary khiến Multer vẫn lỗi, còn origin: true mở cửa cho tên miền lạ gửi kèm cookie."
          }
        ]
      },
    },
  ],
};
