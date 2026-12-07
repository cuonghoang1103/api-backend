/**
 * MMA301 — chương 0 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MMA301) 2026-12-06T16:01.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 0,
  lessons: [
    {
      title: "0.7 — Start here: multiplatform mobile dev, how MMA301 works & study plan|||0.7 — Bắt đầu tại đây: di động đa nền tảng, cách học MMA301 và lộ trình",
      slug: "mma301-d0-7-bat-dau-tai-day",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Bức tranh đầy đủ về phát triển di động đa nền tảng với React Native & Expo, lộ trình 60 buổi FLM, cách tính điểm qua môn MMA301, dự án xuyên suốt và kho tài liệu chính thức.",
      content: `
<div class="ml-en">
<span class="eyebrow">MMA301 · Section 0 · Lesson 0.7 · Session 1 (FLM) · CLO1 &amp; Study Plan</span>
<h2>Start here: what multiplatform mobile development is, how MMA301 works, and your study plan</h2>
<p class="lead">Welcome to <strong>MMA301 — Multiplatform Mobile App Development</strong>. If you have built React web apps in FER202 but have never built a phone app before, this lesson is your front door. Before you install a single package, you will see what multiplatform mobile development really is, how React Native compares to native Swift/Kotlin, Flutter, and React web, how the 60 FLM sessions and grading gates work, how to run a real check on your machine today, and which course-long project you will build from Chapter 1 through your final defense.</p>
<p>This lesson aligns with <strong>Session 1 of the FLM syllabus</strong> (course introduction, CLO1 overview, study rules, and project orientation). If you want quick one-page refreshers later, you can also revisit the short video summaries in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-gioi-thieu">Lesson 0.1</a> through <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-chong-mat-diem">Lesson 0.6</a>. Lesson 0.7 brings the whole picture together and adds the hands-on starting plan and course-long project track.</p>

<h3>1. What multiplatform mobile development is — and how we got here</h3>
<p>Imagine you run a small café and want your menu printed in two languages, Vietnamese and English. Writing two completely separate menus from scratch works, until you change one drink price and forget to update the second menu. Mobile software faced the exact same headache once smartphones took over daily life: users live on two completely different mobile operating systems — <strong>iOS</strong> (Apple iPhone) and <strong>Android</strong> (Google and hardware partners).</p>
<p>In <strong>native mobile development</strong>, a team builds two separate applications using each platform&#39;s own language and toolkit: Swift (formerly Objective-C) with Xcode for iOS, and Kotlin (formerly Java) with Android Studio for Android. Native apps get direct access to every hardware capability and platform convention, but a small team ends up writing, testing, and fixing every screen twice.</p>
<p><strong>Multiplatform (cross-platform) mobile development</strong> solves that trade-off: you write <em>one shared codebase</em> and ship apps for both iOS and Android from it. React Native is Meta&#39;s answer for teams that already know JavaScript and React — instead of drawing fake web buttons inside a mini-browser, React Native renders real native UI views (<code>UIView</code> on iOS, <code>android.view.View</code> on Android) driven by your JavaScript logic.</p>

<p><img src="https://media.cuongthai.com/images/academy/MMA301/mma301-d0-7-bat-dau-tai-day-a1.webp" alt="One JavaScript and React Native codebase branching into native mobile screens on both iOS and Android devices"></p>

<p>Understanding the short timeline of mobile frameworks makes every modern tool choice click immediately:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2008</span><span class="lz-t">Native era begins</span><span class="lz-d">Apple released the iPhone SDK in March 2008 and opened the App Store in July 2008; Android 1.0 arrived in September 2008. Two ecosystems meant two separate codebases.</span></div>
<div class="lz-step"><span class="lz-k">Early hybrid</span><span class="lz-t">PhoneGap / Cordova</span><span class="lz-d">The first wave of cross-platform apps wrapped HTML, CSS, and JavaScript inside a native WebView (an embedded browser). Fast to start, but animations and scrolling often felt sluggish compared to native apps.</span></div>
<div class="lz-step"><span class="lz-k">2013 → 2015</span><span class="lz-t">React &amp; React Native</span><span class="lz-d">Facebook open-sourced React for the web in May 2013, then introduced React Native at React.js Conf in January 2015 (open-sourced for iOS in March 2015, Android support in September 2015) with real native views and the motto "Learn once, write anywhere".</span></div>
<div class="lz-step"><span class="lz-k">2018 → now</span><span class="lz-t">Flutter &amp; Kotlin Multiplatform</span><span class="lz-d">Google shipped Flutter 1.0 in December 2018 (Dart language + its own rendering engine). JetBrains built Kotlin Multiplatform (KMP) to share business logic in Kotlin across Android, iOS, and beyond.</span></div>
<div class="lz-step"><span class="lz-k">Modern RN</span><span class="lz-t">Expo &amp; New Architecture</span><span class="lz-d">Expo removed most native-setup friction with Expo CLI, Expo Go, curated native APIs, and cloud builds (EAS). React Native made Hermes its default JS engine in 0.70 (2022) and enabled the New Architecture — <strong>JSI</strong> (direct synchronous JS–C++ interface), <strong>Fabric</strong> (the new UI rendering engine), and <strong>TurboModules</strong> (lazy-loaded native modules) — by default in 0.76 (October 2024).</span></div>
</div>

<p>Notice what <strong>Expo</strong> does in this picture: React Native is the core framework, and Expo is the recommended production toolkit built around it. Instead of fighting Xcode and Android Gradle scripts on day one, you run one command, scan a QR code with the <strong>Expo Go</strong> app on your own phone, and see your screen live in seconds. We go deep into the internals (JS thread, the legacy asynchronous JSON <strong>Bridge</strong> vs the New Architecture) in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-3-react-native-chay-the-nao">Lesson 1.3</a> and the full setup in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-4-moi-truong-expo">Lesson 1.4</a>.</p>

<h3>2. How React Native differs from native, Flutter, Web/PWA, and React web</h3>
<p>A common beginner mistake is assuming every mobile approach works the same way under the hood. Here is an honest comparison so you know why MMA301 teaches React Native + Expo — and when another tool is actually a better fit.</p>

<table>
<thead><tr><th>Approach</th><th>Language</th><th>How UI is rendered</th><th>Main strength</th><th>Main trade-off</th></tr></thead>
<tbody>
<tr><td><strong>Native (iOS / Android)</strong></td><td>Swift (iOS), Kotlin (Android)</td><td>Direct platform UI frameworks (UIKit/SwiftUI, Android Views/Compose)</td><td>Immediate access to brand-new OS features and maximum control for heavy graphics or hardware</td><td>Two separate codebases and often two separate teams; double work for shared business logic</td></tr>
<tr><td><strong>React Native (+ Expo)</strong></td><td>JavaScript / TypeScript</td><td>Real native platform views controlled from JS via Fabric &amp; JSI</td><td>Web React developers become productive quickly; huge JS/npm ecosystem; native look and feel</td><td>Very low-level custom hardware APIs still require native modules or Expo config plugins</td></tr>
<tr><td><strong>Flutter</strong></td><td>Dart</td><td>Draws its own pixels using its own graphics engine (Skia / Impeller)</td><td>Pixel-identical UI across devices and smooth custom animations out of the box</td><td>Requires learning Dart; does not reuse existing React web code or npm UI habits</td></tr>
<tr><td><strong>Web / PWA (Progressive Web App — website installable to the home screen) &amp; Hybrid WebView</strong></td><td>HTML, CSS, JavaScript</td><td>Browser engine or embedded WebView</td><td>Zero store review for pure web/PWA; instant link sharing via URL</td><td>Limited background/hardware access (especially on iOS Safari) and less native feel than real native views</td></tr>
</tbody>
</table>

<p>Because you already took <strong>FER202 (React web)</strong>, the single most useful comparison on day one is <strong>React web vs React Native</strong>. The mental model stays the same — components, JSX, props, state, hooks, and fetching JSON from an API — but the building blocks change completely because there is <strong>no browser DOM</strong> on a phone:</p>

<table>
<thead><tr><th>Aspect</th><th>React Web (FER202)</th><th>React Native (MMA301)</th></tr></thead>
<tbody>
<tr><td>Container &amp; text tags</td><td><code>&lt;div&gt;</code>, <code>&lt;section&gt;</code>, <code>&lt;p&gt;</code>, <code>&lt;span&gt;</code></td><td><code>&lt;View&gt;</code>, <code>&lt;SafeAreaView&gt;</code> (via <code>react-native-safe-area-context</code>), <code>&lt;Text&gt;</code> (every visible string <em>must</em> sit inside <code>&lt;Text&gt;</code>)</td></tr>
<tr><td>Styling</td><td>CSS files, classes, cascading inheritance, units like <code>px</code>/<code>rem</code></td><td>JavaScript style objects (<code>StyleSheet.create</code>), camelCase keys, unitless numbers, no CSS cascade</td></tr>
<tr><td>Default Flexbox direction</td><td><code>flex-direction: row</code> (left to right)</td><td><code>flexDirection: &#39;column&#39;</code> (top to bottom — fits vertical phone screens)</td></tr>
<tr><td>Scrolling lists</td><td>Browser scrolls automatically when content overflows</td><td>Nothing scrolls unless wrapped in <code>&lt;ScrollView&gt;</code> or virtualized with <code>&lt;FlatList&gt;</code></td></tr>
<tr><td>Navigation</td><td>Browser URL bar, <code>&lt;a href&gt;</code>, React Router</td><td>Screen stacks, bottom tabs, drawers via React Navigation (or Expo Router)</td></tr>
<tr><td>Local persistence</td><td><code>localStorage</code> (synchronous)</td><td><code>AsyncStorage</code> (asynchronous key-value) or embedded <code>SQLite</code></td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Typing HTML tags or raw text directly inside <code>&lt;View&gt;</code>.</strong> Students fresh out of FER202 often hit two separate crashes on day one: (1) writing HTML elements like <code>&lt;div&gt;Hello&lt;/div&gt;</code> — or even <code>&lt;div&gt;&lt;Text&gt;Hello&lt;/Text&gt;&lt;/div&gt;</code> — fails immediately because React Native has no browser DOM and no native host component named <code>&#39;div&#39;</code> (use <code>&lt;View&gt;</code> instead); (2) placing raw text or even a stray space directly inside <code>&lt;View&gt;Hello&lt;/View&gt;</code> throws the classic runtime error <em>"Text strings must be rendered within a &lt;Text&gt; component"</em>. Always use React Native components and wrap every visible string inside <code>&lt;Text&gt;</code>.</p></div>

<p><strong>When should you NOT choose React Native?</strong> Be realistic like a senior engineer: if you are building a high-frame-rate 3D game (use Unity or Unreal), an audio/video synthesis workstation that needs microsecond native C++ control, or a tiny internal form that works fine as a mobile-responsive website, React Native adds unnecessary moving parts. For typical business, e-commerce, social, learning, and AI-assisted mobile apps, React Native + Expo hits the sweet spot.</p>

<h3>3. Prerequisites: what you bring from FER202 and JavaScript ES6+</h3>
<p>The FLM syllabus lists <strong>FER202</strong> (<a href="/academy/courses/front-end-web-development-with-react">Front-End Web Development with React</a>) as the prerequisite for MMA301. You do <em>not</em> need to know Swift, Kotlin, Xcode, or Android Studio before starting. You <strong>do</strong> need solid fluency in two areas:</p>

<ul>
<li><strong>JavaScript ES6+ fundamentals:</strong> <code>const</code>/<code>let</code>, arrow functions, object and array destructuring, spread syntax (<code>...</code>) for immutable updates, template literals, array methods (<code>map</code>, <code>filter</code>, <code>sort</code>, <code>reduce</code>, <code>find</code>), ES modules (<code>import</code>/<code>export</code>), and asynchronous code with <code>Promise</code> + <code>async</code>/<code>await</code> + <code>try/catch</code>.</li>
<li><strong>Core React concepts from FER202:</strong> writing function components, passing read-only <code>props</code> down, managing component <code>state</code> with <code>useState</code>, running side effects like API calls inside <code>useEffect</code>, and rendering lists with stable <code>key</code> props.</li>
</ul>

<div class="callout ok"><strong>Quick refresher links if anything feels rusty:</strong> you do not need to pause MMA301 for weeks, just spend 20 minutes reviewing the exact topic you forgot in the <code>/courses/react</code> track — for example <a href="/courses/react/learn?lessonSlug=rx-0-3-js-cho-react">JavaScript you need for React (Lesson 0.3)</a> and <a href="/courses/react/learn?lessonSlug=rx-2-1-use-state">useState and re-rendering (Lesson 2.1)</a>. Every MMA301 chapter also explains concepts from first principles before applying them to mobile.</div>

<h3>4. What you can build and do after MMA301</h3>
<p>Why invest 150 hours (45 hours in class, exams, and over 100 hours of practice) into this course? Because it turns your existing JavaScript skills into real mobile capability that pays off immediately across university and work:</p>

<div class="kv-grid">
<div class="kv"><span class="k">Pass MMA301 cleanly</span><span class="v">Build the exact 3-tab MockAPI + AsyncStorage + unit-conversion + multi-filter app required in the 85-minute Practical Exam, defend a complete Project with Gemini AI, and pass the 50-question Final Exam above the hard 4.0 gate.</span></div>
<div class="kv"><span class="k">Power WDP301 &amp; SWP391</span><span class="v">In FPTU team capstones like <a href="/academy/courses/web-development-project">WDP301</a> and <a href="/academy/courses/software-development-project">SWP391</a>, shipping a mobile companion app connected to your Node.js/Express backend makes your demo stand out immediately.</span></div>
<div class="kv"><span class="k">Stand out at OJT</span><span class="v">At FPT Software and outsourcing/product companies, full-stack JavaScript interns who can jump between a React web frontend, a Node.js API, and a React Native mobile client are far more flexible than web-only candidates.</span></div>
<div class="kv"><span class="k">Target full-time career roles</span><span class="v">Opens the door to post-graduation roles such as <strong>React Native Mobile Developer</strong>, <strong>Cross-Platform Mobile Engineer</strong>, and <strong>Full-Stack JavaScript Developer</strong>. Day-to-day company work includes turning Figma designs into iOS/Android screens, connecting REST/GraphQL APIs and authentication flows, fixing JS/native performance bottlenecks, and shipping releases via EAS/Fastlane to the App Store and Google Play.</span></div>
<div class="kv"><span class="k">Ship your own product</span><span class="v">You already see how a real multi-client ecosystem works on <strong>cuongthai.com</strong> (Next.js frontend, Node.js + Express + TypeScript backend, PostgreSQL via Prisma, Electron desktop, and the CT Language iOS app). One REST API can serve web, desktop, and mobile together.</span></div>
</div>

<h3>5. Real production apps running React Native</h3>
<p>A fair question every student asks before committing to a technology is: <em>"Is React Native only for student demos, or do serious companies ship it to millions of users?"</em></p>
<p>Instead of guessing or quoting unsourced blog claims, check the official <strong>React Native Showcase</strong> maintained by the React Native team at <a href="https://reactnative.dev/showcase" target="_blank" rel="noopener">reactnative.dev/showcase</a>. Companies publicly listed there include <strong>Meta</strong> (Facebook, Instagram, Facebook Marketplace), <strong>Shopify</strong>, <strong>Discord</strong>, <strong>Microsoft</strong> (multiple mobile apps across its ecosystem), <strong>Coinbase</strong>, <strong>Flipkart</strong>, <strong>Wix</strong>, and <strong>Bloomberg</strong>.</p>
<div class="note-ct"><strong>Important nuance from industry:</strong> big apps do not always rewrite 100% of their codebase into React Native. Many adopt a <strong>brownfield</strong> model — keeping core native screens (or existing native modules) while building major product surfaces in React Native so web and mobile engineers can ship faster across iOS and Android at once. Knowing this nuance shows real maturity in an OJT interview.</div>

<h3>6. Your learning map: before, alongside, and after MMA301</h3>
<p>MMA301 does not sit in isolation. In the FPTU Node.js specialization track, it connects your web frontend and backend courses to your capstone project — and on this platform it pairs directly with the deeper industry-oriented <a href="/courses/react-native">/courses/react-native</a> track.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Before: FER202 + SDN302</div><div class="lz-nsub"><a href="/academy/courses/front-end-web-development-with-react">FER202</a> gives you React components, hooks, and JSX. <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> (plus <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-1-tai-nguyen-phuong-thuc">/courses/nodejs REST APIs</a>) teaches you how to build the backend APIs your mobile app consumes.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Now: MMA301 (Academy — 6 chapters)</div><div class="lz-nsub">Covers all 60 FLM sessions and 13 CLOs: React Navigation, Formik + Yup, Context + Redux Toolkit, FlatList/SectionList, AsyncStorage, SQLite, Firebase, push notifications, Gemini AI, debugging, and EAS APK (Android installable package) builds — tuned directly for PE, Project defense, and FE.</div></div></div>
<div class="lz-node"><span class="lz-badge">↔</span><div class="lz-nbody"><div class="lz-ntitle">Alongside / Deeper: /courses/react-native</div><div class="lz-nsub">Want the modern production stack used at companies? The <a href="/courses/react-native">React Native &amp; Expo</a> course goes deeper into file-based routing (<a href="/courses/react-native/learn?lessonSlug=rn-3-1-file-based-routing">Expo Router</a>), TanStack Query, Zustand, <a href="/courses/react-native/learn?lessonSlug=rn-5-2-securestore">SecureStore</a>, and cloud store releases (<a href="/courses/react-native/learn?lessonSlug=rn-10-1-eas-build">EAS Build</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Next: WDP301 &amp; OJT</div><div class="lz-nsub">Apply your full JavaScript stack (React web + Node/Express API + React Native mobile) in <a href="/academy/courses/web-development-project">WDP301</a> and real internship tickets. (Note: <a href="/academy/courses/mobile-programming">PRM392</a> is a separate native Android track, not a prerequisite for MMA301.)</div></div></div>
</div>

<p>Where MMA301 and <code>/courses/react-native</code> overlap on foundations — for example setting up Expo — you can read the deeper setup walkthrough in <a href="/courses/react-native/learn?lessonSlug=rn-0-8-bat-dau-tai-day">react-native Start Here (1/2)</a> and <a href="/courses/react-native/learn?lessonSlug=rn-0-1-cai-dat-expo">Lesson 0.1 — Installing Expo</a>, while staying on MMA301 for FLM-required libraries like React Navigation, Redux Toolkit, Formik/Yup, Firebase, and Gemini AI.</p>

<h3>7. How MMA301 is structured: 60 FLM sessions, 2 Coursera courses, grading, and AI rules</h3>
<p>According to the official FPT University syllabus (<strong>FLM sylID 12848</strong>, Decision 437/QĐ-ĐHFPT dated 25/04/2025), MMA301 is a 3-credit course totaling <strong>150 hours</strong> (45 hours in class across 60 offline sessions, 1 hour theoretical exam, 85-minute practical exam, and 103.6 hours of self-study). The course relies on two official Meta Coursera courses — <em>"React Native"</em> and <em>"Mobile App Notifications, Databases, &amp; Publishing"</em> — together with Expo&#39;s documentation.</p>

<table>
<thead><tr><th>Chapter in MMA301</th><th>FLM Sessions</th><th>CLOs covered</th><th>Main Coursera &amp; doc source</th><th>Key milestones</th></tr></thead>
<tbody>
<tr><td><strong>Ch 1: Foundations &amp; styling</strong></td><td>Sessions 1–12</td><td>CLO1–CLO5</td><td>Coursera: React Native + Expo Docs</td><td>Setup Expo Go, Virtual DOM, Core Components, StyleSheet, Flexbox, styled-components</td></tr>
<tr><td><strong>Ch 2: Navigation &amp; input</strong></td><td>Sessions 9, 16–17</td><td>CLO4</td><td>Coursera: React Native + React Navigation Docs</td><td>Stack/Tab/Drawer, nested navigators, TextInput, keyboard UX, Formik + Yup</td></tr>
<tr><td><strong>Ch 3: State &amp; lists</strong></td><td>Sessions 13–15, 18–25</td><td>CLO6, CLO7</td><td>Coursera: React Native + Redux Toolkit Docs</td><td>useState/useReducer, Context, Redux Toolkit, FlatList/SectionList, pull-to-refresh · <strong>Assignment 1 &amp; PT1</strong></td></tr>
<tr><td><strong>Ch 4: Storage &amp; notifications</strong></td><td>Sessions 18, 31–41</td><td>CLO9, CLO11, CLO12</td><td>Coursera: Mobile App Notifications, Databases, &amp; Publishing + Firebase Docs</td><td>AsyncStorage, SQLite CRUD, REST/MockAPI, Firebase, local &amp; push notifications via FCM (Firebase Cloud Messaging)</td></tr>
<tr><td><strong>Ch 5: Gemini AI, debug &amp; publish</strong></td><td>Sessions 26–30, 42–48</td><td>CLO3, CLO4, CLO8, CLO10, CLO13</td><td>Expo Docs + Google AI Studio (Gemini)</td><td>React DevTools, debugging, EAS APK &amp; OTA (Over-The-Air JS updates), Gemini AI, Maps &amp; Image Picker · <strong>Assignment 2 &amp; PT2</strong></td></tr>
<tr><td><strong>Ch 6: Project, defense &amp; exam prep</strong></td><td>Sessions 49–60</td><td>All CLO1–CLO13</td><td>Exam Room + your project repo</td><td>85-min PE rehearsal, 50-question FE review, <strong>Final Project Defense (Sessions 55–60)</strong></td></tr>
</tbody>
</table>

<h4>Grading weights and the three hard gates</h4>
<p>Every percentage point matters — and two hard gates can fail you even when your average looks safe:</p>

<table>
<thead><tr><th>Assessment</th><th>Weight</th><th>Format &amp; timing (FLM)</th><th>Hard gate / key rule</th></tr></thead>
<tbody>
<tr><td><strong>Assignment (×2)</strong></td><td>10%</td><td>On-going (A1 covers CLO1–7; A2 covers CLO1–13)</td><td>AI allowed, <strong>must save full prompts as evidence</strong> and be able to explain/edit code</td></tr>
<tr><td><strong>Progress Test (×2)</strong></td><td>10%</td><td>20–40 min each, 15–30 MCQs or short questions (PT1: CLO1–7; PT2: CLO8–13)</td><td>Taken right after finishing each half of the syllabus</td></tr>
<tr><td><strong>Practical Exam (PE)</strong></td><td>20%</td><td>On-going, <strong>85 minutes</strong>, largely script-graded; 90% fixed feature checklist + 10% student-designed AI feature</td><td>AI allowed with prompt evidence; strict field names, exact rules (inclusive ranges, unit conversion, AsyncStorage sync)</td></tr>
<tr><td><strong>Project + Defense</strong></td><td>20%</td><td>Individual or team; 80% non-AI features + 20% business-relevant AI integration; live defense in Sessions 55–60</td><td>Must run live demo and answer code/design questions on the spot</td></tr>
<tr><td><strong>Final Exam (FE)</strong></td><td>40%</td><td><strong>60 minutes, 50 MCQs</strong> across all CLOs; over 70% new questions each semester</td><td><strong>Must score &gt;= 4.0</strong> AND weighted average &gt;= 5.0 AND attendance &gt;= 80%</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I will ace the Project and PE, so I barely need to study for the Final Exam."</strong> That mindset fails students every semester. Even with 9.0 on your Project and 8.5 on PE, a Final Exam score of <strong>3.8</strong> triggers the hard gate (<code>FE &lt; 4.0</code>) and fails the entire course. Likewise, missing more than 20% of the 60 sessions (over 12 sessions) bans you from sitting the Final Exam regardless of your coding skill.</p></div>

<p>Do not take that rule on faith — run our pure JavaScript grading evaluator in Node right now and watch all four student cases play out:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d0-7-bat-dau-tai-day/studyLogic.mjs (excerpt)</span>
<span class="tok-keyword">export const</span> MMA301_WEIGHTS = {
  assignment: 0.1,
  progressTest: 0.1,
  practicalExam: 0.2,
  project: 0.2,
  finalExam: 0.4,
};

<span class="tok-keyword">export function</span> evaluateMma301Status(record) {
  <span class="tok-keyword">const</span> bannedFromFinal = record.attendancePct &lt; 80;
  <span class="tok-keyword">const</span> effectiveFinalExam = bannedFromFinal ? 0 : record.finalExam;

  <span class="tok-keyword">const</span> weightedAverage =
    record.assignment * MMA301_WEIGHTS.assignment +
    record.progressTest * MMA301_WEIGHTS.progressTest +
    record.practicalExam * MMA301_WEIGHTS.practicalExam +
    record.project * MMA301_WEIGHTS.project +
    effectiveFinalExam * MMA301_WEIGHTS.finalExam;

  <span class="tok-keyword">const</span> average = Number(weightedAverage.toFixed(2));
  <span class="tok-keyword">const</span> reasons = [];

  <span class="tok-keyword">if</span> (bannedFromFinal) {
    reasons.push(<span class="tok-string">&#96;Attendance &#36;{record.attendancePct}% &lt; 80% (banned from Final Exam, FE = 0)&#96;</span>);
  } <span class="tok-keyword">else if</span> (effectiveFinalExam &lt; 4) {
    reasons.push(<span class="tok-string">&#96;Final Exam &#36;{effectiveFinalExam} &lt; 4.0 (hard gate failed)&#96;</span>);
  }
  <span class="tok-keyword">if</span> (average &lt; 5) {
    reasons.push(<span class="tok-string">&#96;Weighted average &#36;{average} &lt; 5.0&#96;</span>);
  }

  <span class="tok-keyword">return</span> { student: record.student, average, passed: reasons.length === 0, reasons };
}</code></pre>

<p>Run <code>node chay/mma301-d0-7-bat-dau-tai-day/01-tinh-diem-qua-mon.mjs</code> and inspect the real output:</p>

<div class="out">=== KIEM TRA DIEU KIEN QUA MON MMA301 (FLM) ===
SV-01 (Can bang) -&gt; TB: 7.45 | Ket qua: PASS
SV-02 (Project cao, bo ly thuyet) -&gt; TB: 6.57 | Ket qua: FAIL
  Ly do: Final Exam 3.8 &lt; 4.0 (hard gate failed)
SV-03 (Code gioi, vang 25%) -&gt; TB: 5.35 | Ket qua: FAIL
  Ly do: Attendance 75% &lt; 80% (banned from Final Exam, FE = 0)
SV-04 (Vua du qua) -&gt; TB: 5.05 | Ket qua: PASS</div>

<p>Look at <code>SV-02</code> (average <strong>6.57</strong>, still <strong>FAIL</strong> due to <code>FE &lt; 4.0</code>) and <code>SV-03</code> (banned from sitting the Final Exam so effective <code>FE = 0</code>; even though strong coursework keeps the average at <strong>5.35</strong> above 5.0, the outcome is still <strong>FAIL</strong>). Those two lines are worth remembering for the entire semester.</p>

<h4>AI usage policy: allowed, transparent, and owned by you</h4>
<p>The FLM syllabus explicitly lists <strong>ChatGPT, Gemini, and V0 by Vercel</strong> among allowed tools — but with two strict conditions: (1) you must <strong>save all prompts</strong> as evidence to show your lecturer when requested, and (2) you must <strong>understand and be able to modify the code yourself</strong> during grading or defense. Keep a simple <code>prompts-log.md</code> inside every assignment or project folder from day one:</p>

<pre><code class="language-text"># prompts-log.md (keep inside your Assignment / PE / Project repository)
[2026-12-07 20:15] Tool: Gemini
Task: Write a pure JS helper to convert storage days into "X week(s) Y day(s)"
Prompt: "Write a pure ES module function formatDays(days) in JavaScript that returns..."
What I checked &amp; edited: Added edge cases for 1 week (singular) vs 2 weeks (plural),
tested 5, 7, 10, 14, and 0 days with Node before importing into DetailScreen.js.</code></pre>

<h4>Practice real exams early in the Exam Room</h4>
<p>You already have a built-in <a href="/exam?course=MMA301">MMA301 Exam Room</a> on this site containing real past Final Exam papers (FE1–FE8, 50 questions / 60 minutes) and real Practical Exam papers (PE1–PE6: Land Manager, Jewelry Shop, Origami Model Catalog, Fruit Catalog, Football Player Catalog, Handbag Shop). Do not wait until week 9 to open it: after Chapter 3, take one timed FE paper per week to spot weak CLOs, and use Chapter 6 (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-3-giai-de-pe">Lesson 6.3</a> and <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-4-on-fe">Lesson 6.4</a>) to sharpen speed and accuracy.</p>

<h3>8. See it and run it on day one: pure JS logic plus a real Expo screen</h3>
<p>Reading theory without seeing code run does not stick. In MMA301, you will always work with two cleanly separated layers: <strong>pure JavaScript business logic</strong> (which you can test instantly with Node in one second) and <strong>React Native UI screens</strong> (which you run on your phone via Expo Go or an emulator).</p>

<h4>Step A — Test PE-style logic in Node right now</h4>
<p>Most recent MMA301 Practical Exams share a clear backbone: convert a numeric duration on the Detail screen, and filter + two-key sort items on the Explore screen. Notice how 100% of that logic is pure ES6 JavaScript you already learned in FER202:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d0-7-bat-dau-tai-day/02-kiem-thu-khuon-pe.mjs</span>
<span class="tok-keyword">import</span> { formatMinutesToHours, selectExploreItems } <span class="tok-keyword">from</span> <span class="tok-string">&#39;./studyLogic.mjs&#39;</span>;

<span class="tok-keyword">const</span> sampleCafes = [
  { id: <span class="tok-string">&#39;c1&#39;</span>, name: <span class="tok-string">&#39;Binh Minh Coffee&#39;</span>, district: <span class="tok-string">&#39;Thu Duc&#39;</span>, openMinutes: 90, ratingPercent: 85, tags: [<span class="tok-string">&#39;WiFi&#39;</span>, <span class="tok-string">&#39;Socket&#39;</span>] },
  { id: <span class="tok-string">&#39;c2&#39;</span>, name: <span class="tok-string">&#39;An Nhien Study&#39;</span>, district: <span class="tok-string">&#39;Thu Duc&#39;</span>, openMinutes: 120, ratingPercent: 85, tags: [<span class="tok-string">&#39;Quiet&#39;</span>, <span class="tok-string">&#39;Socket&#39;</span>] },
  { id: <span class="tok-string">&#39;c3&#39;</span>, name: <span class="tok-string">&#39;Saigon Central&#39;</span>, district: <span class="tok-string">&#39;District 1&#39;</span>, openMinutes: 180, ratingPercent: 92, tags: [<span class="tok-string">&#39;WiFi&#39;</span>] },
  { id: <span class="tok-string">&#39;c4&#39;</span>, name: <span class="tok-string">&#39;Goc Nho Cafe&#39;</span>, district: <span class="tok-string">&#39;Binh Thanh&#39;</span>, openMinutes: 45, ratingPercent: 78, tags: [<span class="tok-string">&#39;Outdoor&#39;</span>, <span class="tok-string">&#39;Smoking&#39;</span>] },
  { id: <span class="tok-string">&#39;c5&#39;</span>, name: <span class="tok-string">&#39;Moc Tra Studio&#39;</span>, district: <span class="tok-string">&#39;Binh Thanh&#39;</span>, openMinutes: 60, ratingPercent: 80, tags: [<span class="tok-string">&#39;Quiet&#39;</span>, <span class="tok-string">&#39;WiFi&#39;</span>] },
  { id: <span class="tok-string">&#39;c6&#39;</span>, name: <span class="tok-string">&#39;Nang Som Lounge&#39;</span>, district: <span class="tok-string">&#39;Thu Duc&#39;</span>, openMinutes: 360, ratingPercent: 90, tags: [<span class="tok-string">&#39;WiFi&#39;</span>, <span class="tok-string">&#39;Socket&#39;</span>] },
];

console.log(<span class="tok-string">&#39;=== 1) QUY DOI DON VI THOI GIAN (KHUON MAN DETAIL PE) ===&#39;</span>);
<span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> mins <span class="tok-keyword">of</span> [45, 60, 90, 125]) {
  console.log(<span class="tok-string">&#96;&#36;{mins} phut -&gt; &#36;{formatMinutesToHours(mins)}&#96;</span>);
}

console.log(<span class="tok-string">&#39;&#92;n=== 2) LOC NHIEU DIEU KIEN + SAP 2 KHOA (KHUON MAN EXPLORE PE) ===&#39;</span>);
<span class="tok-keyword">const</span> filtered = selectExploreItems(sampleCafes, {
  excludeDistrict: <span class="tok-string">&#39;District 1&#39;</span>,
  minMinutes: 60,
  maxMinutes: 360,
  excludeTag: <span class="tok-string">&#39;Smoking&#39;</span>,
});

<span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> item <span class="tok-keyword">of</span> filtered) {
  console.log(<span class="tok-string">&#96;&#36;{item.name} | &#36;{item.district} | &#36;{item.ratingPercent}% | &#36;{formatMinutesToHours(item.openMinutes)}&#96;</span>);
}
console.log(<span class="tok-string">&#96;Tong so quan dat dieu kien: &#36;{filtered.length}/&#36;{sampleCafes.length}&#96;</span>);</code></pre>

<div class="out">=== 1) QUY DOI DON VI THOI GIAN (KHUON MAN DETAIL PE) ===
45 phut -&gt; 45 minutes
60 phut -&gt; 1 hour
90 phut -&gt; 1 hour 30 minutes
125 phut -&gt; 2 hours 5 minutes

=== 2) LOC NHIEU DIEU KIEN + SAP 2 KHOA (KHUON MAN EXPLORE PE) ===
Moc Tra Studio | Binh Thanh | 80% | 1 hour
Binh Minh Coffee | Thu Duc | 85% | 1 hour 30 minutes
An Nhien Study | Thu Duc | 85% | 2 hours
Nang Som Lounge | Thu Duc | 90% | 6 hours
Tong so quan dat dieu kien: 4/6</div>

<p>Notice two subtle details that earn full marks on PE grading scripts: (1) <code>60</code> and <code>360</code> both pass because the range <code>[60, 360]</code> is <strong>inclusive</strong> (<code>&gt;=</code> and <code>&lt;=</code>); (2) <code>Binh Minh Coffee</code> and <code>An Nhien Study</code> tie at <code>85%</code>, so the second sort key (name descending Z → A) puts <code>Binh Minh Coffee</code> ahead of <code>An Nhien Study</code>.</p>

<h4>Step B — Run a complete React Native screen on your own phone with Expo Go</h4>
<p>On your own laptop (with Node 22 LTS installed and the <strong>Expo Go</strong> app installed on your Android or iPhone), create a project and launch the dev server:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Create a fresh Expo project (check package.json for the exact SDK version installed)</span>
npx create-expo-app@latest mma301-starter --template blank
cd mma301-starter

<span class="tok-comment"># 2. Install the cross-platform Safe Area library (works on both iOS and Android)</span>
npx expo install react-native-safe-area-context

<span class="tok-comment"># 3. Start Metro bundler and show the QR code</span>
npx expo start
<span class="tok-comment"># Scan the QR code with Expo Go (Android) or the Camera app (iOS) on the same Wi-Fi</span></code></pre>

<p>Because <code>--template blank</code> starts with a root <code>App.js</code> and no <code>app/</code> folder yet, wire the two files into your project cleanly in three steps:</p>
<ol>
<li>Copy <code>chay/mma301-d0-7-bat-dau-tai-day/studyLogic.mjs</code> to <code>mma301-starter/studyLogic.mjs</code>.</li>
<li>Create an <code>app/</code> folder and copy <code>chay/mma301-d0-7-bat-dau-tai-day/app/StudyDashboardScreen.js</code> to <code>mma301-starter/app/StudyDashboardScreen.js</code>.</li>
<li>Replace the contents of <code>mma301-starter/App.js</code> with one line: <code>export { default } from &#39;./app/StudyDashboardScreen&#39;;</code>.</li>
</ol>
<p>Here is the complete <code>StudyDashboardScreen.js</code> — notice that it imports the <strong>exact same</strong> <code>evaluateMma301Status</code> function you just ran in Node:</p>

<pre><code class="language-jsx"><span class="tok-comment">// chay/mma301-d0-7-bat-dau-tai-day/app/StudyDashboardScreen.js</span>
<span class="tok-keyword">import</span> React, { useState } <span class="tok-keyword">from</span> <span class="tok-string">&#39;react&#39;</span>;
<span class="tok-keyword">import</span> { Pressable, ScrollView, StyleSheet, Text, View } <span class="tok-keyword">from</span> <span class="tok-string">&#39;react-native&#39;</span>;
<span class="tok-keyword">import</span> { SafeAreaProvider, SafeAreaView } <span class="tok-keyword">from</span> <span class="tok-string">&#39;react-native-safe-area-context&#39;</span>;
<span class="tok-keyword">import</span> { evaluateMma301Status } <span class="tok-keyword">from</span> <span class="tok-string">&#39;../studyLogic.mjs&#39;</span>;

<span class="tok-keyword">const</span> INITIAL_RECORD = {
  student: <span class="tok-string">&#39;SE180001 - Cuong&#39;</span>,
  attendancePct: 90,
  assignment: 8.0,
  progressTest: 7.5,
  practicalExam: 8.0,
  project: 8.5,
  finalExam: 6.0,
};

<span class="tok-keyword">export default function</span> StudyDashboardScreen() {
  <span class="tok-keyword">const</span> [finalExam, setFinalExam] = useState(INITIAL_RECORD.finalExam);

  <span class="tok-keyword">const</span> status = evaluateMma301Status({ ...INITIAL_RECORD, finalExam });

  <span class="tok-keyword">const</span> adjustFinalExam = (delta) =&gt; {
    setFinalExam((prev) =&gt; Math.max(0, Math.min(10, Number((prev + delta).toFixed(1)))));
  };

  <span class="tok-keyword">return</span> (
    &lt;SafeAreaProvider&gt;
      &lt;SafeAreaView style&#61;{styles.screen}&gt;
        &lt;ScrollView contentContainerStyle={styles.content}&gt;
          &lt;Text style&#61;{styles.eyebrow}&gt;MMA301 · STUDY TRACKER&lt;/Text&gt;
          &lt;Text style&#61;{styles.heading}&gt;Theo doi dieu kien qua mon&lt;/Text&gt;

          &lt;View style&#61;{styles.card}&gt;
            &lt;Text style&#61;{styles.label}&gt;Diem Final Exam du kien (40%, cong ≥ 4.0)&lt;/Text&gt;
            &lt;Text style&#61;{styles.bigScore}&gt;{finalExam.toFixed(1)}&lt;/Text&gt;

            &lt;View style&#61;{styles.row}&gt;
              &lt;Pressable style&#61;{styles.btn} onPress={() =&gt; adjustFinalExam(-0.5)}&gt;
                &lt;Text style&#61;{styles.btnText}&gt;- 0.5&lt;/Text&gt;
              &lt;/Pressable&gt;
              &lt;Pressable style&#61;{styles.btn} onPress={() =&gt; adjustFinalExam(0.5)}&gt;
                &lt;Text style&#61;{styles.btnText}&gt;+ 0.5&lt;/Text&gt;
              &lt;/Pressable&gt;
            &lt;/View&gt;
          &lt;/View&gt;

          &lt;View style&#61;{[styles.badge, status.passed ? styles.passBg : styles.failBg]}&gt;
            &lt;Text style&#61;{styles.badgeTitle}&gt;
              Trung binh: {status.average} · {status.passed ? <span class="tok-string">&#39;DAT (PASS)&#39;</span> : <span class="tok-string">&#39;CHUA DAT (FAIL)&#39;</span>}
            &lt;/Text&gt;
            {status.reasons.map((reason) =&gt; (
              &lt;Text key={reason} style&#61;{styles.reasonText}&gt;- {reason}&lt;/Text&gt;
            ))}
          &lt;/View&gt;
        &lt;/ScrollView&gt;
      &lt;/SafeAreaView&gt;
    &lt;/SafeAreaProvider&gt;
  );
}

<span class="tok-keyword">const</span> styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: <span class="tok-string">&#39;#f8fafc&#39;</span> },
  content: { padding: 20, gap: 16 },
  eyebrow: { fontSize: 12, fontWeight: <span class="tok-string">&#39;700&#39;</span>, color: <span class="tok-string">&#39;#0369a1&#39;</span> },
  heading: { fontSize: 22, fontWeight: <span class="tok-string">&#39;700&#39;</span>, color: <span class="tok-string">&#39;#0f172a&#39;</span> },
  card: { backgroundColor: <span class="tok-string">&#39;#ffffff&#39;</span>, padding: 16, borderRadius: 12, gap: 10 },
  label: { fontSize: 14, color: <span class="tok-string">&#39;#475569&#39;</span> },
  bigScore: { fontSize: 36, fontWeight: <span class="tok-string">&#39;700&#39;</span>, color: <span class="tok-string">&#39;#0f172a&#39;</span> },
  row: { flexDirection: <span class="tok-string">&#39;row&#39;</span>, gap: 12 },
  btn: { flex: 1, backgroundColor: <span class="tok-string">&#39;#0284c7&#39;</span>, paddingVertical: 12, borderRadius: 8, alignItems: <span class="tok-string">&#39;center&#39;</span> },
  btnText: { color: <span class="tok-string">&#39;#ffffff&#39;</span>, fontWeight: <span class="tok-string">&#39;700&#39;</span>, fontSize: 16 },
  badge: { padding: 16, borderRadius: 12, gap: 6 },
  passBg: { backgroundColor: <span class="tok-string">&#39;#dcfce7&#39;</span> },
  failBg: { backgroundColor: <span class="tok-string">&#39;#fee2e2&#39;</span> },
  badgeTitle: { fontSize: 16, fontWeight: <span class="tok-string">&#39;700&#39;</span>, color: <span class="tok-string">&#39;#0f172a&#39;</span> },
  reasonText: { fontSize: 14, color: <span class="tok-string">&#39;#991b1b&#39;</span> },
});</code></pre>

<p><strong>What you will see on your phone screen (top to bottom):</strong></p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Top safe area</span><span class="lz-v">Blue uppercase eyebrow <code>MMA301 · STUDY TRACKER</code> and bold dark heading sitting cleanly below the status bar and notch on <strong>both iOS and Android</strong> via <code>SafeAreaProvider</code> + <code>SafeAreaView</code> from <code>react-native-safe-area-context</code>. (React Native&#39;s legacy <code>SafeAreaView</code> from <code>&#39;react-native&#39;</code> only pads on iOS and is deprecated in newer releases, so real Expo apps always use <code>react-native-safe-area-context</code>.)</span></div>
<div class="lz-layer"><span class="lz-k">White score card</span><span class="lz-v">Large <code>6.0</code> score in the middle, with two blue side-by-side buttons <code>- 0.5</code> and <code>+ 0.5</code> laid out using <code>flexDirection: &#39;row&#39;</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Live status banner</span><span class="lz-v">Starts soft green showing <code>Trung binh: 7.25 · DAT (PASS)</code>. Tap <code>- 0.5</code> five times until Final Exam hits <code>3.5</code>: the banner instantly flips light red and prints the hard-gate failure reason even though the average is still <code>6.25</code>.</span></div>
</div>

<h3>9. Your course-long project: pick one app and grow it across all 6 chapters</h3>
<p>The fastest way to master MMA301 — and guarantee you are ready for both the 85-minute Practical Exam and the Final Project Defense — is to build <strong>one real Expo app</strong> across the entire course. Every chapter ends with a Lab &amp; Project Milestone (<code>🛠 Project Milestone 1 → 6</code>) that adds one new layer to the exact topic you choose today:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Milestone 1</span><span class="lz-t">UI cards &amp; theme</span><span class="lz-d">Core components, Flexbox layout, clean reusable item cards (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-9-lab">Lab 1.9</a>).</span></div>
<div class="lz-step"><span class="lz-k">Milestone 2</span><span class="lz-t">3 Tabs + Detail + Form</span><span class="lz-d">Home / Favorite / Explore tabs, Detail stack screen, validated add/feedback form.</span></div>
<div class="lz-step"><span class="lz-k">Milestone 3</span><span class="lz-t">State &amp; FlatList (A1)</span><span class="lz-d">Hooks/Redux state, FlatList filtering &amp; two-key sorting, pull-to-refresh (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-8-lab">Lab 3.8</a>).</span></div>
<div class="lz-step"><span class="lz-k">Milestone 4</span><span class="lz-t">API + Storage + Push</span><span class="lz-d">MockAPI.io fetch, AsyncStorage favorites with confirm dialog, SQLite/Firebase &amp; notifications.</span></div>
<div class="lz-step"><span class="lz-k">Milestone 5</span><span class="lz-t">Gemini AI + APK (A2)</span><span class="lz-d">Add one business-relevant Gemini AI feature, profile &amp; debug, configure EAS APK (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d5-8-lab">Lab 5.8</a>).</span></div>
<div class="lz-step"><span class="lz-k">Milestone 6</span><span class="lz-t">85-min PE &amp; Defense</span><span class="lz-d">Full timed PE simulation, prompt log, README, backup demo video, and defense rehearsal (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-6-lab">Lab 6.6</a>).</span></div>
</div>

<h4>6 suggested topics built on the exact PE + Project blueprint</h4>
<p>Each suggested topic below includes: a <strong>MockAPI.io list</strong> (with category filter + sorting), a <strong>Detail screen</strong> (with unit conversion + tag badges), a <strong>Favorite list saved in AsyncStorage</strong> (with remove/clear confirmation), an <strong>Explore screen</strong> (multi-condition filter + two-key sort), and <strong>one Gemini AI feature</strong> worth 10% in PE and 20% in Project:</p>

<table>
<thead><tr><th>#</th><th>Topic</th><th>MockAPI list &amp; filter</th><th>Detail unit conversion &amp; badges</th><th>Favorite + Explore</th><th>Gemini AI feature</th></tr></thead>
<tbody>
<tr><td><strong>1</strong></td><td><strong>Study Café Catalog</strong></td><td>Cafés filtered by district, sorted by Wi-Fi/rating</td><td>Opening hours or study-session minutes → hours + minutes; badges for Wi-Fi, sockets, quiet zone</td><td>Save favorite cafés; Explore filters budget/hours &amp; excludes noisy/smoking tags</td><td>Recommend top 2 study spots from your catalog based on mood, group size, and budget</td></tr>
<tr><td><strong>2</strong></td><td><strong>Indoor Plant Guide</strong></td><td>Houseplants filtered by light level, sorted by care ease</td><td>Watering cycle in days → <code>X week(s) Y day(s)</code>; badges for pet-safe, air-purifying</td><td>Save owned plants; Explore excludes toxic plants and filters watering window</td><td>Diagnose yellow/drooping leaves from user notes and suggest a weekly care checklist</td></tr>
<tr><td><strong>3</strong></td><td><strong>Campus Meal Explorer</strong></td><td>Student dishes filtered by region/type, sorted by prep time</td><td>Cooking time in minutes → hours + minutes; badges for spicy, vegetarian, budget</td><td>Save go-to meals; Explore filters prep range and excludes allergens</td><td>Generate a 3-day student meal plan and shopping list within a target daily budget</td></tr>
<tr><td><strong>4</strong></td><td><strong>Home Workout Catalog</strong></td><td>Routines filtered by muscle group, sorted by intensity</td><td>Duration in minutes → hours + minutes; badges for equipment-free, beginner/pro</td><td>Save workout deck; Explore filters duration range and excludes high-impact tags</td><td>Build a weekly recovery-aware routine tailored to available minutes per day</td></tr>
<tr><td><strong>5</strong></td><td><strong>Tech Book Tracker</strong></td><td>Books filtered by topic (JS, Backend, Mobile), sorted by rating</td><td>Estimated reading days → weeks + days; skill-level badges</td><td>Save reading list; Explore filters page/day range and excludes completed tags</td><td>Summarize key takeaways and suggest the next book based on your saved favorites</td></tr>
<tr><td><strong>6</strong></td><td><strong>Weekend Trip Explorer</strong></td><td>Destinations filtered by region, sorted by distance/score</td><td>Travel time in minutes → hours + minutes; badges for beach, mountain, motorbike-friendly</td><td>Save bucket list; Explore filters travel window and excludes rainy-season tags</td><td>Draft a 2-day-1-night itinerary with estimated student-friendly costs</td></tr>
</tbody>
</table>

<div class="callout ok"><strong>Custom topic option (self-selected):</strong> Already have your own idea (for example a mobile companion for your WDP301/SWP391 idea, a pet-care catalog, or a personal flashcard deck)? You can pick your own topic — just check 5 scope rules first: (1) 3–5 screens with Bottom Tabs + Detail Stack, (2) a clean JSON collection of at least 10 items on MockAPI.io, (3) one numeric field suitable for unit conversion + one array of tags, (4) persistent favorites or local data via AsyncStorage/SQLite, and (5) one genuine Gemini AI feature that helps the user rather than sitting as a random chat box. You can also compare ideas with <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-ngan-hang-de-tai">Lesson 0.5</a> and the defense guide in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-5-du-an-cuoi-khoa">Lesson 6.5</a>.<br><strong>Next action:</strong> <em>Register your final course project topic</em> below (or write your chosen topic + 1-sentence AI feature into your study notebook before opening Chapter 1).</div>

<h3>10. Security and real-world habits from day one</h3>
<p>Before you write your first mobile API call, adopt one mindset shift: <strong>a mobile app lives on the user&#39;s device, in hostile territory</strong>. Unlike backend code running on a locked VPS, anyone can download an Android <code>.apk</code> file, unzip it, and inspect the bundled JavaScript strings inside.</p>
<ul>
<li><strong>Never hard-code secret API keys (like a paid Gemini API key) into a production mobile app.</strong> During local learning you may test carefully with environment variables that stay out of Git, but for any real or published app, the mobile client calls <em>your own backend proxy</em> (Node.js/Express) which holds the secret key safely.</li>
<li><strong>Never store login tokens or passwords in plain <code>AsyncStorage</code>.</strong> AsyncStorage is unencrypted key-value storage — fine for favorite item IDs or dark-mode preferences, unsafe for authentication secrets. Use encrypted OS storage such as <code>expo-secure-store</code> (see <a href="/courses/react-native/learn?lessonSlug=rn-5-2-securestore">/courses/react-native Lesson 5.2</a>).</li>
<li><strong>Never leave Firebase Security Rules wide open in test mode.</strong> Misconfigured open cloud databases have repeatedly caused real mobile apps to leak user records publicly; Chapter 4 shows how to lock rules down properly.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Copying AI-generated mobile code without testing edge cases or owning the structure.</strong> An attacker does not need to hack you if you ship broken code to your own defense: students who paste AI-generated screens without understanding <code>useFocusEffect</code> (React Navigation hook that re-runs whenever a screen regains focus), <code>keyExtractor</code> (<code>FlatList</code> function that returns a unique key per item), or empty <code>AsyncStorage</code> reads often crash during live demos. For example, on first launch when no data is stored yet, <code>AsyncStorage.getItem</code> returns <code>null</code>; in JavaScript, <code>JSON.parse(null)</code> does <em>not</em> throw an error (so <code>try/catch</code> will not catch it) — it returns <code>null</code> instead of <code>[]</code>, crashing the screen as soon as you call <code>.map()</code> unless you guard with a fallback like <code>raw ? JSON.parse(raw) : []</code>. Always separate pure logic into testable functions and save your prompts honestly.</p></div>

<h3>🎯 What the exam asks</h3>
<p>Even Section 0 concepts show up in Progress Test 1, Final Exam conceptual items (CLO1–CLO2), and Practical Exam preparation. Try these three exam-style checks:</p>
<ol>
<li><strong>Question 1 (CLO1):</strong> A teammate coming from FER202 argues: <em>"React Native is basically a mini browser running HTML inside a mobile shell, just like Cordova."</em> Which statement is accurate?<br>
A. Correct — React Native renders HTML <code>&lt;div&gt;</code> tags inside a hidden WebView.<br>
B. <strong>Incorrect — React Native maps components such as <code>&lt;View&gt;</code> and <code>&lt;Text&gt;</code> to real native platform views (<code>UIView</code> on iOS, <code>android.view.View</code> on Android).</strong><br>
C. Incorrect — React Native compiles JavaScript directly into Dart bytecode.<br>
D. Correct — React Native only works when the device has Chrome installed.<br>
<em>Why B is right:</em> Rendering real native views (not WebView HTML) is the defining architectural difference between React Native and hybrid WebView frameworks like PhoneGap/Cordova.</li>

<li><strong>Question 2 (CLO1 &amp; Styling):</strong> You move a header component from React web (FER202) to React Native and put two buttons inside a <code>&lt;View&gt;</code> without specifying <code>flexDirection</code>. How will those two buttons line up on the phone?<br>
A. Side by side from left to right (<code>row</code>), identical to CSS Flexbox on the web.<br>
B. <strong>Stacked vertically from top to bottom (<code>column</code>), because React Native defaults <code>flexDirection</code> to <code>&#39;column&#39;</code>.</strong><br>
C. Overlapping at the top-left corner until you add <code>display: &#39;flex&#39;</code>.<br>
D. React Native throws an error unless <code>flexDirection</code> is set explicitly.<br>
<em>Why B is right:</em> On mobile, screens are tall and narrow, so React Native uses Flexbox by default with <code>flexDirection: &#39;column&#39;</code> — a classic FE trap.</li>

<li><strong>Question 3 (Grading &amp; PE strategy):</strong> A student attends 90% of sessions, scores 8.5 on Assignment, 8.0 on Progress Tests, 9.0 on PE, 9.0 on Project, and 3.8 on the Final Exam. What is their course outcome under FLM rules?<br>
A. Pass, because the weighted average is above 5.0.<br>
B. Pass, because PE and Project are both above 8.0.<br>
C. <strong>Fail, because the Final Exam has a mandatory hard gate of at least 4.0.</strong><br>
D. Exempt from Final Exam because on-going score is above 8.0.<br>
<em>Why C is right:</em> According to the <code>evaluateMma301Status</code> formula in Section 7, the weighted average is <code>8.5×0.1 + 8.0×0.1 + 9.0×0.2 + 9.0×0.2 + 3.8×0.4 = 6.77</code> (above 5.0), yet <code>FE &lt; 4.0</code> fails the course automatically.</li>
</ol>
<p><strong>PE scoring tip:</strong> In the 85-minute Practical Exam, 90% of the score comes from exact compliance with the fixed checklist (exact resource/app name = your StudentCode, exact API field names, inclusive filter bounds, AsyncStorage favorites syncing across tabs) and 10% comes from a clean, relevant AI feature. Practicing the same structure in your course-long project means zero panic on exam day.</p>

<h3>How teams work in production</h3>
<p>In a real software company building a React Native product, developers do not work out of a single giant <code>App.js</code> file. Teams typically use <strong>TypeScript</strong> for type-safe API responses, organize code by feature folders, separate pure business logic from UI screens so unit tests run in Node without booting a phone emulator, rely on <strong>Expo + EAS</strong> for repeatable cloud builds and over-the-air JS bugfixes, and route every third-party AI or payment call through a secure backend API. Every habit we start in MMA301 — clean components, pure testable logic, safe storage, and proper documentation — scales directly into that workflow.</p>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"Why would a company pick React Native instead of writing separate Swift and Kotlin apps, and when would you advise against it?"</strong><br>
<em>Short strong answer:</em> React Native lets one JavaScript/TypeScript team ship real native-view UI to both iOS and Android faster and share skills with web React teams. I would advise against it for heavy 3D games or apps requiring deep real-time hardware/graphics control where native Swift/Kotlin/C++ is more direct.</li>
<li><strong>"You already know React web. What are the three biggest adjustments when moving to React Native?"</strong><br>
<em>Short strong answer:</em> First, no DOM/HTML — we use <code>View</code>, <code>Text</code>, <code>Image</code>, and <code>FlatList</code>, and all text must live inside <code>Text</code>. Second, styling uses JS objects with <code>StyleSheet</code>, no CSS cascade, and <code>flexDirection: &#39;column&#39;</code> by default. Third, mobile-specific lifecycles: stack/tab navigation instead of browser URLs, asynchronous local storage, soft keyboards, and OS hardware permissions.</li>
<li><strong>"What is the difference between React Native and Expo?"</strong><br>
<em>Short strong answer:</em> React Native is the core framework that bridges React to native mobile views. Expo is the official toolchain and SDK layer around React Native that simplifies project setup, live device testing (Expo Go / dev builds), consistent native APIs, and cloud builds/updates (EAS).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li><strong>Run both Node demos locally:</strong> open a terminal in this course workspace and run <code>node chay/mma301-d0-7-bat-dau-tai-day/01-tinh-diem-qua-mon.mjs</code> and <code>node chay/mma301-d0-7-bat-dau-tai-day/02-kiem-thu-khuon-pe.mjs</code>. Modify one student&#39;s <code>finalExam</code> score from <code>3.8</code> to <code>4.0</code> in a temporary copy (or calculate by hand) and verify the result flips from <code>FAIL</code> to <code>PASS</code>.</li>
<li><strong>Check your laptop tools:</strong> run <code>node -v</code> to confirm you have Node.js LTS (Node 22 LTS recommended) and install the <strong>Expo Go</strong> app on your Android or iOS phone from Google Play / App Store.</li>
<li><strong>Preview the Exam Room:</strong> open <a href="/exam?course=MMA301">/exam?course=MMA301</a> and skim the task headings of one Practical Exam (for example Fruit Catalog or Origami) so you recognize how every chapter maps directly to exam tasks.</li>
<li><strong>Commit to your course-long project:</strong> pick one of the 6 topics in Section 9 (or write your own passing the 5 scope checks), note its MockAPI resource fields and its 1-sentence Gemini AI feature, and create an empty <code>prompts-log.md</code> template ready for Chapter 1.</li>
</ol>
<p><strong>Done when:</strong> you have seen both Node scripts print exact PASS/FAIL and 4/6 Explore results, verified <code>node -v</code> on your machine, installed Expo Go on your phone, and written down your chosen course-long project topic plus its AI feature.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Native app</span><span class="v">A mobile app built specifically for one operating system using its official language and SDK (Swift for iOS, Kotlin for Android).</span></div>
<div class="kv"><span class="k">Multiplatform / Cross-platform</span><span class="v">Building apps for multiple operating systems (such as iOS and Android) from a single shared codebase.</span></div>
<div class="kv"><span class="k">React Native</span><span class="v">Meta&#39;s open-source framework (announced 2015) for building mobile apps with React and JavaScript that render real native UI views.</span></div>
<div class="kv"><span class="k">Expo &amp; Expo Go</span><span class="v">The modern framework, CLI, SDK, and phone preview app built around React Native to speed up setup, testing, and cloud builds (EAS).</span></div>
<div class="kv"><span class="k">New Architecture</span><span class="v">React Native&#39;s modern runtime (default since 0.76, Oct 2024) that replaces the legacy asynchronous JSON <strong>Bridge</strong> with <strong>JSI</strong> (direct synchronous JS–C++ calls), <strong>Fabric</strong> (new UI renderer), and <strong>TurboModules</strong> (native modules loaded on demand).</span></div>
<div class="kv"><span class="k">WebView / Hybrid app</span><span class="v">An older cross-platform approach (such as PhoneGap/Cordova) that wraps an HTML/CSS/JS website inside an embedded browser view.</span></div>
<div class="kv"><span class="k">Brownfield app</span><span class="v">An existing native iOS/Android app that embeds React Native for specific screens or features rather than rewriting 100% of the app.</span></div>
<div class="kv"><span class="k">Hard gate (FE &gt;= 4)</span><span class="v">A mandatory minimum threshold in MMA301: scoring below 4.0 on the Final Exam fails the course even if the weighted average exceeds 5.0.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Multiplatform mobile development lets you ship both iOS and Android apps from one codebase; React Native renders real native views rather than wrapping a website inside a WebView.</li>
<li>Your FER202 React and ES6+ JavaScript skills carry straight over — the main shifts are native components (<code>View</code>/<code>Text</code> instead of <code>div</code>/<code>p</code>), JS <code>StyleSheet</code> with <code>column</code> Flexbox by default, mobile navigation, and async device storage.</li>
<li>Production apps on React Native&#39;s official Showcase (Meta, Shopify, Discord, Microsoft, Coinbase, and more) prove the ecosystem works at real scale, often alongside native modules.</li>
<li>MMA301 spans 60 FLM sessions and 13 CLOs paired with two Meta Coursera courses; passing requires <strong>attendance &gt;= 80%</strong>, <strong>Final Exam &gt;= 4.0</strong>, and <strong>weighted average &gt;= 5.0</strong>, and AI use requires saving full prompts plus owning your code.</li>
<li>Separating pure JS logic from React Native UI lets you verify tricky PE rules (grading gates, unit conversion, multi-filter two-key sorting) in Node before running the screen on Expo Go.</li>
<li>Choose and register one course-long project topic today so every Lab Milestone from Chapter 1 to Chapter 6 prepares you directly for the 85-minute PE and Final Project Defense.</li>
</ul>

<h3>📚 Full documentation &amp; official resources</h3>
<a class="link-card" href="https://www.coursera.org/learn/react-native-course" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — React Native (Meta)</span><span class="lc-sub">First official FLM course covering Sessions 1–30: components, styling, navigation, state, FlatList, and debugging.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/mobile-app-notifications-databases-publishing" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Mobile App Notifications, Databases, &amp; Publishing</span><span class="lc-sub">Second official FLM course covering Sessions 31–41: notifications, embedded &amp; remote databases, Firebase, and publishing.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/getting-started" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Official Documentation</span><span class="lc-sub">Core API reference for components, Flexbox styling, Hermes, and the New Architecture.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/showcase" target="_blank" rel="noopener">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">React Native Showcase</span><span class="lc-sub">Official directory of production apps built with React Native across major global companies.</span></span>
</a>
<a class="link-card" href="https://docs.expo.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Expo Documentation</span><span class="lc-sub">Official guide for create-expo-app, Expo Go, Expo SDK modules (SQLite, Location, Notifications, ImagePicker), and EAS Build.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/getting-started" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">React Navigation Documentation</span><span class="lc-sub">Official reference for Native Stack, Bottom Tabs, Drawer, route params, and useFocusEffect (Chapter 2 &amp; PE).</span></span>
</a>
<a class="link-card" href="https://redux-toolkit.js.org/introduction/getting-started" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Redux Toolkit Official Docs</span><span class="lc-sub">The officially recommended way to write modern Redux with configureStore, createSlice, and createAsyncThunk (Chapter 3).</span></span>
</a>
<a class="link-card" href="https://firebase.google.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Firebase Documentation</span><span class="lc-sub">Official reference for Firestore, Realtime Database, Authentication, Security Rules, and Firebase Cloud Messaging (Chapter 4).</span></span>
</a>
<a class="link-card" href="https://ai.google.dev/gemini-api/docs" target="_blank" rel="noopener">
  <span class="lc-ico">✨</span>
  <span class="lc-body"><span class="lc-title">Google AI for Developers — Gemini API Docs</span><span class="lc-sub">Official docs for API keys, current model list, @google/genai SDK, and structured prompts (Chapter 5 &amp; PE/Project AI feature).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MMA301 · Mục 0 · Bài 0.7 · Buổi 1 (FLM) · CLO1 &amp; Lộ trình học</span>
<h2>Bắt đầu tại đây: phát triển di động đa nền tảng là gì, MMA301 học thế nào, và lộ trình của bạn</h2>
<p class="lead">Chào mừng bạn đến với <strong>MMA301 — Phát triển ứng dụng di động đa nền tảng (Multiplatform Mobile App Development)</strong>. Nếu bạn đã qua môn FER202 (React web) nhưng <em>chưa bao giờ</em> tự làm một ứng dụng chạy trên điện thoại, bài này là cánh cửa mở đầu dành đúng cho bạn. Trước khi cài bất kỳ gói thư viện nào, bạn sẽ nắm rõ di động đa nền tảng là gì, React Native khác gì native thuần (Swift/Kotlin), Flutter và React web, cách học trọn 60 buổi FLM mà không trượt cổng điểm, tự tay chạy thử mã thật ngay hôm nay, và chọn một đề tài dự án xuyên suốt đi từ Chương 1 tới ngày bảo vệ cuối kỳ.</p>
<p>Bài này ứng với <strong>Buổi 1 của giáo trình FLM</strong> (giới thiệu môn học, tổng quan CLO1, quy chế đánh giá và định hướng dự án). Khi cần xem lại tóm tắt ngắn dạng video, bạn có thể mở lại các bài <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-gioi-thieu">0.1</a> đến <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-chong-mat-diem">0.6</a>. Bài 0.7 này ghép toàn bộ bức tranh lại thành một lộ trình hoàn chỉnh, sâu hơn, kèm ví dụ chạy thật và khung dự án xuyên suốt cả môn.</p>

<h3>1. Phát triển di động đa nền tảng là gì — và lịch sử ra đời</h3>
<p>Hãy hình dung bạn mở một quán cà phê nhỏ và cần in thực đơn bằng hai thứ tiếng: tiếng Việt và tiếng Anh. Bạn có thể thuê hai người viết hai cuốn thực đơn hoàn toàn riêng rẽ — cách này vẫn chạy được, nhưng mỗi lần bạn đổi giá một ly trà đào hay thêm món mới, bạn phải sửa ở hai chỗ khác nhau, rất dễ quên một bên và tốn gấp đôi công sức. Thế giới lập trình di động cũng gặp đúng bài toán đó kể từ khi điện thoại thông minh bùng nổ: người dùng chia làm hai hệ điều hành hoàn toàn tách biệt là <strong>iOS</strong> (iPhone của Apple) và <strong>Android</strong> (Google cùng các hãng phần cứng).</p>
<p>Với cách làm <strong>native (thuần nền tảng)</strong>, doanh nghiệp xây hai ứng dụng riêng biệt bằng ngôn ngữ và bộ công cụ của từng hãng: Swift (trước đây là Objective-C) cùng Xcode cho iOS, và Kotlin (trước đây là Java) cùng Android Studio cho Android. Ứng dụng native tận dụng trực tiếp mọi phần cứng mới nhất và cho cảm giác mượt nhất theo đúng chuẩn hệ điều hành, nhưng một nhóm nhỏ sẽ phải viết, kiểm thử và sửa cùng một tính năng tới hai lần.</p>
<p><strong>Phát triển di động đa nền tảng (multiplatform / cross-platform)</strong> ra đời để giải bài toán đó: bạn viết <em>một bộ mã nguồn chung (codebase)</em> rồi xuất ra ứng dụng chạy trên cả iOS lẫn Android. <strong>React Native</strong> là lời giải của Facebook (nay là Meta) dành cho lập trình viên JavaScript và React: thay vì nhét một trang web giả làm ứng dụng vào khung trình duyệt thu nhỏ, React Native vẽ ra các thành phần giao diện <strong>native thật</strong> của hệ điều hành (<code>UIView</code> trên iOS, <code>android.view.View</code> trên Android) được điều khiển từ mã JavaScript của bạn.</p>

<p><img src="https://media.cuongthai.com/images/academy/MMA301/mma301-d0-7-bat-dau-tai-day-a1.webp" alt="Một bộ mã nguồn React Native duy nhất phân nhánh thành giao diện native thật trên cả điện thoại iOS và Android"></p>

<p>Nhìn nhanh dòng thời gian lịch sử, bạn sẽ hiểu ngay vì sao hôm nay chúng ta dùng React Native kết hợp với Expo:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2008</span><span class="lz-t">Kỷ nguyên native mở màn</span><span class="lz-d">Apple công bố iPhone SDK tháng 3/2008 và mở App Store tháng 7/2008; Android 1.0 ra mắt tháng 9/2008. Hai hệ sinh thái lớn ra đời kéo theo bài toán phải viết hai bộ mã nguồn riêng.</span></div>
<div class="lz-step"><span class="lz-k">Thế hệ hybrid đầu</span><span class="lz-t">PhoneGap / Cordova</span><span class="lz-d">Làn sóng đa nền tảng đầu tiên bọc HTML, CSS, JavaScript vào trong một WebView (trình duyệt nhúng bên trong app). Dễ bắt đầu với dân web, nhưng cuộn danh sách dài và hiệu ứng chuyển cảnh thường kém mượt hơn app native.</span></div>
<div class="lz-step"><span class="lz-k">2013 → 2015</span><span class="lz-t">React &amp; React Native</span><span class="lz-d">Facebook mở mã nguồn React cho web tháng 5/2013, sau đó công bố React Native tại React.js Conf tháng 1/2015 (mở mã nguồn iOS tháng 3/2015, hỗ trợ Android tháng 9/2015), vẽ view native thật với triết lý "Learn once, write anywhere" (Học một lần, viết ở mọi nơi).</span></div>
<div class="lz-step"><span class="lz-k">2018 → nay</span><span class="lz-t">Flutter &amp; Kotlin Multiplatform</span><span class="lz-d">Google ra mắt Flutter 1.0 tháng 12/2018 (ngôn ngữ Dart, tự vẽ từng điểm ảnh bằng engine đồ hoạ riêng). JetBrains phát triển Kotlin Multiplatform (KMP) để chia sẻ tầng xử lý nghiệp vụ bằng Kotlin giữa Android, iOS và nhiều nền tảng khác.</span></div>
<div class="lz-step"><span class="lz-k">RN hiện đại</span><span class="lz-t">Expo &amp; Kiến trúc mới</span><span class="lz-d">Expo gỡ gần hết rào cản cài đặt native bằng Expo CLI, app Expo Go, bộ thư viện đồng bộ và dịch vụ build đám mây (EAS). React Native đặt Hermes làm bộ chạy JS mặc định từ bản 0.70 (2022) và bật Kiến trúc mới — gồm <strong>JSI</strong> (giao diện nối trực tiếp JS–C++ đồng bộ), <strong>Fabric</strong> (bộ vẽ giao diện mới) và <strong>TurboModules</strong> (cơ chế nạp module native khi cần) — mặc định từ bản 0.76 (tháng 10/2024).</span></div>
</div>

<p>Hãy nhớ vai trò của <strong>Expo</strong> trong bức tranh này: React Native là bộ khung lõi, còn Expo là hệ sinh thái công cụ được chính tài liệu React Native khuyên dùng bao quanh nó. Thay vì mất cả buổi chiều vật lộn với Xcode hay Gradle của Android ngay ngày đầu, bạn gõ một lệnh, mở app <strong>Expo Go</strong> trên điện thoại thật, quét mã QR và thấy màn hình của mình chạy sau vài giây. Cơ chế bên trong (luồng JS, <strong>Bridge</strong> — cầu nối JSON bất đồng bộ đời cũ — so với Kiến trúc mới) sẽ được mổ xẻ ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-3-react-native-chay-the-nao">Bài 1.3</a>, còn cách cài đặt chi tiết nằm ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-4-moi-truong-expo">Bài 1.4</a>.</p>

<h3>2. React Native khác gì Native thuần, Flutter, Web/PWA và React web (FER202)</h3>
<p>Người mới hay nhầm các công cụ di động với nhau, hoặc nghe ai đó khen một công nghệ rồi tưởng công nghệ kia lỗi thời. Bảng dưới đây đặt bốn hướng đi phổ biến cạnh nhau một cách công bằng để bạn hiểu rõ thế mạnh và cái giá phải trả của từng lựa chọn:</p>

<table>
<thead><tr><th>Hướng phát triển</th><th>Ngôn ngữ</th><th>Cách vẽ giao diện</th><th>Điểm mạnh chính</th><th>Đánh đổi chính</th></tr></thead>
<tbody>
<tr><td><strong>Native thuần (iOS / Android)</strong></td><td>Swift (iOS), Kotlin (Android)</td><td>Dùng trực tiếp bộ UI gốc của hãng (UIKit/SwiftUI, Android Views/Compose)</td><td>Tiếp cận tức thì tính năng hệ điều hành mới nhất, kiểm soát tối đa đồ hoạ/phần cứng nặng</td><td>Hai bộ mã nguồn riêng, thường cần hai đội kỹ sư; tốn gấp đôi công cho phần nghiệp vụ giống nhau</td></tr>
<tr><td><strong>React Native (+ Expo)</strong></td><td>JavaScript / TypeScript</td><td>Vẽ view native thật của iOS/Android do JS điều khiển qua Fabric &amp; JSI</td><td>Dân React web chuyển sang rất nhanh; hệ sinh thái npm khổng lồ; giao diện đúng chất native</td><td>Tính năng phần cứng quá đặc thù vẫn cần viết native module hoặc cấu hình Expo config plugin</td></tr>
<tr><td><strong>Flutter</strong></td><td>Dart</td><td>Tự vẽ toàn bộ giao diện bằng engine đồ hoạ riêng (Skia / Impeller)</td><td>Giao diện giống nhau từng điểm ảnh trên mọi máy, hoạt ảnh tuỳ biến mượt</td><td>Phải học thêm ngôn ngữ Dart; không tận dụng lại mã nguồn hay thói quen React web sẵn có</td></tr>
<tr><td><strong>Web / PWA (Progressive Web App — web cài ra màn hình chính như app) &amp; Hybrid WebView</strong></td><td>HTML, CSS, JavaScript</td><td>Chạy trên trình duyệt hoặc khung WebView nhúng trong app</td><td>Web/PWA không phải qua khâu duyệt App Store/Play Store; chia sẻ ngay bằng đường link</td><td>Quyền truy cập phần cứng và chạy nền bị giới hạn (đặc biệt trên iOS Safari), cảm giác kém native hơn</td></tr>
</tbody>
</table>

<p>Vì bạn vừa học xong <strong>FER202 (React web)</strong>, bảng so sánh quan trọng nhất cần nhớ ngay hôm nay là <strong>React web khác gì React Native</strong>. Tư duy cốt lõi <em>giữ nguyên</em> — vẫn là component (thành phần giao diện), JSX, props (tham số truyền vào), state (trạng thái nội bộ), hooks và gọi API bằng <code>fetch</code> — nhưng viên gạch xây nhà thay đổi hoàn toàn vì trên điện thoại <strong>KHÔNG có trình duyệt hay DOM (Document Object Model)</strong>:</p>

<table>
<thead><tr><th>Điểm so sánh</th><th>React Web (FER202)</th><th>React Native (MMA301)</th></tr></thead>
<tbody>
<tr><td>Thẻ khối &amp; chữ</td><td><code>&lt;div&gt;</code>, <code>&lt;section&gt;</code>, <code>&lt;p&gt;</code>, <code>&lt;span&gt;</code></td><td><code>&lt;View&gt;</code>, <code>&lt;SafeAreaView&gt;</code> (qua <code>react-native-safe-area-context</code>), <code>&lt;Text&gt;</code> (mọi dòng chữ <em>bắt buộc</em> nằm trong <code>&lt;Text&gt;</code>)</td></tr>
<tr><td>Định kiểu (Styling)</td><td>Tệp CSS, class, tính kế thừa (cascade), đơn vị <code>px</code>/<code>rem</code></td><td>Object JS qua <code>StyleSheet.create</code>, tên thuộc tính viết camelCase, số không đơn vị, không kế thừa CSS</td></tr>
<tr><td>Hướng Flexbox mặc định</td><td><code>flex-direction: row</code> (trái sang phải)</td><td><code>flexDirection: &#39;column&#39;</code> (trên xuống dưới — hợp màn hình dọc điện thoại)</td></tr>
<tr><td>Cuộn trang (Scrolling)</td><td>Trình duyệt tự hiện thanh cuộn khi nội dung tràn</td><td>Màn hình KHÔNG tự cuộn trừ khi bọc trong <code>&lt;ScrollView&gt;</code> hoặc dùng <code>&lt;FlatList&gt;</code> ảo hoá</td></tr>
<tr><td>Điều hướng (Navigation)</td><td>Thanh địa chỉ URL, thẻ <code>&lt;a&gt;</code>, React Router</td><td>Ngăn xếp màn hình (Stack), thanh tab dưới (Bottom Tabs), menu kéo (Drawer) bằng React Navigation</td></tr>
<tr><td>Lưu dữ liệu cục bộ</td><td><code>localStorage</code> (đồng bộ — synchronous)</td><td><code>AsyncStorage</code> (bất đồng bộ — asynchronous dạng key–value) hoặc CSDL nhúng <code>SQLite</code></td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gõ thẻ HTML hoặc đặt chữ trần trực tiếp bên trong <code>&lt;View&gt;</code>.</strong> Sinh viên mới chuyển từ FER202 rất hay gặp hai lỗi riêng biệt ngay ngày đầu: (1) gõ thẻ HTML như <code>&lt;div&gt;Xin chào&lt;/div&gt;</code> — kể cả khi bạn đã bọc <code>&lt;div&gt;&lt;Text&gt;Xin chào&lt;/Text&gt;&lt;/div&gt;</code> — vẫn lập tức sập vì React Native không có DOM và không tồn tại host component <code>&#39;div&#39;</code> (phải đổi sang <code>&lt;View&gt;</code>); (2) đặt chữ trần hoặc thậm chí một dấu cách lạc thẳng trong <code>&lt;View&gt;Xin chào&lt;/View&gt;</code> sẽ nổ lỗi kinh điển <em>"Text strings must be rendered within a &lt;Text&gt; component"</em>. Luôn dùng component của React Native và bọc mọi chữ hiển thị bên trong <code>&lt;Text&gt;</code>.</p></div>

<p><strong>Khi nào KHÔNG nên chọn React Native?</strong> Một kỹ sư tỉnh táo phải biết giới hạn của công cụ mình dùng: nếu bạn làm game 3D đồ hoạ nặng (nên dùng Unity hoặc Unreal), phần mềm xử lý âm thanh/video thời gian thực cần can thiệp sâu xuống C++, hoặc một biểu mẫu nội bộ đơn giản chỉ cần trang web responsive là đủ, thì React Native sẽ là thừa thãi. Ngược lại, với phần lớn ứng dụng thương mại, quản lý, học tập, mạng xã hội và ứng dụng tích hợp AI, React Native + Expo là lựa chọn rất cân bằng.</p>

<h3>3. Kiến thức nền cần trước: mang gì từ FER202 và JavaScript ES6+</h3>
<p>Giáo trình FLM đặt <strong>FER202</strong> (<a href="/academy/courses/front-end-web-development-with-react">Phát triển Web Front-End với React</a>) làm môn tiên quyết của MMA301. Bạn <em>không</em> cần biết trước Swift, Kotlin, Xcode hay Android Studio. Thứ bạn <strong>cần nắm chắc</strong> là hai mảng nền tảng sau:</p>

<ul>
<li><strong>JavaScript ES6+ hiện đại:</strong> khai báo biến <code>const</code>/<code>let</code>, hàm mũi tên (arrow function), phân rã object/mảng (destructuring), toán tử trải <code>...</code> (spread) để cập nhật dữ liệu bất biến không sửa trực tiếp bản gốc, chuỗi mẫu (template literal), các hàm xử lý mảng (<code>map</code>, <code>filter</code>, <code>sort</code>, <code>reduce</code>, <code>find</code>), module <code>import</code>/<code>export</code>, và xử lý bất đồng bộ với <code>Promise</code> + <code>async</code>/<code>await</code> + <code>try/catch</code>.</li>
<li><strong>Nền React từ FER202:</strong> viết component dạng hàm (function component), truyền <code>props</code> từ cha xuống con, quản lý trạng thái bằng <code>useState</code>, xử lý tác vụ phụ (side effect như gọi API) bằng <code>useEffect</code>, và hiển thị danh sách có thuộc tính <code>key</code> ổn định.</li>
</ul>

<div class="callout ok"><strong>Mẹo lấp lỗ hổng nhanh trong 20 phút:</strong> nếu bạn thấy mình hơi quên phần ES6 hay <code>useState</code>, đừng bỏ dở MMA301 — chỉ cần mở lại đúng bài tương ứng bên khoá <code>/courses/react</code>, cụ thể là <a href="/courses/react/learn?lessonSlug=rx-0-3-js-cho-react">JavaScript bạn cần cho React (Bài 0.3)</a> và <a href="/courses/react/learn?lessonSlug=rx-2-1-use-state">useState và render lại (Bài 2.1)</a>. Ngoài ra, mỗi chương trong MMA301 đều giảng lại từ gốc trước khi đưa vào màn hình điện thoại.</div>

<h3>4. Học xong MMA301 làm được gì — từ đồ án tới OJT và đi làm</h3>
<p>Bỏ ra 150 giờ (45 giờ trên lớp, các bài thi và hơn 100 giờ tự thực hành) cho MMA301 mang lại giá trị rất thiết thực cho đúng lộ trình sinh viên chuyên ngành hẹp Node.js tại FPTU:</p>

<div class="kv-grid">
<div class="kv"><span class="k">Qua môn MMA301 vững vàng</span><span class="v">Tự tay dựng gọn ứng dụng 3 tab nối MockAPI + AsyncStorage + quy đổi đơn vị + lọc nhiều điều kiện trong 85 phút thi PE, bảo vệ Project có Gemini AI tự tin, và vượt cổng Final Exam &gt;= 4,0.</span></div>
<div class="kv"><span class="k">Nâng tầm đồ án WDP301 / SWP391</span><span class="v">Ở các môn đồ án như <a href="/academy/courses/web-development-project">WDP301</a> và <a href="/academy/courses/software-development-project">SWP391</a>, khi nhóm khác chỉ có mỗi trang web, việc nhóm bạn có thêm app di động nối chung backend Node.js/Express sẽ tạo điểm cộng rất rõ khi bảo vệ.</span></div>
<div class="kv"><span class="k">Tạo lợi thế khi đi OJT</span><span class="v">Tại FPT Software hay các công ty phần mềm, thực tập sinh biết trọn vòng JavaScript — React web + Node.js API + React Native mobile — luôn dễ được xếp vào dự án thật hơn so với ứng viên chỉ biết một mảng hẹp.</span></div>
<div class="kv"><span class="k">Vị trí nghề nghiệp khi đi làm</span><span class="v">Mở thẳng đường vào các vị trí sau tốt nghiệp như <strong>React Native Mobile Developer</strong>, <strong>Cross-Platform Mobile Engineer</strong> và <strong>Full-Stack JavaScript Developer</strong>. Đầu việc thực tế tại công ty gồm dựng màn hình iOS/Android từ thiết kế Figma, tích hợp API REST/GraphQL và luồng đăng nhập, xử lý điểm nghẽn hiệu năng JS/native, và đóng gói phát hành bản dựng qua EAS/Fastlane lên App Store và Google Play.</span></div>
<div class="kv"><span class="k">Tự làm sản phẩm hoàn chỉnh</span><span class="v">Hãy nhìn ngay hệ sinh thái thật của <strong>cuongthai.com</strong>: frontend Next.js (React), backend Node.js + Express + TypeScript, PostgreSQL qua Prisma, app desktop Electron và app iOS CT Language. Một backend REST API có thể nuôi cùng lúc cả web, desktop lẫn mobile.</span></div>
</div>

<h3>5. Các ứng dụng lớn ngoài đời thật đang dùng React Native</h3>
<p>Một câu hỏi rất thực tế trước khi bỏ công học bất kỳ công nghệ nào là: <em>"React Native có phải chỉ dùng làm bài tập sinh viên, hay công ty lớn trên thế giới cũng đang chạy thật cho hàng triệu người dùng?"</em></p>
<p>Thay vì nghe tin đồn không nguồn, bạn có thể kiểm tra trực tiếp trang <strong>React Native Showcase</strong> chính thức do đội ngũ React Native duy trì tại <a href="https://reactnative.dev/showcase" target="_blank" rel="noopener">reactnative.dev/showcase</a>. Danh sách công khai trên trang này có sự góp mặt của <strong>Meta</strong> (Facebook, Instagram, Facebook Marketplace), <strong>Shopify</strong>, <strong>Discord</strong>, <strong>Microsoft</strong> (nhiều ứng dụng di động trong hệ sinh thái Microsoft), <strong>Coinbase</strong>, <strong>Flipkart</strong>, <strong>Wix</strong> và <strong>Bloomberg</strong>.</p>
<div class="note-ct"><strong>Chi tiết quan trọng ở công ty thật:</strong> các ứng dụng khổng lồ không nhất thiết phải viết lại 100% bằng React Native. Nhiều hãng chọn mô hình <strong>brownfield</strong> (nhúng React Native vào một ứng dụng native đã có sẵn) — giữ lại các màn hình hoặc module native lõi, còn các tính năng kinh doanh mới viết bằng React Native để ra mắt đồng thời trên cả iOS và Android. Hiểu được điểm này giúp bạn trả lời phỏng vấn OJT rất chững chạc.</div>

<h3>6. Bản đồ học: trước, song song và sau MMA301</h3>
<p>MMA301 là mắt xích kết nối giữa nền React web, backend Node.js và môn đồ án tổng hợp phía trước — đồng thời trên trang web này, nó nối thẳng với khoá chuyên sâu <a href="/courses/react-native">/courses/react-native</a> theo chuẩn đi làm:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trước MMA301: FER202 + SDN302</div><div class="lz-nsub"><a href="/academy/courses/front-end-web-development-with-react">FER202</a> cho bạn nền JSX, component, state và hooks. <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> (cùng bài <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-1-tai-nguyen-phuong-thuc">REST API ở /courses/nodejs</a>) giúp bạn tự dựng backend cho ứng dụng di động gọi tới.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hiện tại: MMA301 (Academy — 6 chương)</div><div class="lz-nsub">Phủ trọn 60 buổi FLM và 13 CLO: React Navigation, Formik + Yup, Context + Redux Toolkit, FlatList/SectionList, AsyncStorage, SQLite, Firebase, push notification, Gemini AI, debug và build APK (tệp cài đặt Android) với EAS — bám sát PE, Project và FE.</div></div></div>
<div class="lz-node"><span class="lz-badge">↔</span><div class="lz-nbody"><div class="lz-ntitle">Học kèm / đi sâu: /courses/react-native</div><div class="lz-nsub">Muốn học sâu theo bộ công nghệ đi làm hiện đại? Khoá <a href="/courses/react-native">React Native &amp; Expo</a> đi sâu vào định tuyến theo file (<a href="/courses/react-native/learn?lessonSlug=rn-3-1-file-based-routing">Expo Router</a>), TanStack Query, Zustand, lưu token an toàn (<a href="/courses/react-native/learn?lessonSlug=rn-5-2-securestore">SecureStore</a>) và phát hành lên store (<a href="/courses/react-native/learn?lessonSlug=rn-10-1-eas-build">EAS Build</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sau MMA301: WDP301 &amp; OJT</div><div class="lz-nsub">Gom trọn bộ kỹ năng JavaScript (React web + Node/Express API + React Native mobile) vào đồ án <a href="/academy/courses/web-development-project">WDP301</a> và kỳ thực tập OJT. (Lưu ý: môn <a href="/academy/courses/mobile-programming">PRM392</a> là nhánh lập trình Android thuần bằng Java/Kotlin, không phải tiên quyết của MMA301.)</div></div></div>
</div>

<p>Ở những phần nền trùng nhau với khoá <code>/courses/react-native</code> — như tổng quan Expo hay cài đặt chạy trên điện thoại — bạn có thể đọc thêm góc nhìn thực chiến tại <a href="/courses/react-native/learn?lessonSlug=rn-0-8-bat-dau-tai-day">react-native Bắt đầu tại đây (1/2)</a> và <a href="/courses/react-native/learn?lessonSlug=rn-0-1-cai-dat-expo">Bài 0.1 — Cài đặt Expo</a>, đồng thời bám đúng MMA301 cho các thư viện trường yêu cầu như React Navigation, Redux Toolkit, Formik/Yup, Firebase và Gemini AI.</p>

<h3>7. Cách học MMA301: 60 buổi FLM, 2 khoá Coursera, cách tính điểm và luật dùng AI</h3>
<p>Theo giáo trình chính thức của Đại học FPT (<strong>FLM sylID 12848</strong>, Quyết định 437/QĐ-ĐHFPT ngày 25/04/2025), MMA301 có 3 tín chỉ, tổng thời lượng <strong>150 giờ</strong> (45 giờ trên lớp trải qua 60 buổi offline, 1 giờ thi lý thuyết, 85 phút thi thực hành PE, và 103,6 giờ tự học). Học liệu gốc của môn gồm hai khoá Coursera của Meta — <em>"React Native"</em> và <em>"Mobile App Notifications, Databases, &amp; Publishing"</em> — đi kèm tài liệu chính thức của Expo.</p>

<table>
<thead><tr><th>Chương trong MMA301</th><th>Buổi FLM</th><th>CLO tương ứng</th><th>Nguồn Coursera &amp; tài liệu chính</th><th>Cột mốc quan trọng</th></tr></thead>
<tbody>
<tr><td><strong>Ch 1: Nền tảng RN &amp; styling</strong></td><td>Buổi 1–12</td><td>CLO1–CLO5</td><td>Coursera: React Native + Expo Docs</td><td>Cài Expo Go, Virtual DOM, Core Components, StyleSheet, Flexbox, styled-components</td></tr>
<tr><td><strong>Ch 2: Điều hướng &amp; nhập liệu</strong></td><td>Buổi 9, 16–17</td><td>CLO4</td><td>Coursera: React Native + React Navigation Docs</td><td>Stack/Tab/Drawer, navigator lồng nhau, TextInput, bàn phím, Formik + Yup</td></tr>
<tr><td><strong>Ch 3: State &amp; danh sách</strong></td><td>Buổi 13–15, 18–25</td><td>CLO6, CLO7</td><td>Coursera: React Native + Redux Toolkit Docs</td><td>useState/useReducer, Context, Redux Toolkit, FlatList/SectionList, kéo làm mới · <strong>Assignment 1 &amp; PT1</strong></td></tr>
<tr><td><strong>Ch 4: Lưu trữ &amp; thông báo</strong></td><td>Buổi 18, 31–41</td><td>CLO9, CLO11, CLO12</td><td>Coursera: Mobile App Notifications, Databases, &amp; Publishing + Firebase Docs</td><td>AsyncStorage, SQLite CRUD, REST/MockAPI, Firebase, thông báo cục bộ &amp; push qua FCM (Firebase Cloud Messaging — dịch vụ thông báo đẩy Firebase)</td></tr>
<tr><td><strong>Ch 5: Gemini AI, debug &amp; phát hành</strong></td><td>Buổi 26–30, 42–48</td><td>CLO3, CLO4, CLO8, CLO10, CLO13</td><td>Expo Docs + Google AI Studio (Gemini)</td><td>React DevTools, debug lỗi, build APK &amp; OTA (Over-The-Air — cập nhật mã JS qua mạng không cần nộp lại lên store) với EAS, Gemini AI, bản đồ &amp; chọn ảnh · <strong>Assignment 2 &amp; PT2</strong></td></tr>
<tr><td><strong>Ch 6: Project, vấn đáp &amp; ôn thi</strong></td><td>Buổi 49–60</td><td>Toàn bộ CLO1–CLO13</td><td>Phòng thi trên web + kho mã Project của bạn</td><td>Giải đề PE 85 phút, ôn 50 câu FE theo CLO, <strong>Bảo vệ Final Project Defense (Buổi 55–60)</strong></td></tr>
</tbody>
</table>

<h4>Cấu trúc 5 đầu điểm và 3 điều kiện cứng để qua môn</h4>
<p>Đừng học theo cảm tính — hãy nhìn thẳng vào bảng trọng số và các "cổng chặn" có thể làm rớt môn dù điểm trung bình cao:</p>

<table>
<thead><tr><th>Đầu điểm</th><th>Trọng số</th><th>Hình thức &amp; thời điểm (FLM)</th><th>Cổng chặn / luật quan trọng</th></tr></thead>
<tbody>
<tr><td><strong>Assignment (×2)</strong></td><td>10%</td><td>Trong kỳ (A1 phủ CLO1–7; A2 phủ CLO1–13)</td><td>Được dùng AI hỗ trợ, <strong>phải lưu đầy đủ prompt làm bằng chứng</strong> và hiểu/sửa được mã</td></tr>
<tr><td><strong>Progress Test (×2)</strong></td><td>10%</td><td>20–40 phút/lần, 15–30 câu trắc nghiệm hoặc tự luận (PT1: CLO1–7; PT2: CLO8–13)</td><td>Thi ngay sau buổi kết thúc từng nửa giáo trình</td></tr>
<tr><td><strong>Practical Exam (PE)</strong></td><td>20%</td><td>Thi trong kỳ (on-going), <strong>85 phút</strong>, ưu tiên chấm bằng script; 90% danh sách chức năng cố định + 10% tính năng AI tự sáng tạo</td><td>Được dùng AI có lưu prompt; rất gắt về tên trường, khoảng đóng, quy đổi đơn vị, đồng bộ AsyncStorage</td></tr>
<tr><td><strong>Project + Bảo vệ</strong></td><td>20%</td><td>Cá nhân hoặc nhóm; 80% chức năng không-AI + 20% tích hợp AI hợp nghiệp vụ; bảo vệ trực tiếp Buổi 55–60</td><td>Phải demo trực tiếp và giải thích/sửa nhanh theo yêu cầu giảng viên</td></tr>
<tr><td><strong>Final Exam (FE)</strong></td><td>40%</td><td><strong>60 phút, 50 câu trắc nghiệm</strong> phủ toàn bộ CLO; hơn 70% câu mới mỗi kỳ</td><td><strong>Bắt buộc FE &gt;= 4,0</strong> VÀ điểm trung bình &gt;= 5,0 VÀ điểm danh &gt;= 80%</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình cày Project với PE điểm cao ngất, Final Exam làm qua loa cũng đậu."</strong> Đây là lý do rớt môn phổ biến nhất ở MMA301. Dù Project được 9,0 và PE được 8,5, chỉ cần Final Exam dính <strong>3,8</strong> là cổng cứng (<code>FE &lt; 4,0</code>) lập tức đánh rớt cả môn. Tương tự, nghỉ quá 20% trong 60 buổi (vắng quá 12 buổi) sẽ bị cấm thi Final Exam bất kể bạn code giỏi cỡ nào.</p></div>

<p>Để thấy rõ bằng con số thật thay vì đọc suông, hãy chạy thử hàm kiểm tra điều kiện qua môn MMA301 viết bằng JavaScript thuần trong Node:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d0-7-bat-dau-tai-day/studyLogic.mjs (trích đoạn hàm tính điểm)</span>
<span class="tok-keyword">export const</span> MMA301_WEIGHTS = {
  assignment: 0.1,
  progressTest: 0.1,
  practicalExam: 0.2,
  project: 0.2,
  finalExam: 0.4,
};

<span class="tok-keyword">export function</span> evaluateMma301Status(record) {
  <span class="tok-keyword">const</span> bannedFromFinal = record.attendancePct &lt; 80;
  <span class="tok-keyword">const</span> effectiveFinalExam = bannedFromFinal ? 0 : record.finalExam;

  <span class="tok-keyword">const</span> weightedAverage =
    record.assignment * MMA301_WEIGHTS.assignment +
    record.progressTest * MMA301_WEIGHTS.progressTest +
    record.practicalExam * MMA301_WEIGHTS.practicalExam +
    record.project * MMA301_WEIGHTS.project +
    effectiveFinalExam * MMA301_WEIGHTS.finalExam;

  <span class="tok-keyword">const</span> average = Number(weightedAverage.toFixed(2));
  <span class="tok-keyword">const</span> reasons = [];

  <span class="tok-keyword">if</span> (bannedFromFinal) {
    reasons.push(<span class="tok-string">&#96;Attendance &#36;{record.attendancePct}% &lt; 80% (banned from Final Exam, FE = 0)&#96;</span>);
  } <span class="tok-keyword">else if</span> (effectiveFinalExam &lt; 4) {
    reasons.push(<span class="tok-string">&#96;Final Exam &#36;{effectiveFinalExam} &lt; 4.0 (hard gate failed)&#96;</span>);
  }
  <span class="tok-keyword">if</span> (average &lt; 5) {
    reasons.push(<span class="tok-string">&#96;Weighted average &#36;{average} &lt; 5.0&#96;</span>);
  }

  <span class="tok-keyword">return</span> { student: record.student, average, passed: reasons.length === 0, reasons };
}</code></pre>

<p>Chạy lệnh <code>node chay/mma301-d0-7-bat-dau-tai-day/01-tinh-diem-qua-mon.mjs</code> và quan sát kết quả chạy thật:</p>

<div class="out">=== KIEM TRA DIEU KIEN QUA MON MMA301 (FLM) ===
SV-01 (Can bang) -&gt; TB: 7.45 | Ket qua: PASS
SV-02 (Project cao, bo ly thuyet) -&gt; TB: 6.57 | Ket qua: FAIL
  Ly do: Final Exam 3.8 &lt; 4.0 (hard gate failed)
SV-03 (Code gioi, vang 25%) -&gt; TB: 5.35 | Ket qua: FAIL
  Ly do: Attendance 75% &lt; 80% (banned from Final Exam, FE = 0)
SV-04 (Vua du qua) -&gt; TB: 5.05 | Ket qua: PASS</div>

<p>Hãy nhìn <code>SV-02</code> (trung bình <strong>6,57</strong> vẫn <strong>FAIL</strong> vì <code>FE &lt; 4,0</code>) và <code>SV-03</code> (bị cấm thi Final Exam nên điểm FE hiệu lực bằng <code>0</code>; dù điểm quá trình cao kéo trung bình lên <strong>5,35</strong> vẫn trên 5,0 nhưng kết quả vẫn là <strong>FAIL</strong>). Một bài học đắt giá ngay buổi 1: học đều lý thuyết + thực hành và giữ điểm danh trên 80%.</p>

<h4>Quy định dùng AI: được dùng, nhưng phải lưu prompt và làm chủ mã nguồn</h4>
<p>FLM ghi rõ các công cụ được phép sử dụng gồm <strong>ChatGPT, Gemini và V0 by Vercel</strong> — nhưng kèm hai điều kiện bắt buộc: (1) bạn phải <strong>lưu đầy đủ toàn bộ prompt (câu lệnh hỏi AI)</strong> làm bằng chứng để nộp hoặc trình giảng viên khi yêu cầu; (2) bạn phải <strong>hiểu rõ từng dòng mã và tự sửa được tại chỗ</strong> khi giảng viên đặt câu hỏi hoặc yêu cầu chỉnh nhẹ. Hãy tạo sẵn một tệp <code>prompts-log.md</code> ngay trong thư mục dự án từ hôm nay:</p>

<pre><code class="language-text"># prompts-log.md (dat ngay trong thu muc Assignment / PE / Project cua ban)
[2026-12-07 20:15] Cong cu: Gemini
Tac vu: Viet ham JS thuan quy doi so ngay bao quan thanh chuoi "X week(s) Y day(s)"
Prompt: "Write a pure ES module function formatDays(days) in JavaScript that returns..."
Phan tu kiem va chinh sua: Bo sung ca bien so it/so nhieu (1 week vs 2 weeks),
chay test voi Node cho cac gia tri 5, 7, 10, 14, 0 ngay truoc khi import vao DetailScreen.js.</code></pre>

<h4>Luyện đề thật sớm tại Phòng thi trên web</h4>
<p>Ngay trên hệ thống này đã có sẵn <a href="/exam?course=MMA301">Phòng thi MMA301</a> chứa bộ đề Final Exam thật các kỳ trước (FE1–FE8, 50 câu / 60 phút) và bộ đề Practical Exam thật (PE1–PE6: Land Manager, Jewelry Shop, Origami Model Catalog, Fruit Catalog, Football Player Catalog, Handbag Shop). Đừng đợi sát tuần thi mới mở: cứ học xong Chương 3 là bạn có thể luyện mỗi tuần 1 đề FE để khoanh vùng CLO yếu, rồi sang Chương 6 (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-3-giai-de-pe">Bài 6.3</a> và <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-4-on-fe">Bài 6.4</a>) tăng tốc làm đề trong 85 phút.</p>

<h3>8. Thấy được và tự tay chạy ngay ngày đầu: logic JS thuần và màn hình Expo thật</h3>
<p>Học lý thuyết suông sẽ quên rất nhanh. Trong suốt môn MMA301, chúng ta luôn tập một thói quen rất chuyên nghiệp: tách <strong>phần logic JavaScript thuần</strong> (chạy kiểm tra bằng Node chỉ mất 1 giây) ra khỏi <strong>phần giao diện React Native</strong> (chạy nhìn thấy trực tiếp trên điện thoại bằng Expo Go hoặc máy ảo emulator).</p>

<h4>Bước A — Tự tay chạy thử logic khuôn đề PE bằng Node ngay bây giờ</h4>
<p>Hầu hết đề PE gần đây của MMA301 đều xoay quanh hai bài toán logic rất quen thuộc: quy đổi đơn vị thời gian ở màn <strong>Detail</strong>, và lọc nhiều điều kiện + sắp xếp hai khoá khi hoà ở màn <strong>Explore</strong>. Bạn sẽ thấy 100% đoạn xử lý này chính là JavaScript ES6 bạn đã học từ FER202:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d0-7-bat-dau-tai-day/02-kiem-thu-khuon-pe.mjs</span>
<span class="tok-keyword">import</span> { formatMinutesToHours, selectExploreItems } <span class="tok-keyword">from</span> <span class="tok-string">&#39;./studyLogic.mjs&#39;</span>;

<span class="tok-keyword">const</span> sampleCafes = [
  { id: <span class="tok-string">&#39;c1&#39;</span>, name: <span class="tok-string">&#39;Binh Minh Coffee&#39;</span>, district: <span class="tok-string">&#39;Thu Duc&#39;</span>, openMinutes: 90, ratingPercent: 85, tags: [<span class="tok-string">&#39;WiFi&#39;</span>, <span class="tok-string">&#39;Socket&#39;</span>] },
  { id: <span class="tok-string">&#39;c2&#39;</span>, name: <span class="tok-string">&#39;An Nhien Study&#39;</span>, district: <span class="tok-string">&#39;Thu Duc&#39;</span>, openMinutes: 120, ratingPercent: 85, tags: [<span class="tok-string">&#39;Quiet&#39;</span>, <span class="tok-string">&#39;Socket&#39;</span>] },
  { id: <span class="tok-string">&#39;c3&#39;</span>, name: <span class="tok-string">&#39;Saigon Central&#39;</span>, district: <span class="tok-string">&#39;District 1&#39;</span>, openMinutes: 180, ratingPercent: 92, tags: [<span class="tok-string">&#39;WiFi&#39;</span>] },
  { id: <span class="tok-string">&#39;c4&#39;</span>, name: <span class="tok-string">&#39;Goc Nho Cafe&#39;</span>, district: <span class="tok-string">&#39;Binh Thanh&#39;</span>, openMinutes: 45, ratingPercent: 78, tags: [<span class="tok-string">&#39;Outdoor&#39;</span>, <span class="tok-string">&#39;Smoking&#39;</span>] },
  { id: <span class="tok-string">&#39;c5&#39;</span>, name: <span class="tok-string">&#39;Moc Tra Studio&#39;</span>, district: <span class="tok-string">&#39;Binh Thanh&#39;</span>, openMinutes: 60, ratingPercent: 80, tags: [<span class="tok-string">&#39;Quiet&#39;</span>, <span class="tok-string">&#39;WiFi&#39;</span>] },
  { id: <span class="tok-string">&#39;c6&#39;</span>, name: <span class="tok-string">&#39;Nang Som Lounge&#39;</span>, district: <span class="tok-string">&#39;Thu Duc&#39;</span>, openMinutes: 360, ratingPercent: 90, tags: [<span class="tok-string">&#39;WiFi&#39;</span>, <span class="tok-string">&#39;Socket&#39;</span>] },
];

console.log(<span class="tok-string">&#39;=== 1) QUY DOI DON VI THOI GIAN (KHUON MAN DETAIL PE) ===&#39;</span>);
<span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> mins <span class="tok-keyword">of</span> [45, 60, 90, 125]) {
  console.log(<span class="tok-string">&#96;&#36;{mins} phut -&gt; &#36;{formatMinutesToHours(mins)}&#96;</span>);
}

console.log(<span class="tok-string">&#39;&#92;n=== 2) LOC NHIEU DIEU KIEN + SAP 2 KHOA (KHUON MAN EXPLORE PE) ===&#39;</span>);
<span class="tok-keyword">const</span> filtered = selectExploreItems(sampleCafes, {
  excludeDistrict: <span class="tok-string">&#39;District 1&#39;</span>,
  minMinutes: 60,
  maxMinutes: 360,
  excludeTag: <span class="tok-string">&#39;Smoking&#39;</span>,
});

<span class="tok-keyword">for</span> (<span class="tok-keyword">const</span> item <span class="tok-keyword">of</span> filtered) {
  console.log(<span class="tok-string">&#96;&#36;{item.name} | &#36;{item.district} | &#36;{item.ratingPercent}% | &#36;{formatMinutesToHours(item.openMinutes)}&#96;</span>);
}
console.log(<span class="tok-string">&#96;Tong so quan dat dieu kien: &#36;{filtered.length}/&#36;{sampleCafes.length}&#96;</span>);</code></pre>

<div class="out">=== 1) QUY DOI DON VI THOI GIAN (KHUON MAN DETAIL PE) ===
45 phut -&gt; 45 minutes
60 phut -&gt; 1 hour
90 phut -&gt; 1 hour 30 minutes
125 phut -&gt; 2 hours 5 minutes

=== 2) LOC NHIEU DIEU KIEN + SAP 2 KHOA (KHUON MAN EXPLORE PE) ===
Moc Tra Studio | Binh Thanh | 80% | 1 hour
Binh Minh Coffee | Thu Duc | 85% | 1 hour 30 minutes
An Nhien Study | Thu Duc | 85% | 2 hours
Nang Som Lounge | Thu Duc | 90% | 6 hours
Tong so quan dat dieu kien: 4/6</div>

<p>Để ý hai chi tiết nhỏ rất hay quyết định ăn trọn điểm PE: (1) hai mốc biên <code>60</code> và <code>360</code> đều được giữ lại vì đề yêu cầu <strong>khoảng đóng</strong> (<code>&gt;=</code> và <code>&lt;=</code>); (2) <code>Binh Minh Coffee</code> và <code>An Nhien Study</code> bằng điểm nhau ở <code>85%</code> nên khoá phụ (tên giảm dần Z → A) đẩy <code>Binh Minh Coffee</code> lên trước <code>An Nhien Study</code>.</p>

<h4>Bước B — Chạy một màn hình React Native hoàn chỉnh trên điện thoại bằng Expo Go</h4>
<p>Trên máy tính của bạn (đã cài Node 22 LTS và điện thoại đã tải sẵn app <strong>Expo Go</strong>), bạn khởi tạo và bật dự án bằng đúng ba lệnh sau:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tao du an Expo moi (xem phien ban SDK cu the trong package.json cua ban)</span>
npx create-expo-app@latest mma301-starter --template blank
cd mma301-starter

<span class="tok-comment"># 2. Cai thu vien Safe Area da nen tang (ho tro chuan ca iOS lan Android)</span>
npx expo install react-native-safe-area-context

<span class="tok-comment"># 3. Khoi chay Metro bundler va hien ma QR</span>
npx expo start
<span class="tok-comment"># Quet ma QR bang app Expo Go (Android) hoac Camera (iOS) tren cung mang Wi-Fi</span></code></pre>

<p>Vì mẫu <code>--template blank</code> dùng tệp <code>App.js</code> ở thư mục gốc và chưa có sẵn thư mục <code>app/</code>, bạn nối hai tệp vào dự án Expo theo đúng 3 bước sau:</p>
<ol>
<li>Chép <code>chay/mma301-d0-7-bat-dau-tai-day/studyLogic.mjs</code> vào <code>mma301-starter/studyLogic.mjs</code>.</li>
<li>Tạo thư mục <code>app/</code> rồi chép <code>chay/mma301-d0-7-bat-dau-tai-day/app/StudyDashboardScreen.js</code> vào <code>mma301-starter/app/StudyDashboardScreen.js</code>.</li>
<li>Thay toàn bộ nội dung <code>mma301-starter/App.js</code> bằng đúng một dòng: <code>export { default } from &#39;./app/StudyDashboardScreen&#39;;</code>.</li>
</ol>
<p>Dưới đây là toàn bộ tệp <code>StudyDashboardScreen.js</code> — hãy chú ý màn hình di động gọi <strong>đúng y hệt</strong> hàm <code>evaluateMma301Status</code> bạn vừa kiểm chứng bằng Node:</p>

<pre><code class="language-jsx"><span class="tok-comment">// chay/mma301-d0-7-bat-dau-tai-day/app/StudyDashboardScreen.js</span>
<span class="tok-keyword">import</span> React, { useState } <span class="tok-keyword">from</span> <span class="tok-string">&#39;react&#39;</span>;
<span class="tok-keyword">import</span> { Pressable, ScrollView, StyleSheet, Text, View } <span class="tok-keyword">from</span> <span class="tok-string">&#39;react-native&#39;</span>;
<span class="tok-keyword">import</span> { SafeAreaProvider, SafeAreaView } <span class="tok-keyword">from</span> <span class="tok-string">&#39;react-native-safe-area-context&#39;</span>;
<span class="tok-keyword">import</span> { evaluateMma301Status } <span class="tok-keyword">from</span> <span class="tok-string">&#39;../studyLogic.mjs&#39;</span>;

<span class="tok-keyword">const</span> INITIAL_RECORD = {
  student: <span class="tok-string">&#39;SE180001 - Cuong&#39;</span>,
  attendancePct: 90,
  assignment: 8.0,
  progressTest: 7.5,
  practicalExam: 8.0,
  project: 8.5,
  finalExam: 6.0,
};

<span class="tok-keyword">export default function</span> StudyDashboardScreen() {
  <span class="tok-keyword">const</span> [finalExam, setFinalExam] = useState(INITIAL_RECORD.finalExam);

  <span class="tok-keyword">const</span> status = evaluateMma301Status({ ...INITIAL_RECORD, finalExam });

  <span class="tok-keyword">const</span> adjustFinalExam = (delta) =&gt; {
    setFinalExam((prev) =&gt; Math.max(0, Math.min(10, Number((prev + delta).toFixed(1)))));
  };

  <span class="tok-keyword">return</span> (
    &lt;SafeAreaProvider&gt;
      &lt;SafeAreaView style&#61;{styles.screen}&gt;
        &lt;ScrollView contentContainerStyle={styles.content}&gt;
          &lt;Text style&#61;{styles.eyebrow}&gt;MMA301 · STUDY TRACKER&lt;/Text&gt;
          &lt;Text style&#61;{styles.heading}&gt;Theo doi dieu kien qua mon&lt;/Text&gt;

          &lt;View style&#61;{styles.card}&gt;
            &lt;Text style&#61;{styles.label}&gt;Diem Final Exam du kien (40%, cong ≥ 4.0)&lt;/Text&gt;
            &lt;Text style&#61;{styles.bigScore}&gt;{finalExam.toFixed(1)}&lt;/Text&gt;

            &lt;View style&#61;{styles.row}&gt;
              &lt;Pressable style&#61;{styles.btn} onPress={() =&gt; adjustFinalExam(-0.5)}&gt;
                &lt;Text style&#61;{styles.btnText}&gt;- 0.5&lt;/Text&gt;
              &lt;/Pressable&gt;
              &lt;Pressable style&#61;{styles.btn} onPress={() =&gt; adjustFinalExam(0.5)}&gt;
                &lt;Text style&#61;{styles.btnText}&gt;+ 0.5&lt;/Text&gt;
              &lt;/Pressable&gt;
            &lt;/View&gt;
          &lt;/View&gt;

          &lt;View style&#61;{[styles.badge, status.passed ? styles.passBg : styles.failBg]}&gt;
            &lt;Text style&#61;{styles.badgeTitle}&gt;
              Trung binh: {status.average} · {status.passed ? <span class="tok-string">&#39;DAT (PASS)&#39;</span> : <span class="tok-string">&#39;CHUA DAT (FAIL)&#39;</span>}
            &lt;/Text&gt;
            {status.reasons.map((reason) =&gt; (
              &lt;Text key={reason} style&#61;{styles.reasonText}&gt;- {reason}&lt;/Text&gt;
            ))}
          &lt;/View&gt;
        &lt;/ScrollView&gt;
      &lt;/SafeAreaView&gt;
    &lt;/SafeAreaProvider&gt;
  );
}

<span class="tok-keyword">const</span> styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: <span class="tok-string">&#39;#f8fafc&#39;</span> },
  content: { padding: 20, gap: 16 },
  eyebrow: { fontSize: 12, fontWeight: <span class="tok-string">&#39;700&#39;</span>, color: <span class="tok-string">&#39;#0369a1&#39;</span> },
  heading: { fontSize: 22, fontWeight: <span class="tok-string">&#39;700&#39;</span>, color: <span class="tok-string">&#39;#0f172a&#39;</span> },
  card: { backgroundColor: <span class="tok-string">&#39;#ffffff&#39;</span>, padding: 16, borderRadius: 12, gap: 10 },
  label: { fontSize: 14, color: <span class="tok-string">&#39;#475569&#39;</span> },
  bigScore: { fontSize: 36, fontWeight: <span class="tok-string">&#39;700&#39;</span>, color: <span class="tok-string">&#39;#0f172a&#39;</span> },
  row: { flexDirection: <span class="tok-string">&#39;row&#39;</span>, gap: 12 },
  btn: { flex: 1, backgroundColor: <span class="tok-string">&#39;#0284c7&#39;</span>, paddingVertical: 12, borderRadius: 8, alignItems: <span class="tok-string">&#39;center&#39;</span> },
  btnText: { color: <span class="tok-string">&#39;#ffffff&#39;</span>, fontWeight: <span class="tok-string">&#39;700&#39;</span>, fontSize: 16 },
  badge: { padding: 16, borderRadius: 12, gap: 6 },
  passBg: { backgroundColor: <span class="tok-string">&#39;#dcfce7&#39;</span> },
  failBg: { backgroundColor: <span class="tok-string">&#39;#fee2e2&#39;</span> },
  badgeTitle: { fontSize: 16, fontWeight: <span class="tok-string">&#39;700&#39;</span>, color: <span class="tok-string">&#39;#0f172a&#39;</span> },
  reasonText: { fontSize: 14, color: <span class="tok-string">&#39;#991b1b&#39;</span> },
});</code></pre>

<p><strong>Những gì bạn sẽ nhìn thấy trên màn hình điện thoại (từ trên xuống dưới):</strong></p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Vùng an toàn phía trên</span><span class="lz-v">Nhãn xanh in hoa <code>MMA301 · STUDY TRACKER</code> và tiêu đề đậm nằm gọn dưới tai thỏ / thanh trạng thái trên <strong>cả iOS lẫn Android</strong> nhờ <code>SafeAreaProvider</code> + <code>SafeAreaView</code> từ <code>react-native-safe-area-context</code>. (<code>SafeAreaView</code> gốc lấy từ <code>&#39;react-native&#39;</code> chỉ đệm trên iOS — trên Android sẽ bị đè dưới thanh trạng thái — và đã ngừng khuyên dùng ở React Native mới, nên dự án Expo thực tế luôn dùng <code>react-native-safe-area-context</code>.)</span></div>
<div class="lz-layer"><span class="lz-k">Thẻ trắng chỉnh điểm FE</span><span class="lz-v">Con số lớn <code>6.0</code> nổi bật, ngay bên dưới là hai nút xanh <code>- 0.5</code> và <code>+ 0.5</code> nằm ngang cạnh nhau nhờ <code>flexDirection: &#39;row&#39;</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Hộp trạng thái phản hồi tức thì</span><span class="lz-v">Mặc định hiện nền xanh lá nhạt <code>Trung binh: 7.25 · DAT (PASS)</code>. Chạm nút <code>- 0.5</code> năm lần để điểm FE tụt xuống <code>3.5</code>: hộp lập tức đổi sang nền đỏ nhạt và báo rớt cổng FE dù trung bình vẫn là <code>6.25</code>.</span></div>
</div>

<h3>9. Dự án xuyên suốt cả khoá: chọn một đề tài và nuôi lớn qua 6 chương</h3>
<p>Cách học nhanh nhớ nhất — đồng thời chuẩn bị sẵn cả tay nghề thi PE 85 phút lẫn sản phẩm nộp Project 20% — là xây dựng <strong>MỘT ứng dụng Expo xuyên suốt cả 6 chương</strong>. Cuối mỗi chương đều có bài Lab kết hợp <code>🛠 Mốc dự án</code> để bạn đắp thêm một tầng mới lên đúng đề tài bạn chọn hôm nay:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Mốc 1</span><span class="lz-t">Thẻ giao diện &amp; theme</span><span class="lz-d">Core component, bố cục Flexbox, thẻ hiển thị sản phẩm/mục gọn gàng (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-9-lab">Lab 1.9</a>).</span></div>
<div class="lz-step"><span class="lz-k">Mốc 2</span><span class="lz-t">3 Tab + Detail + Form</span><span class="lz-d">3 tab dưới Home / Favorite / Explore, màn Detail dạng Stack và form nhập liệu có kiểm tra lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 3</span><span class="lz-t">State &amp; FlatList (A1)</span><span class="lz-d">Quản lý state bằng hooks/Redux, FlatList lọc + sắp xếp 2 khoá, kéo làm mới (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-8-lab">Lab 3.8</a>).</span></div>
<div class="lz-step"><span class="lz-k">Mốc 4</span><span class="lz-t">API + Lưu trữ + Push</span><span class="lz-d">Tải dữ liệu thật từ MockAPI.io, lưu yêu thích bằng AsyncStorage có hộp thoại xác nhận, SQLite/Firebase &amp; thông báo.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 5</span><span class="lz-t">Gemini AI + APK (A2)</span><span class="lz-d">Tích hợp 1 tính năng Gemini AI hợp nghiệp vụ, soi hiệu năng &amp; debug, cấu hình build APK bằng EAS (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d5-8-lab">Lab 5.8</a>).</span></div>
<div class="lz-step"><span class="lz-k">Mốc 6</span><span class="lz-t">Thi thử PE &amp; Bảo vệ</span><span class="lz-d">Chạy đề PE mô phỏng 85 phút, hoàn thiện log prompt AI, README, video dự phòng và kịch bản vấn đáp (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-6-lab">Lab 6.6</a>).</span></div>
</div>

<h4>6 đề tài gợi ý chuẩn khuôn đề PE + Project cuối khoá</h4>
<p>Mỗi đề tài dưới đây đều thiết kế khớp sẵn cấu trúc đề thi PE và tiêu chí Project: <strong>danh sách lấy từ MockAPI.io</strong> (lọc + sắp xếp), <strong>màn Detail</strong> (quy đổi đơn vị + badge/tag màu), <strong>danh sách yêu thích lưu AsyncStorage</strong> (xác nhận khi xoá 1 hoặc xoá hết), <strong>màn Explore</strong> (lọc nhiều điều kiện + sắp 2 khoá) và <strong>một tính năng Gemini AI</strong> phục vụ 10% điểm PE và 20% điểm Project:</p>

<table>
<thead><tr><th>#</th><th>Đề tài gợi ý</th><th>Danh sách MockAPI &amp; lọc</th><th>Màn Detail (quy đổi đơn vị &amp; badge)</th><th>Favorite + Explore</th><th>Tính năng Gemini AI</th></tr></thead>
<tbody>
<tr><td><strong>1</strong></td><td><strong>Sổ tay Quán Cà phê Học bài (Study Café Catalog)</strong></td><td>Danh sách quán lọc theo quận, sắp theo điểm đánh giá</td><td>Quy đổi thời gian mở/ngồi học từ phút sang giờ + phút; badge Wi-Fi, ổ cắm, yên tĩnh</td><td>Lưu quán ruột; Explore lọc khung giờ + loại tag ồn/hút thuốc</td><td>Gợi ý 2 quán hợp nhất trong danh mục theo tâm trạng, số người và ngân sách</td></tr>
<tr><td><strong>2</strong></td><td><strong>Cẩm nang Cây cảnh Trong nhà (Indoor Plant Guide)</strong></td><td>Danh sách cây lọc theo mức ánh sáng, sắp theo độ dễ chăm</td><td>Quy đổi chu kỳ tưới từ ngày sang <code>X week(s) Y day(s)</code>; badge an toàn thú cưng, lọc khí</td><td>Lưu cây đang trồng; Explore loại cây có độc và lọc chu kỳ tưới trong khoảng</td><td>Chẩn đoán lá vàng/rũ từ mô tả người dùng và tạo lịch chăm sóc theo tuần</td></tr>
<tr><td><strong>3</strong></td><td><strong>Khám phá Món ăn Sinh viên (Campus Meal Explorer)</strong></td><td>Danh sách món lọc theo vùng/loại món, sắp theo thời gian nấu</td><td>Quy đổi thời gian nấu từ phút sang giờ + phút; badge cay, chay, tiết kiệm</td><td>Lưu món hay nấu; Explore lọc khoảng thời gian nấu và loại món gây dị ứng</td><td>Lập thực đơn 3 ngày kèm danh sách đi chợ trong ngân sách mỗi ngày</td></tr>
<tr><td><strong>4</strong></td><td><strong>Kho Bài tập Tại nhà (Home Workout Catalog)</strong></td><td>Danh sách bài tập lọc theo nhóm cơ, sắp theo cường độ</td><td>Quy đổi thời lượng tập phút → giờ + phút; badge không dụng cụ, người mới/nâng cao</td><td>Lưu lộ trình tập; Explore lọc khoảng thời lượng và loại bài tác động mạnh</td><td>Dựng lịch tập 7 ngày cân bằng ngày nghỉ theo quỹ phút rảnh mỗi ngày</td></tr>
<tr><td><strong>5</strong></td><td><strong>Sổ tay Sách Công nghệ (Tech Book Tracker)</strong></td><td>Danh sách sách lọc theo mảng (JS, Backend, Mobile), sắp theo điểm</td><td>Quy đổi thời gian đọc ước tính từ ngày sang tuần + ngày; badge cấp độ</td><td>Lưu danh sách muốn đọc; Explore lọc khoảng ngày đọc và loại sách đã đọc xong</td><td>Tóm tắt ý cốt lõi và gợi ý cuốn tiếp theo dựa trên các sách bạn đã thích</td></tr>
<tr><td><strong>6</strong></td><td><strong>Điểm đến Cuối tuần (Weekend Trip Explorer)</strong></td><td>Danh sách địa điểm lọc theo khu vực, sắp theo khoảng cách/điểm</td><td>Quy đổi thời gian di chuyển phút → giờ + phút; badge biển, núi, đi xe máy được</td><td>Lưu điểm muốn đi; Explore lọc khoảng thời gian đi và loại điểm mùa mưa</td><td>Lên lịch trình gợi ý 2 ngày 1 đêm kèm dự trù chi phí sinh viên</td></tr>
</tbody>
</table>

<div class="callout ok"><strong>Ô tự chọn đề tài riêng:</strong> Bạn đã có sẵn ý tưởng của riêng mình (ví dụ app di động đi kèm đề tài WDP301/SWP391, danh mục chăm sóc thú cưng, hay bộ thẻ từ vựng)? Bạn hoàn toàn được tự chọn đề tài — chỉ cần kiểm qua 5 tiêu chí phạm vi để không quá nhỏ cũng không quá phình to: (1) có 3–5 màn hình với Bottom Tabs + Stack Detail, (2) có tài nguyên JSON tối thiểu 10 mục trên MockAPI.io, (3) có một trường số để quy đổi đơn vị + một mảng tag/badge, (4) có lưu bền cục bộ bằng AsyncStorage/SQLite, và (5) có một tính năng Gemini AI giải quyết nhu cầu thật thay vì gắn khung chat cho có. Bạn có thể tham khảo thêm ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-ngan-hang-de-tai">Bài 0.5</a> và chuẩn bảo vệ ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-5-du-an-cuoi-khoa">Bài 6.5</a>.<br><strong>Hành động ngay hôm nay:</strong> <em>Hãy đăng ký đề tài dự án cuối khoá của bạn</em> (ghi rõ tên đề tài + 1 câu mô tả tính năng Gemini AI vào sổ học tập của bạn trước khi bước sang Chương 1).</div>

<h3>10. Góc kẻ xấu và thói quen an toàn ngay từ ngày đầu</h3>
<p>Trước khi viết dòng gọi API đầu tiên trên di động, hãy đổi một thói quen tư duy quan trọng: <strong>ứng dụng di động nằm trên máy của người dùng, nghĩa là nằm ngoài vùng kiểm soát của bạn</strong>. Khác với mã backend nằm kín trên máy chủ VPS, bất kỳ ai tải tệp <code>.apk</code> Android đều có thể giải nén và đọc các chuỗi JavaScript đóng gói bên trong.</p>
<ul>
<li><strong>Không bao giờ nhúng cứng khoá API bí mật (như Gemini API key trả phí) vào app phát hành.</strong> Khi học cục bộ bạn có thể thử nghiệm bằng biến môi trường không đưa lên Git, nhưng khi làm sản phẩm thật, ứng dụng di động phải gọi qua <em>backend proxy của chính bạn</em> (Node.js/Express), nơi giữ khoá bí mật an toàn.</li>
<li><strong>Không bao giờ lưu token đăng nhập hay mật khẩu trong <code>AsyncStorage</code> thường.</strong> AsyncStorage lưu chuỗi không mã hoá — hợp để lưu danh sách ID yêu thích hoặc chế độ sáng/tối, nhưng không an toàn cho dữ liệu nhạy cảm. Hãy dùng kho mã hoá của hệ điều hành như <code>expo-secure-store</code> (xem sâu hơn ở <a href="/courses/react-native/learn?lessonSlug=rn-5-2-securestore">/courses/react-native Bài 5.2</a>).</li>
<li><strong>Không để Firebase Security Rules ở chế độ mở công khai.</strong> Để mở quy tắc truy cập (test mode) quá hạn là nguyên nhân kinh điển khiến nhiều ứng dụng di động làm lộ toàn bộ dữ liệu người dùng; Chương 4 sẽ hướng dẫn khoá rules đúng cách.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chép mã do AI sinh ra mà không kiểm thử ca biên và không hiểu luồng chạy.</strong> Không cần hacker tấn công, app vẫn tự "sập" ngay trước hội đồng bảo vệ nếu bạn dán mã AI sinh mà không hiểu <code>useFocusEffect</code> (hook của React Navigation chạy lại mỗi khi người dùng quay về màn hình), <code>keyExtractor</code> (hàm của <code>FlatList</code> trả về khoá duy nhất cho từng mục danh sách) hay ca biên khi đọc <code>AsyncStorage</code> rỗng. Chẳng hạn, ở lần mở đầu tiên khi chưa có dữ liệu, <code>AsyncStorage.getItem</code> trả về <code>null</code>; trong JavaScript, <code>JSON.parse(null)</code> <em>không hề</em> ném lỗi (nên <code>try/catch</code> không bắt được) mà vẫn trả về <code>null</code> thay vì <code>[]</code>, khiến app sập ngay ở bước gọi <code>.map()</code> nếu thiếu nhánh dự phòng như <code>raw ? JSON.parse(raw) : []</code>. Luôn tách logic thuần ra kiểm thử và lưu log prompt trung thực.</p></div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Ngay cả kiến thức Mục 0 cũng thường xuất hiện trong Progress Test 1, câu lý thuyết Final Exam (CLO1–CLO2) và chiến thuật làm PE. Hãy thử 3 câu dạng đề thi dưới đây:</p>
<ol>
<li><strong>Câu 1 (CLO1):</strong> Một bạn cùng nhóm mới học FER202 nói: <em>"React Native thực chất là chạy trang HTML bên trong một trình duyệt ẩn giống Cordova."</em> Nhận định nào đúng?<br>
A. Đúng — React Native vẽ các thẻ <code>&lt;div&gt;</code> bên trong WebView ẩn.<br>
B. <strong>Sai — React Native ánh xạ component như <code>&lt;View&gt;</code>, <code>&lt;Text&gt;</code> thành các view native thật của hệ điều hành (<code>UIView</code> trên iOS, <code>android.view.View</code> trên Android).</strong><br>
C. Sai — React Native biên dịch JavaScript thành mã bytecode của Dart.<br>
D. Đúng — React Native chỉ chạy được khi điện thoại có cài Chrome.<br>
<em>Giải thích:</em> Vẽ view native thật thay vì bọc WebView là điểm khác biệt kiến trúc cốt lõi giữa React Native và thế hệ hybrid PhoneGap/Cordova.</li>

<li><strong>Câu 2 (CLO1 &amp; Styling):</strong> Bạn chuyển một thanh tiêu đề từ React web (FER202) sang React Native và đặt hai nút bên trong một <code>&lt;View&gt;</code> mà không khai báo <code>flexDirection</code>. Hai nút sẽ xếp thế nào trên điện thoại?<br>
A. Xếp ngang từ trái sang phải (<code>row</code>) giống hệt CSS Flexbox trên web.<br>
B. <strong>Xếp dọc từ trên xuống dưới (<code>column</code>), vì mặc định <code>flexDirection</code> trong React Native là <code>&#39;column&#39;</code>.</strong><br>
C. Chồng đè lên nhau ở góc trái trên cho đến khi thêm <code>display: &#39;flex&#39;</code>.<br>
D. React Native báo lỗi bắt buộc phải khai báo <code>flexDirection</code>.<br>
<em>Giải thích:</em> Màn hình điện thoại cao và hẹp, nên React Native bật sẵn Flexbox với trục chính mặc định là <code>column</code> — đây là câu bẫy rất hay ra trong FE.</li>

<li><strong>Câu 3 (Cách tính điểm &amp; chiến thuật thi):</strong> Một sinh viên đi học đủ 90% số buổi, đạt Assignment 8,5, Progress Test 8,0, PE 9,0, Project 9,0 nhưng Final Exam chỉ được 3,8. Kết quả môn học theo FLM là gì?<br>
A. Đậu, vì trung bình có trọng số cao hơn 5,0.<br>
B. Đậu, vì PE và Project đều trên 8,0.<br>
C. <strong>Rớt, vì Final Exam có cổng bắt buộc phải đạt từ 4,0 trở lên.</strong><br>
D. Được miễn thi Final Exam vì điểm quá trình trên 8,0.<br>
<em>Giải thích:</em> Theo công thức <code>evaluateMma301Status</code> ở mục 7, điểm trung bình có trọng số là <code>8,5×0,1 + 8,0×0,1 + 9,0×0,2 + 9,0×0,2 + 3,8×0,4 = 6,77</code> (trên 5,0), nhưng <code>FE &lt; 4,0</code> vẫn đánh rớt môn tự động.</li>
</ol>
<p><strong>Mẹo ăn điểm PE 85 phút:</strong> 90% số điểm đến từ việc làm chuẩn xác từng chi tiết của danh sách chức năng cố định (tên app và resource MockAPI đúng mã sinh viên, đúng tên trường JSON, khoảng lọc đóng/mở chuẩn, đồng bộ AsyncStorage khi chuyển tab) và 10% là một tính năng AI hợp ngữ cảnh. Nuôi dự án xuyên suốt theo đúng khuôn này giúp bạn vào phòng thi không hề bỡ ngỡ.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Trong một dự án React Native chuyên nghiệp ở công ty, không ai viết dồn cả ứng dụng vào một tệp <code>App.js</code> khổng lồ. Các nhóm thường dùng <strong>TypeScript</strong> để kiểm kiểu dữ liệu API chặt chẽ, chia thư mục theo từng tính năng (feature-based), tách hàm xử lý nghiệp vụ thuần ra khỏi màn hình để chạy kiểm thử tự động bằng Node mà không cần bật máy ảo điện thoại, dùng <strong>Expo + EAS</strong> để build bản cài đặt trên cloud và cập nhật bản vá JS qua mạng (OTA), đồng thời đẩy mọi lệnh gọi AI hay thanh toán qua backend bảo mật. Những thói quen tốt chúng ta rèn từ MMA301 đi thẳng vào quy trình đó.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Vì sao công ty nên chọn React Native thay vì viết riêng Swift và Kotlin, và khi nào em sẽ khuyên không dùng React Native?"</strong><br>
<em>Cách trả lời ngắn gọn:</em> React Native giúp một đội JavaScript/TypeScript phát hành giao diện native thật cho cả iOS và Android nhanh hơn, tận dụng kỹ năng từ đội React web. Em sẽ không chọn React Native cho game 3D nặng hoặc ứng dụng cần can thiệp sâu phần cứng/đồ hoạ thời gian thực mà Swift/Kotlin/C++ xử lý trực tiếp tốt hơn.</li>
<li><strong>"Em đã biết React web rồi, vậy 3 thay đổi lớn nhất khi chuyển sang React Native là gì?"</strong><br>
<em>Cách trả lời ngắn gọn:</em> Thứ nhất, không có DOM/HTML mà dùng component native như <code>View</code>, <code>Text</code>, <code>Image</code>, <code>FlatList</code> và mọi chữ phải nằm trong <code>Text</code>. Thứ hai, styling viết bằng object JS qua <code>StyleSheet</code>, không kế thừa CSS và mặc định <code>flexDirection: &#39;column&#39;</code>. Thứ ba, đặc thù di động: điều hướng Stack/Tab thay cho URL, lưu trữ cục bộ bất đồng bộ, xử lý bàn phím ảo và xin quyền phần cứng.</li>
<li><strong>"React Native và Expo khác nhau chỗ nào?"</strong><br>
<em>Cách trả lời ngắn gọn:</em> React Native là bộ khung lõi giúp viết ứng dụng di động native bằng React và JavaScript. Expo là bộ công cụ và SDK bao quanh React Native giúp khởi tạo dự án nhanh, xem thử ngay trên điện thoại (Expo Go / development build), dùng sẵn các API phần cứng đồng nhất và build/phát hành trên đám mây (EAS).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li><strong>Chạy thật cả hai bản demo Node:</strong> mở terminal tại thư mục khoá học và chạy <code>node chay/mma301-d0-7-bat-dau-tai-day/01-tinh-diem-qua-mon.mjs</code> cùng <code>node chay/mma301-d0-7-bat-dau-tai-day/02-kiem-thu-khuon-pe.mjs</code>. Thử tính nhẩm (hoặc sửa trên một bản sao nháp) điểm <code>finalExam</code> của <code>SV-02</code> từ <code>3.8</code> lên <code>4.0</code> để thấy kết quả đổi từ <code>FAIL</code> sang <code>PASS</code>.</li>
<li><strong>Kiểm tra công cụ trên máy của bạn:</strong> chạy <code>node -v</code> để chắc chắn máy đã có Node.js LTS (khuyên dùng Node 22 LTS) và tải sẵn app <strong>Expo Go</strong> về điện thoại Android hoặc iPhone của bạn.</li>
<li><strong>Xem trước Phòng thi:</strong> mở <a href="/exam?course=MMA301">/exam?course=MMA301</a> và đọc lướt tiêu đề các Task của một đề Practical Exam (ví dụ Fruit Catalog hoặc Origami) để thấy rõ từng chương sắp học gắn trực tiếp với câu thi nào.</li>
<li><strong>Chốt đề tài dự án xuyên suốt:</strong> chọn 1 trong 6 đề tài ở Mục 9 (hoặc tự chọn đề tài đạt đủ 5 tiêu chí phạm vi), ghi ra các trường JSON dự kiến cho MockAPI.io, viết 1 câu mô tả tính năng Gemini AI và tạo sẵn tệp <code>prompts-log.md</code> trống chuẩn bị cho Chương 1.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đã tự tay chạy thấy hai output thật (<code>PASS</code>/<code>FAIL</code> và <code>4/6</code> quán đạt điều kiện Explore), kiểm tra xong <code>node -v</code>, cài sẵn Expo Go trên điện thoại và ghi xuống tên đề tài dự án cuối khoá + tính năng AI của riêng mình.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Native app (Ứng dụng thuần nền tảng)</span><span class="v">Ứng dụng viết riêng cho một hệ điều hành bằng ngôn ngữ và SDK gốc của hãng (Swift cho iOS, Kotlin cho Android).</span></div>
<div class="kv"><span class="k">Multiplatform / Cross-platform (Đa nền tảng)</span><span class="v">Phát triển ứng dụng chạy trên nhiều hệ điều hành (như iOS và Android) từ một bộ mã nguồn chung.</span></div>
<div class="kv"><span class="k">React Native</span><span class="v">Framework mã nguồn mở do Meta tạo ra (công bố năm 2015) để viết app di động bằng React và JavaScript nhưng vẽ ra view native thật.</span></div>
<div class="kv"><span class="k">Expo &amp; Expo Go</span><span class="v">Bộ công cụ, CLI, SDK và ứng dụng chạy thử trên điện thoại bao quanh React Native giúp khởi tạo nhanh, đồng bộ API và build đám mây (EAS).</span></div>
<div class="kv"><span class="k">New Architecture (Kiến trúc mới)</span><span class="v">Kiến trúc vận hành hiện đại của React Native (mặc định từ bản 0.76, tháng 10/2024), thay thế <strong>Bridge</strong> (cầu nối JSON bất đồng bộ đời cũ) bằng <strong>JSI</strong> (giao diện nối trực tiếp JS–C++ đồng bộ), <strong>Fabric</strong> (bộ vẽ giao diện mới) và <strong>TurboModules</strong> (cơ chế nạp module native khi cần).</span></div>
<div class="kv"><span class="k">WebView / Hybrid app (Ứng dụng lai)</span><span class="v">Cách làm đa nền tảng đời đầu (như PhoneGap/Cordova) bọc trang web HTML/CSS/JS bên trong khung trình duyệt nhúng.</span></div>
<div class="kv"><span class="k">Brownfield app (Ứng dụng lai tích hợp dần)</span><span class="v">Ứng dụng native có sẵn nhưng nhúng thêm các màn hình hoặc tính năng viết bằng React Native thay vì viết lại từ đầu.</span></div>
<div class="kv"><span class="k">Hard gate (Cổng điểm cứng FE &gt;= 4)</span><span class="v">Điều kiện bắt buộc trong MMA301: điểm Final Exam dưới 4,0 sẽ đánh rớt môn dù điểm trung bình vẫn trên 5,0.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Phát triển di động đa nền tảng giúp xuất ứng dụng cho cả iOS và Android từ một codebase; React Native vẽ giao diện native thật thay vì bọc trang web trong WebView.</li>
<li>Kiến thức FER202 và JavaScript ES6+ được tái sử dụng gần như trọn vẹn — khác biệt lớn nhất là component native (<code>View</code>/<code>Text</code> thay cho <code>div</code>/<code>p</code>), <code>StyleSheet</code> với Flexbox mặc định <code>column</code>, điều hướng di động và lưu trữ bất đồng bộ.</li>
<li>Các ứng dụng quy mô lớn trên trang Showcase chính thức của React Native (Meta, Shopify, Discord, Microsoft, Coinbase…) chứng minh công nghệ này chạy bền ở môi trường thực tế, thường kết hợp cùng native module.</li>
<li>MMA301 gồm 60 buổi FLM và 13 CLO gắn với 2 khoá Coursera của Meta; qua môn cần đủ <strong>điểm danh &gt;= 80%</strong>, <strong>FE &gt;= 4,0</strong> và <strong>trung bình &gt;= 5,0</strong>; dùng AI phải lưu đầy đủ prompt và hiểu/sửa được mã.</li>
<li>Tách logic JavaScript thuần khỏi giao diện React Native giúp bạn chạy kiểm chứng nhanh các quy tắc dễ mất điểm của đề PE (cổng điểm, quy đổi đơn vị, lọc + sắp xếp 2 khoá) ngay bằng Node trước khi chạy trên Expo Go.</li>
<li>Hãy chọn và đăng ký một đề tài dự án xuyên suốt ngay hôm nay để mỗi Mốc dự án từ Chương 1 đến Chương 6 biến thành bước chạy đà chắc chắn cho PE 85 phút và buổi bảo vệ cuối kỳ.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://www.coursera.org/learn/react-native-course" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — React Native (Meta)</span><span class="lc-sub">Khoá học liệu chính thứ nhất của FLM (Buổi 1–30): component, styling, điều hướng, state, FlatList và debug.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/mobile-app-notifications-databases-publishing" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — Mobile App Notifications, Databases, &amp; Publishing</span><span class="lc-sub">Khoá học liệu chính thứ hai của FLM (Buổi 31–41): thông báo, CSDL nhúng &amp; từ xa, Firebase và phát hành app.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/getting-started" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React Native (reactnative.dev)</span><span class="lc-sub">Tra cứu chuẩn về Core Components, Flexbox, Hermes và Kiến trúc mới (New Architecture).</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/showcase" target="_blank" rel="noopener">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">React Native Showcase</span><span class="lc-sub">Danh sách chính thống các ứng dụng thực tế quy mô lớn đang dùng React Native trên toàn cầu.</span></span>
</a>
<a class="link-card" href="https://docs.expo.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Expo (docs.expo.dev)</span><span class="lc-sub">Hướng dẫn chuẩn về create-expo-app, Expo Go, bộ Expo SDK (SQLite, Location, Notifications, ImagePicker) và EAS Build.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/getting-started" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React Navigation</span><span class="lc-sub">Tra cứu Native Stack, Bottom Tabs, Drawer, truyền params và useFocusEffect cho Chương 2 và bài thi PE.</span></span>
</a>
<a class="link-card" href="https://redux-toolkit.js.org/introduction/getting-started" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redux Toolkit</span><span class="lc-sub">Cách viết Redux hiện đại được khuyên dùng chính thức với configureStore, createSlice và createAsyncThunk (Chương 3).</span></span>
</a>
<a class="link-card" href="https://firebase.google.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Firebase</span><span class="lc-sub">Tra cứu Cloud Firestore, Realtime Database, Authentication, Security Rules và Firebase Cloud Messaging (Chương 4).</span></span>
</a>
<a class="link-card" href="https://ai.google.dev/gemini-api/docs" target="_blank" rel="noopener">
  <span class="lc-ico">✨</span>
  <span class="lc-body"><span class="lc-title">Google AI for Developers — Tài liệu Gemini API</span><span class="lc-sub">Hướng dẫn lấy API key, xem danh sách model hiện hành, dùng SDK @google/genai và thiết kế prompt (Chương 5 &amp; PE/Project).</span></span>
</a>
</div>
`,
    },
  ],
};
