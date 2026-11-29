/**
 * sb-00-8 — Spring Boot · Section 0 · Lesson 0.8 "Start here (1/2)" (slide EN, 29/11/2026).
 * Source: ngu-canh/bai-web.html (Spring Boot 4.1.2, Java 21.0.12.1, Apache Tomcat 11.0.27).
 */
import {
  lamDeck, java, term, bang, two, cot, box, steps, icards, iconSvg, hub, layers, flow, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-00-8',
  code: 'SB 0.8',
  title: 'What Spring Boot is, its history & enterprise role',
  sub: 'Start here (1/2) · Spring Boot 4.1.2 · Java 21',
};

/* SVG 1 (Slide 3): Car & garage analogy — Java -> Spring Framework -> Spring Boot. */
const carAnalogy = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs><marker id="sbArr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <!-- Stage 1: Java -->
  <rect x="8" y="14" width="320" height="262" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <rect x="76" y="42" width="100" height="24" rx="4" fill="#336791" opacity=".85"/>
  <rect x="86" y="72" width="100" height="24" rx="4" fill="#336791" opacity=".55"/>
  <circle cx="222" cy="70" r="28" fill="none" stroke="#404040" stroke-width="11"/>
  <circle cx="222" cy="70" r="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="168" y="146" text-anchor="middle" font-size="25" font-weight="800" fill="#245077">Java</text>
  <text x="168" y="178" text-anchor="middle" font-size="20" font-weight="700" fill="#404040">Steel &amp; rubber</text>
  <text x="168" y="212" text-anchor="middle" font-size="17" fill="#555">The raw language &amp; runtime</text>
  <text x="168" y="236" text-anchor="middle" font-size="17" fill="#555">you build everything from</text>

  <line x1="332" y1="145" x2="386" y2="145" stroke="#b85a2b" stroke-width="4" marker-end="url(#sbArr1)"/>

  <!-- Stage 2: Spring Framework -->
  <rect x="395" y="14" width="320" height="262" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="458" y="34" width="194" height="68" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <line x1="458" y1="68" x2="652" y2="68" stroke="#e08a1e" stroke-width="2"/>
  <rect x="472" y="43" width="38" height="17" rx="3" fill="#336791"/>
  <rect x="520" y="43" width="44" height="17" rx="3" fill="#e08a1e"/>
  <rect x="574" y="43" width="64" height="17" rx="3" fill="#2f7d4f"/>
  <circle cx="496" cy="85" r="10" fill="none" stroke="#b85a2b" stroke-width="3"/>
  <rect x="522" y="77" width="52" height="16" rx="4" fill="#336791" opacity=".75"/>
  <rect x="586" y="77" width="50" height="16" rx="4" fill="#e08a1e" opacity=".75"/>
  <text x="555" y="146" text-anchor="middle" font-size="25" font-weight="800" fill="#b85a2b">Spring Framework</text>
  <text x="555" y="178" text-anchor="middle" font-size="20" font-weight="700" fill="#404040">Parts shop + manager</text>
  <text x="555" y="212" text-anchor="middle" font-size="17" fill="#555">Huge organised catalogue;</text>
  <text x="555" y="236" text-anchor="middle" font-size="17" fill="#555">knows how to bolt parts</text>

  <line x1="719" y1="145" x2="773" y2="145" stroke="#b85a2b" stroke-width="4" marker-end="url(#sbArr1)"/>

  <!-- Stage 3: Spring Boot -->
  <rect x="782" y="14" width="320" height="262" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <path d="M845,88 L858,60 L928,60 L952,82 L995,82 L1006,96 L1006,104 L840,104 L840,94 Z" fill="#2f7d4f" opacity=".88"/>
  <path d="M866,64 L922,64 L938,80 L858,80 Z" fill="#eef4fa"/>
  <line x1="952" y1="82" x2="996" y2="48" stroke="#1f6b40" stroke-width="5" stroke-linecap="round"/>
  <line x1="984" y1="82" x2="984" y2="59" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="3 3"/>
  <rect x="1008" y="42" width="28" height="20" rx="4" fill="#e08a1e"/>
  <circle cx="876" cy="104" r="13" fill="#404040"/><circle cx="876" cy="104" r="5" fill="#fff"/>
  <circle cx="974" cy="104" r="13" fill="#404040"/><circle cx="974" cy="104" r="5" fill="#fff"/>
  <text x="942" y="146" text-anchor="middle" font-size="25" font-weight="800" fill="#1f6b40">Spring Boot</text>
  <text x="942" y="178" text-anchor="middle" font-size="20" font-weight="700" fill="#404040">Assembled car, hood open</text>
  <text x="942" y="212" text-anchor="middle" font-size="17" fill="#555">Starts on first turn of the key;</text>
  <text x="942" y="236" text-anchor="middle" font-size="17" fill="#555">swap any part whenever needed</text>
</svg>`;

/* SVG 2 (Slide 7): Old .war deployed into Tomcat vs Spring Boot executable .jar. */
const warVsJar = () => `<svg viewBox="0 0 1110 180" width="1110" height="180" font-family="Arial">
  <defs><marker id="sbArr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="490" height="160" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="255" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Classic deployment (e.g. PRJ301)</text>
  <rect x="34" y="54" width="442" height="74" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="52" y="84" font-size="18" font-weight="700" fill="#404040">External Tomcat</text>
  <text x="52" y="108" font-size="16" fill="#666">installed separately</text>
  <rect x="266" y="65" width="194" height="52" rx="8" fill="#fbe9dc" stroke="#b85a2b" stroke-width="2"/>
  <text x="363" y="97" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">your-app.war</text>
  <text x="255" y="154" text-anchor="middle" font-size="17" fill="#a52a1d">You deploy your .war INTO an external server</text>

  <line x1="514" y1="90" x2="588" y2="90" stroke="#b85a2b" stroke-width="4" marker-end="url(#sbArr2)"/>

  <rect x="600" y="10" width="500" height="160" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="850" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Spring Boot — executable .jar</text>
  <rect x="624" y="54" width="452" height="74" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="642" y="83" font-size="18" font-weight="800" fill="#1f6b40">labflow.jar</text>
  <text x="642" y="107" font-size="16" fill="#555">java -jar</text>
  <rect x="758" y="65" width="142" height="52" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="829" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">App + Spring</text>
  <rect x="912" y="65" width="150" height="52" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="987" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Tomcat 11.0</text>
  <text x="850" y="154" text-anchor="middle" font-size="17" fill="#1f6b40">Tomcat lives INSIDE your .jar — up in 1.318 s</text>
</svg>`;

/* SVG 3 & 4 (Slides 9 & 10): 4-node horizontal timeline with alternating callouts. */
const timeline = (items, h = 325) => {
  const w = 1110, n = items.length, x0 = 145, x1 = w - 145, step = (x1 - x0) / (n - 1);
  const cy = h / 2;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`;
  s += `<line x1="40" y1="${cy}" x2="${w - 30}" y2="${cy}" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M${w - 34},${cy - 10} L${w - 14},${cy} L${w - 34},${cy + 10} z" fill="#b85a2b"/>`;
  items.forEach(([yr, title, desc, m = '#336791'], i) => {
    const x = x0 + i * step, up = i % 2 === 0;
    const lines = desc.split('|');
    s += `<line x1="${x}" y1="${cy}" x2="${x}" y2="${up ? cy - 24 : cy + 24}" stroke="${m}" stroke-width="3"/>`;
    s += `<circle cx="${x}" cy="${cy}" r="13" fill="#fff" stroke="${m}" stroke-width="5"/>`;
    if (up) {
      const lastY = cy - 34;
      const firstY = lastY - (lines.length - 1) * 22;
      const titleY = firstY - 28;
      const yearY = titleY - 29;
      s += `<text x="${x}" y="${yearY}" text-anchor="middle" font-size="24" font-weight="800" fill="${m}">${yr}</text>`;
      s += `<text x="${x}" y="${titleY}" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">${title}</text>`;
      lines.forEach((l, k) => {
        s += `<text x="${x}" y="${firstY + k * 22}" text-anchor="middle" font-size="17" fill="#555">${l}</text>`;
      });
    } else {
      s += `<text x="${x}" y="${cy + 48}" text-anchor="middle" font-size="24" font-weight="800" fill="${m}">${yr}</text>`;
      s += `<text x="${x}" y="${cy + 77}" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">${title}</text>`;
      lines.forEach((l, k) => {
        s += `<text x="${x}" y="${cy + 104 + k * 22}" text-anchor="middle" font-size="17" fill="#555">${l}</text>`;
      });
    }
  });
  return s + '</svg>';
};

/* SVG 5 (Slide 12): Verified primary-source scale cases — Netflix & Allegro. */
const scaleProof = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs><marker id="sbArr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>

  <!-- Netflix panel -->
  <rect x="6" y="8" width="538" height="262" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="28" y="44" font-size="25" font-weight="800" fill="#245077">Netflix</text>
  <text x="522" y="42" text-anchor="end" font-size="16" font-weight="700" fill="#555">Netflix Tech Blog · Dec 2018</text>
  <rect x="24" y="64" width="148" height="72" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="98" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">Netflix OSS</text>
  <text x="98" y="118" text-anchor="middle" font-size="16" fill="#666">Eureka, Hystrix</text>
  <line x1="174" y1="100" x2="198" y2="100" stroke="#336791" stroke-width="3" marker-end="url(#sbArr3)"/>
  <rect x="202" y="64" width="144" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="274" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Spring Boot</text>
  <text x="274" y="118" text-anchor="middle" font-size="16" fill="#555">core framework</text>
  <line x1="348" y1="100" x2="372" y2="100" stroke="#336791" stroke-width="3" marker-end="url(#sbArr3)"/>
  <rect x="376" y="64" width="148" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="450" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">DGS</text>
  <text x="450" y="118" text-anchor="middle" font-size="16" fill="#555">GraphQL on Boot</text>
  <text x="28" y="176" font-size="17" fill="#262626" font-weight="700">“Netflix OSS and Spring Boot — Coming Full Circle”</text>
  <text x="28" y="206" font-size="17" fill="#555">Moved Java services onto Spring Boot as the core;</text>
  <text x="28" y="232" font-size="17" fill="#555">open-sourced DGS for GraphQL services on Boot.</text>
  <text x="28" y="256" font-size="16" fill="#336791" font-weight="700">Sources: netflixtechblog.com · netflix.github.io/dgs</text>

  <!-- Allegro panel -->
  <rect x="566" y="8" width="538" height="262" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="590" y="44" font-size="25" font-weight="800" fill="#1f6b40">Allegro</text>
  <text x="1080" y="42" text-anchor="end" font-size="16" font-weight="700" fill="#555">Polish e-commerce · Tech Blog</text>
  <text x="590" y="92" font-size="19" font-weight="800" fill="#245077">2021</text>
  <rect x="652" y="70" width="170" height="32" rx="6" fill="#336791"/>
  <text x="836" y="92" font-size="17" fill="#404040" font-weight="700">a few hundred services</text>
  <text x="590" y="142" font-size="19" font-weight="800" fill="#1f6b40">2024</text>
  <rect x="652" y="120" width="330" height="32" rx="6" fill="#2f7d4f"/>
  <text x="994" y="142" font-size="18" fill="#1f6b40" font-weight="800">1,000+</text>
  <text x="590" y="182" font-size="17" fill="#262626" font-weight="700">“Most of which use Spring Framework”</text>
  <text x="590" y="210" font-size="17" fill="#555">Real production scale: N+1, caching, and connection</text>
  <text x="590" y="234" font-size="17" fill="#555">pools (Ch 7, 13, 16) are what they write about.</text>
  <text x="590" y="258" font-size="16" fill="#1f6b40" font-weight="700">Sources: blog.allegro.tech (Nov 2021 · Apr 2024)</text>
</svg>`;

/* SVG 6 (Slide 14): Measured cold startup & RAM comparison (from bai-web.html). */
const benchBars = () => `<svg viewBox="0 0 1110 170" width="1110" height="170" font-family="Arial">
  <rect x="4" y="6" width="538" height="158" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="24" y="36" font-size="20" font-weight="800" fill="#b85a2b">Cold startup (measured on this machine)</text>
  <text x="24" y="76" font-size="18" font-weight="700" fill="#1f6b40">Node 22 (bare)</text>
  <rect x="190" y="56" width="24" height="28" rx="5" fill="#2f7d4f"/>
  <text x="224" y="77" font-size="18" font-weight="800" fill="#1f6b40">93 ms</text>
  <text x="24" y="122" font-size="18" font-weight="700" fill="#245077">Boot 4.1.2</text>
  <rect x="190" y="102" width="246" height="28" rx="5" fill="#e08a1e"/>
  <text x="446" y="123" font-size="18" font-weight="800" fill="#b85a2b">1.3 s</text>
  <text x="24" y="152" font-size="16" fill="#666">LabFlow /labs endpoint (1.318 s) vs bare HTTP listener</text>

  <rect x="568" y="6" width="538" height="158" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="588" y="36" font-size="20" font-weight="800" fill="#245077">Memory footprint (measured)</text>
  <text x="588" y="76" font-size="18" font-weight="700" fill="#1f6b40">Node 22 (bare)</text>
  <rect x="754" y="56" width="58" height="28" rx="5" fill="#2f7d4f"/>
  <text x="822" y="77" font-size="18" font-weight="800" fill="#1f6b40">56 MB</text>
  <text x="588" y="122" font-size="18" font-weight="700" fill="#245077">Boot 4.1.2</text>
  <rect x="754" y="102" width="254" height="28" rx="5" fill="#336791"/>
  <text x="1018" y="123" font-size="18" font-weight="800" fill="#245077">248 MB</text>
  <text x="588" y="152" font-size="16" fill="#666">Default JVM settings — Chapter 16 shows how to shrink it</text>
</svg>`;

/* SVG 7 (Slide 17): 6-stage progression strip for the course roadmap. */
const roadmapStrip = () => {
  const stages = [
    ['1 · Foundations', '#336791'],
    ['2 · API', '#e08a1e'],
    ['3 · Data', '#2f7d4f'],
    ['4 · Safety', '#c0392b'],
    ['5 · Real systems', '#b85a2b'],
    ['6 · Shipping', '#336791'],
  ];
  const bw = 166, gap = 22, h = 38, y = 2;
  let s = `<svg viewBox="0 0 1110 ${h}" width="1110" height="${h}" font-family="Arial">` +
    `<defs><marker id="sbArr4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  stages.forEach(([lbl, m], i) => {
    const x = 2 + i * (bw + gap);
    s += `<rect x="${x}" y="${y}" width="${bw}" height="34" rx="8" fill="${m}" fill-opacity=".12" stroke="${m}" stroke-width="2"/>`;
    s += `<text x="${x + bw / 2}" y="${y + 23}" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${lbl}</text>`;
    if (i < stages.length - 1) {
      s += `<line x1="${x + bw + 3}" y1="${y + 17}" x2="${x + bw + gap - 4}" y2="${y + 17}" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#sbArr4)"/>`;
    }
  });
  return s + '</svg>';
};

/* Helper for roadmap stage blocks (Slide 17). */
const stage = (num, title, mau, rows) =>
  `<div style="border:2px solid ${mau};border-radius:10px;padding:5px 10px;background:#fff;display:flex;flex-direction:column;gap:3px">` +
  `<div style="font-weight:800;color:${mau};font-size:16px;letter-spacing:.3px;text-transform:uppercase">Stage ${num} · ${title}</div>` +
  rows.map(([ch, name, sub]) =>
    `<div style="display:flex;gap:8px;align-items:flex-start;line-height:1.25">` +
    `<span style="flex:0 0 84px;white-space:nowrap;padding:1px 0;border-radius:6px;background:${mau};color:#fff;font-weight:800;font-size:16px;text-align:center">Ch ${ch}</span>` +
    `<span style="font-size:16px"><b>${name}</b> — <span style="color:#555;font-size:16px">${sub}</span></span></div>`).join('') +
  `</div>`;

/* Crisp single-color outline icons (24x24) for icards. */
const icoShield = iconSvg('<path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 40);
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791', 40);
const icoLayers = iconSvg('<path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5L12 21l9-4.5"/>', '#e08a1e', 40);
const icoUsers = iconSvg('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17.5 14c2.5 0 4.5 1.8 4.5 4.5"/>', '#b85a2b', 40);
const icoGauge = iconSvg('<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.5"/>', '#336791', 40);
const icoBrief = iconSvg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/>', '#2f7d4f', 40);
const icoCode = iconSvg('<path d="M8 7l-5 5 5 5"/><path d="M16 7l5 5-5 5"/><path d="M14 4l-4 16"/>', '#336791', 36);
const icoMic = iconSvg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/><path d="M8 21h8"/>', '#e08a1e', 36);
const icoRocket = iconSvg('<path d="M5 19c1-4 4-7 10-12 2-1.5 4-2 5-2 0 1-.5 3-2 5-5 6-8 9-12 10z"/><circle cx="15" cy="9" r="1.5"/>', '#2f7d4f', 36);

export const slides = lamDeck({ chuong: 'Section 0 — Why Spring Boot', bai: '0.8' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'What Spring Boot is —<br>its history &amp; why enterprise<br>Vietnam runs on it',
    sub: 'Start here (1/2): the idea, the history,<br>Spring Boot vs Node.js, and the course roadmap.',
  },

  /* 2. Learning goals (Text slide #1) */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
  <li>What <b>Spring Boot</b> is — a car analogy and a real 14-line endpoint</li>
  <li>The <b>seven terms</b> beginners mix up (JDK, Spring, Boot, MVC, Jakarta, Tomcat, JPA)</li>
  <li>How it evolved from <b>J2EE (1999)</b> to <b>Spring Boot 4.1.2 on Java 21</b></li>
  <li>Why enterprise Vietnam runs on it — plus verified scale at <b>Netflix</b> &amp; <b>Allegro</b></li>
  <li>Honest <b>Spring Boot vs Node.js</b> trade-offs and the <b>6-stage roadmap</b></li>
</ul>
${box('No installation yet', 'This lesson builds the mental model first — for your <b>SWP391</b> project, interviews, and day one on your first backend job.', 'xanh')}`,
  },

  /* 3. Everyday analogy first (Custom SVG #1) */
  {
    t: 'Everyday example first: building a car',
    body: `
${carAnalogy()}
<p style="font-size:23px;margin:0">In one sentence: <b>Spring Boot</b> lets you build a Java server (usually an HTTP API) where the framework creates and connects the parts, so you write <b>only your business code</b>.</p>
${box('The unlocked bonnet matters', 'Spring Boot is <b>not</b> a different framework from Spring — it is Spring Framework with <b>sensible defaults</b> chosen for you, and you can still swap any part.', 'xanh')}`,
  },

  /* 4. Hub SVG (#2): What Spring Boot wires for you */
  {
    t: 'What Spring Boot wires around your code',
    body: `
<p style="font-size:22px;margin:0">You write business logic; Spring Boot inspects your classpath and settings to create and connect the plumbing automatically.</p>
${hub(['Spring', 'Boot'], [
  { t: 'Embedded Tomcat', s: 'HTTP server inside your .jar', mau: '#336791' },
  { t: 'Auto-configuration', s: 'beans wired from classpath', mau: '#2f7d4f' },
  { t: 'Starter dependencies', s: 'tested sets (starter-webmvc)', mau: '#e08a1e' },
  { t: 'JSON (Jackson)', s: 'Java objects ↔ JSON auto', mau: '#b85a2b' },
  { t: 'DB &amp; JdbcClient', s: 'opens &amp; closes DB connections', mau: '#336791' },
  { t: 'Executable .jar', s: 'one runnable package', mau: '#2f7d4f' },
], { h: 425, bw: 296, bh: 76, fs: 20 })}`,
  },

  /* 5. Real Java code: LabController */
  {
    t: 'Only the business part: LabController',
    body: `
${java(`@RestController
public class LabController {
    record Lab(long id, String name, String building, int capacity) {}
    private final JdbcClient db;
    LabController(JdbcClient db) { this.db = db; }
    @GetMapping("/labs")
    List<Lab> list(@RequestParam(required = false) String building) {
        if (building == null)
            return db.sql("SELECT id, name, building, capacity FROM lab")
                     .query(Lab.class).list();
        return db.sql("SELECT id, name, building, capacity FROM lab WHERE building = ?")
                 .param(building).query(Lab.class).list();
    }
}`, { hl: [1, 4, 6, 12] })}
${two(
  box('What is NOT in this code', 'No network socket, no HTTP parser, no manual DB open/close, no JSON converter — Spring Boot does all of it.', 'lam'),
  box('Parameterized SQL', `${c('.param(building)')} binds user input safely — Lesson 0.9 shows what breaks when you concatenate SQL by hand.`, 'xanh'),
)}`,
  },

  /* 6. Real curl output + request flow SVG (#3) */
  {
    t: 'Running it for real: curl output &amp; request flow',
    body: `
${term(`$ curl -s localhost:8081/labs
[{"id":1,"name":"Lab AI","building":"Alpha","capacity":30},
 {"id":2,"name":"Lab IoT","building":"Beta","capacity":24},
 {"id":3,"name":"Lab Mạng","building":"Alpha","capacity":36}]
$ curl -s 'localhost:8081/labs?building=Alpha'
[{"id":1,"name":"Lab AI","building":"Alpha","capacity":30},
 {"id":3,"name":"Lab Mạng","building":"Alpha","capacity":36}]`, { sm: true, title: 'real run · localhost:8081', hl: [1, 5] })}
${flow([
  { t: 'HTTP Request', s: 'GET /labs?building=Alpha', mau: '#e08a1e' },
  { t: 'Embedded Tomcat', s: 'parses HTTP on :8081', mau: '#b85a2b' },
  { t: 'LabController', s: 'JdbcClient → PostgreSQL', mau: '#336791' },
  { t: 'Jackson JSON', s: 'List&lt;Lab&gt; → JSON array', mau: '#2f7d4f' },
], { h: 132, fs: 21 })}
${box('Preview of Lesson 0.9', 'The exact same endpoint written <b>without Spring</b> takes <b>58 lines</b>, runs slower, and has a security hole letting an attacker read the database version in one request.', 'do2')}`,
  },

  /* 7. Startup banner + .war vs .jar SVG (#4) */
  {
    t: 'Startup banner: Tomcat lives inside your .jar',
    body: `
${term(`  .   ____          _            __ _ _
 /\\\\ / ___'_ __ _ _(_)_ __  __ _ \\ \\ \\ \\
( ( )\\___ | '_ | '_| | '_ \\/ _\` | \\ \\ \\ \\
 \\\\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::                (v4.1.2)
… Starting LabflowApplication v0.0.1-SNAPSHOT using Java 21.0.12.1 with PID 1
… Tomcat initialized with port 8081 (http)
… Starting Servlet engine: [Apache Tomcat/11.0.27]
… Tomcat started on port 8081 (http) with context path '/'
… Started LabflowApplication in 1.318 seconds (process running for 1.656)`, { sm: true, hl: [7, 10, 12], title: 'Spring Boot 4.1.2 · Java 21.0.12.1' })}
${warVsJar()}`,
  },

  /* 8. Seven words people mix up (bang table) */
  {
    t: 'Seven words people mix up',
    body: `
${bang(['Term', 'What it actually is', 'How it fits here'], [
  ['JVM / JRE / JDK', 'JVM runs bytecode; JRE = JVM + stdlib; JDK adds compiler &amp; tools', 'Since Java 11, install a JDK'],
  ['Spring Framework', 'Core library (2003–): container wiring objects + web/data/tx', 'The engine underneath Boot'],
  ['Spring Boot', 'Layer on top (2014–): auto-config, embedded server, runnable .jar', 'Configures Spring, not replaces'],
  ['Spring MVC', 'Web module: controllers, @GetMapping, JSON in &amp; out', 'Used by Boot underneath'],
  ['Jakarta EE', 'Enterprise specs (ex-Java EE / J2EE): Servlet, JPA, Validation', 'Spring uses specs, is not one'],
  ['Tomcat', 'Servlet container — the HTTP server receiving requests', 'Embedded inside your .jar'],
  ['JPA / Hibernate / Data JPA', 'JPA = spec; Hibernate = impl; Data JPA = repositories', 'Covered in Chapter 6'],
], { crit: true, co: 17 })}
${box('Two more key terms', `<b>Starter</b> = one dependency pulling a tested library set (e.g. ${c('spring-boot-starter-webmvc')}). <b>LTS</b> = Long-Term Support releases run in production (<b>Java 17, 21, 25</b>).`, 'lam')}`,
  },

  /* 9. History 1/2 (SVG timeline #5) */
  {
    t: 'A short history (1/2): from EJB pain to XML weight',
    body: `
${timeline([
  ['1999–2002', 'J2EE &amp; EJB pain', 'Multiple interfaces, XML|descriptors, heavy server,|hard to test outside it', '#c0392b'],
  ['Oct 2002', 'Rod Johnson’s book', 'Expert One-on-One J2EE:|~30,000 lines proving plain|Java objects are enough', '#e08a1e'],
  ['2003–2004', 'Spring 1.0 ships', '“Fresh start after the|winter of J2EE” · Mar 2004|Apache 2.0 licence', '#2f7d4f'],
  ['2004–2013', 'Spring wins, XML grows', 'Replaces EJB, but real apps|need hundreds of lines of|XML/Java config first', '#336791'],
], 325)}
<p style="font-size:21px;margin:0">Spring started as a reaction to heavyweight EJB — then grew its own configuration burden over the next decade.</p>
${box('Ownership changed, licence stayed open', 'SpringSource → VMware (2009) → Pivotal (2013) → VMware → <b>Broadcom</b> (Nov 2023). The open-source Apache 2.0 licence stayed throughout.', 'lam')}`,
  },

  /* 10. History 2/2 (SVG timeline #6) */
  {
    t: 'A short history (2/2): from SPR-9888 to Boot 4',
    body: `
${timeline([
  ['Oct 2012', 'Jira SPR-9888', 'Mike Youngstrom asks for|“containerless” web apps|starting from main()', '#e08a1e'],
  ['Apr 2014', 'Spring Boot 1.0', 'Auto-config, starters,|embedded Tomcat,|executable .jar', '#336791'],
  ['2018 · 2022', 'Boot 2 &amp; Boot 3', '2.0: WebFlux, Actuator lock|3.0: Java 17 baseline,|javax.* → jakarta.*', '#b85a2b'],
  ['Nov 2025 · 2026', 'Spring Boot 4', 'Spring Framework 7,|Jakarta EE 11, Jackson 3,|modular starters', '#2f7d4f'],
], 325)}
${two(
  box('Why old tutorials fail to compile', `Boot 3.0 (Nov 2022) moved from ${c('javax.*')} to ${c('jakarta.*')} and raised the floor to Java 17 — old Boot 2 snippets fail immediately.`, 'do2'),
  box('This course: Boot 4.1.2 + Java 21', 'Written and measured on <b>Boot 4.1.2</b>. Wherever Boot 3 (most StackOverflow answers) differs, the lesson flags it.', 'xanh'),
)}`,
  },

  /* 11. Why enterprise Vietnam chooses it (icards) */
  {
    t: 'Why enterprise Vietnam still chooses Spring Boot',
    giua: true,
    body: `
<p style="font-size:21px;margin:0">Banks, telecoms, insurance firms, and Japan/Europe outsourcing teams choose it for practical engineering reasons:</p>
${icards([
  [icoShield, 'Compile-time safety', 'A bank cannot catch a string-vs-amount bug in production. Java checks types at compile time.'],
  [icoClock, 'Boring on purpose', `Published support windows &amp; migration guides. 2015 code with ${c('@Service')} &amp; ${c('@Transactional')} reads cleanly in 2026.`],
  [icoLayers, 'Enterprise ecosystem', 'Transactions, corporate SSO, Kafka &amp; RabbitMQ queues, nightly batch jobs, and ops metrics ready to go.'],
  [icoUsers, 'Hiring at scale', 'Universities teach Java (PRO192, PRJ301). Japan &amp; Europe outsourcing teams match their clients’ stack.'],
  [icoGauge, 'Fast warm JVM', 'High sustained throughput once warm, plus rich tools to inspect live production servers (Ch 2 &amp; 16).'],
  [icoBrief, 'Vietnam job demand', 'Filter any Vietnamese job board for “Backend Java” — almost every listing asks for <b>Spring Boot</b>.'],
], 3, { fs: 18 })}`,
  },

  /* 12. At scale — verified primary sources (SVG #7) */
  {
    t: 'Where it runs at scale — verified primary sources',
    body: `
<p style="font-size:21px;margin:0">“Big company X uses Spring” is widely copied and rarely checked. Only cite what companies publish on their <b>own</b> engineering sites:</p>
${scaleProof()}
${box('Why we name no Vietnamese company here', 'We found no public Vietnamese engineering blog we could cite as a primary source. Verify the local market yourself in the practice task — read real job postings and count how many ask for Spring Boot.', 'lam')}`,
  },

  /* 13. Spring Boot vs Node.js (bang table) */
  {
    t: 'Spring Boot vs Node.js: honest trade-offs',
    body: `
${bang(['Criterion', 'Spring Boot (Java)', 'Node.js + Express'], [
  ['Concurrency', 'Thread per request (Tomcat pool of 200) + cheap Java 21 <i>virtual threads</i>', 'Single thread, event loop, non-blocking I/O'],
  ['CPU-heavy work', 'Fine — other threads keep serving', 'Blocks every request unless moved to a worker'],
  ['Typing', 'Static, checked by the compiler', 'Dynamic (TypeScript adds checking on top)'],
  ['Startup / RAM', 'Measured here: <b>1.3 s · 248 MB</b> (default JVM; Ch 16 shrinks it)', 'Bare Node 22 HTTP server: <b>93 ms · 56 MB</b>'],
  ['Batteries', 'Transactions, security, data, validation built in &amp; integrated', 'Pick and glue libraries yourself'],
  ['Typical home', 'Banks, telecoms, large internal &amp; long-lived systems', 'Startups, realtime apps, full-stack JS teams'],
], { crit: true, co: 18 })}
${box('How to answer in an interview', '“Both are good with different trade-offs: <b>Spring Boot</b> gives integrated transactions, security, typing &amp; CPU tolerance for a banking back office; <b>Node.js</b> gives fast startup &amp; a lightweight event loop for a chat gateway or small BFF.” Then cite your own project.', 'xanh')}`,
  },

  /* 14. Measured numbers SVG (#8) + common traps (vsd) */
  {
    t: 'Measured side by side — and three traps to avoid',
    giua: true,
    body: `
${benchBars()}
${vsd(
  `<ul style="font-size:19px;gap:6px;padding-left:22px">
    <li>“<b>Spring Boot replaces Spring</b> — they are separate frameworks.”</li>
    <li>“Any StackOverflow ${c('javax.*')} snippet still compiles in Boot 4.”</li>
    <li>“One stack always wins; repeat ‘Company X uses it’ without a source.”</li>
  </ul>`,
  `<ul style="font-size:19px;gap:6px;padding-left:22px">
    <li><b>Boot configures Spring</b> — same core container with sensible defaults.</li>
    <li>Boot 3+ uses ${c('jakarta.*')}; Boot 4 adds <b>Jackson 3</b> &amp; modular starters.</li>
    <li>Cite <b>primary sources</b> and name trade-offs (startup/RAM vs typing/batteries).</li>
  </ul>`,
  '✗ Common beginner traps',
  '✓ Right mental model',
)}`,
  },

  /* 15. What this does for you + jobs it leads to */
  {
    t: 'What this gives you — and jobs it leads to',
    giua: true,
    body: two(
      cot(
        `<div style="font-weight:800;font-size:21px;color:#245077">Concretely for you</div>`,
        icards([
          [icoCode, 'SWP391 &amp; capstone', 'A 5-person team splits cleanly into controller, service, repository — no reinventing connections or errors.'],
          [icoMic, 'Interviews', `DI, ${c('@Transactional')} (and when it fails), and fixing N+1 — practised at the end of every chapter.`],
          [icoRocket, 'First job', 'Open someone else’s Spring Boot repo on day one — nothing in it looks like magic.'],
        ], 1, { fs: 18 }),
      ),
      cot(
        `<div style="font-weight:800;font-size:21px;color:#1f6b40">Roles this prepares you for</div>`,
        `<div style="display:flex;flex-direction:column;gap:8px">` +
          `<div class="card" style="padding:8px 12px"><div class="h" style="font-size:19px;margin-bottom:2px">Java Backend Intern / Fresher</div><p style="font-size:17px">Most common Vietnamese listing. Focus: Ch 1–3 (Java, DI) &amp; Ch 6–9 (JPA, tx, security).</p></div>` +
          `<div class="card" style="padding:8px 12px"><div class="h" style="font-size:19px;margin-bottom:2px">Outsourcing / Product Dev (Japan &amp; EU)</div><p style="font-size:17px">Building &amp; maintaining REST services in existing repos (Ch 7, 8, 11 pay off week one).</p></div>` +
          `<div class="card" style="padding:8px 12px"><div class="h" style="font-size:19px;margin-bottom:2px">Full-stack Java + React (SBA301)</div><p style="font-size:17px">Spring Boot API paired with a React front end (Ch 12 &amp; React ↔ Spring).</p></div>` +
          `<div class="card" style="padding:8px 12px"><div class="h" style="font-size:19px;margin-bottom:2px">Later: Microservices or 2nd Stack</div><p style="font-size:17px">Redis, queues, metrics, Docker/CI (Ch 13–17) — or a second stack beside Node.js.</p></div>` +
        `</div>`,
      ),
    ),
  },

  /* 16. What you will build: LabFlow API (layers SVG #9) */
  {
    t: 'What you will build: the LabFlow API',
    body: `
${layers([
  { t: 'Client &amp; OpenAPI Docs', s: 'React front end · OpenAPI spec', mau: '#e08a1e', ben: 'Ch 12 · React ↔ Spring' },
  { t: 'Controller + Validation', s: 'DTOs · Jackson · RFC 9457 errors', mau: '#336791', ben: 'Ch 4–5 · clean HTTP contract' },
  { t: 'Service + Security', s: 'JWT · Redis cache · async events', mau: '#2f7d4f', ben: 'Ch 9–10, 13–14 · safe &amp; fast' },
  { t: 'PostgreSQL + Flyway', s: 'Spring Data JPA · no N+1', mau: '#b85a2b', ben: 'Ch 6–8 · Testcontainers (Ch 11)' },
], { bh: 62, gap: 22, fs: 20, mui: ['HTTP / JSON', 'rules & auth', 'SQL + Flyway'] })}
${box('Your course project &amp; defense', 'Every chapter adds a milestone to <b>LabFlow</b> (booking labs &amp; devices) or your own approved topic: Java 21, metrics, Docker image, CI pipeline, and a written design doc for your CV — defended before an AI committee on a <b>10-point rubric</b>.', 'lam')}`,
  },

  /* 17. The roadmap: 6 stages (Chapters 0-18) (SVG #10 + stage cards) */
  {
    t: 'The roadmap: 6 stages (Chapters 0–18)',
    body: `
${roadmapStrip()}
${two(
  `<div style="display:flex;flex-direction:column;gap:8px;min-width:0">${[
    stage(1, 'Foundations', '#336791', [
      ['0', 'Why Spring Boot', 'install &amp; project anatomy'],
      ['1–2', '⭐ Modern Java 21', 'records, sealed, streams, virtual threads, JVM/GC'],
      ['3', 'Spring core', 'IoC, DI, beans, proxies, auto-config'],
    ]),
    stage(2, 'Building the API', '#e08a1e', [
      ['4–5', 'REST &amp; errors', 'DTOs, Jackson, Validation, ProblemDetail'],
    ]),
    stage(3, 'Data', '#2f7d4f', [
      ['6–8', 'JPA + PostgreSQL', 'N+1, transactions, isolation, locking, Flyway'],
    ]),
  ].join('')}</div>`,
  `<div style="display:flex;flex-direction:column;gap:8px;min-width:0">${[
    stage(4, 'Safety', '#c0392b', [
      ['9–10', 'Security &amp; hacker view', 'JWT, filters, roles, IDOR, mass assignment'],
      ['11', 'Testing', 'JUnit 5, Mockito, @WebMvcTest, Testcontainers'],
    ]),
    stage(5, 'Real systems', '#b85a2b', [
      ['12–14', 'Docs, cache &amp; events', 'OpenAPI + React, Redis, events &amp; queues'],
      ['15–16', 'Ops &amp; speed', 'observability, metrics, JVM &amp; SQL tuning'],
    ]),
    stage(6, 'Shipping', '#336791', [
      ['17–18', 'Docker, CI &amp; capstone', 'one-command run + timed LabFlow exam'],
    ]),
  ].join('')}</div>`,
)}
${box('Time budget', 'About <b>3–4 hours per chapter</b> (~<b>70 hours</b> total) if you type every example and finish each lab. Speed is not the goal — rebuilding LabFlow from memory is.', 'xanh')}`,
  },

  /* 18. Prerequisites & course ecosystem (bang table) */
  {
    t: 'Prerequisites &amp; where this course sits',
    giua: true,
    body: `
${two(
  box('Needed before you start', 'OOP in any language (<b>PRO192</b>), basic SQL (<b>DBI202</b>: SELECT/INSERT/PK), and a machine that runs <b>Docker</b>.', 'xanh'),
  box('NOT needed', 'No PRJ301, Servlet/JSP, or Node.js course required — whenever something from them helps, the lesson explains it right in place.', 'lam'),
)}
${bang(['When', 'Courses on cuongthai.com', 'What they add'], [
  ['Before', 'PRO192 · DBI202 · Git &amp; GitHub', 'Java OOP, basic SQL, a Git repository from milestone 1'],
  ['Alongside', 'PostgreSQL · Auth · API Design · Docker · Testing', 'Indexes/EXPLAIN, JWT &amp; REST theory, containers &amp; test strategy'],
  ['After', 'React · Redis · Kafka · GitHub Actions · VPS · Load Test · Interview', 'Front end, deeper cache/streams, CI/CD, deployment &amp; interview prep'],
], { crit: true, co: 18 })}
<p style="font-size:19px;margin:0"><b>Academy &amp; Node.js majors:</b> Covers <b>HSF302</b> &amp; <b>SBA301</b> (plus Thymeleaf, MongoDB, React ↔ Spring). Coming from <b>SDN302 / MMA301 / WDP301</b>? Build LabFlow twice and compare your own Node vs Spring numbers in Ch 16.</p>`,
  },

  /* 19. Practice (10 minutes) (steps) */
  {
    t: 'Practice (10 minutes): map real job postings',
    giua: true,
    body: `
${steps([
  'Open <b>start.spring.io</b> → click <i>ADD DEPENDENCIES</i> → find three names from this lesson (hint: <b>Web</b>, <b>JDBC</b>, <b>PostgreSQL Driver</b>).',
  'Open <b>ITviec</b>, <b>TopDev</b>, or <b>LinkedIn</b> and read three <b>“Java Backend Intern/Fresher”</b> postings. Write down every technology they list.',
  'Next to each technology, write the <b>chapter number</b> from the 6-stage roadmap that teaches it.',
])}
${box('Done when', 'You have a list of <b>10+ technologies</b> from real job postings, each mapped to a chapter in our roadmap. Keep it handy — tick them off as you go.', 'xanh')}
${box('Official docs to bookmark', `${c('spring.io/projects/spring-boot')} (releases &amp; support windows) · ${c('docs.spring.io/spring-boot/reference/')} (“Developing with Spring Boot” matches Section 0).`, 'lam')}`,
  },

  /* 20. Check yourself — 3 interview questions (Text slide #2) */
  {
    t: 'Check yourself: 3 real interview questions',
    giua: true,
    body: `
<ol>
  <li><b>“What is the difference between Spring and Spring Boot?”</b></li>
  <li><b>“Why would a company choose Java/Spring over Node.js?”</b></li>
  <li><b>“What changed from Spring Boot 2 to 3, and from 3 to 4?”</b></li>
</ol>
${box('Model answers',
  `<p style="margin:0 0 6px"><b>1)</b> Spring Framework is the container and modules (web, data, transactions). Spring Boot is an opinionated layer on top: auto-configuration from the classpath, starter dependencies, an embedded server, and an executable jar. Boot configures Spring; it does not replace it.</p>` +
  `<p style="margin:0 0 6px"><b>2)</b> Static typing, an integrated ecosystem (transactions, security, data), long support windows, threads that tolerate CPU work, and a large hiring pool. Trade-off: slower startup and more memory.</p>` +
  `<p style="margin:0"><b>3)</b> <b>Boot 3</b>: Java 17 baseline and ${c('javax.*')} → ${c('jakarta.*')}. <b>Boot 4</b>: Spring Framework 7, Jakarta EE 11, Jackson 3, modular starters.</p>`,
  'xanh')}`,
  },

  /* 21. Summary (Text slide #3) */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li><b>Boot = Spring + defaults</b>: write business code; Boot wires server, DB &amp; JSON</li>
  <li><b>History</b>: Spring (2003) answered EJB; Boot (2014) answered XML weight</li>
  <li><b>Versions</b>: built on <b>Boot 4.1.2 + Java 21</b>; flags every Boot 3 difference</li>
  <li><b>Trade-offs</b>: enterprise typing &amp; batteries vs Node’s startup speed &amp; RAM</li>
  <li><b>Outcome</b>: build <b>LabFlow API</b> from zero to Docker, tests, JWT &amp; CI</li>
</ul>
${box('Next: Start here (2/2) — Lesson 0.9', `See the same ${c('/labs')} endpoint written <b>without Spring</b>: 58 lines, slower, and a SQL injection hole an attacker can exploit in one request.`, 'xanh')}`,
  },
]);
