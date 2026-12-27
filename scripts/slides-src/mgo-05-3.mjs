/**
 * mgo-05-3 — MongoDB · Chapter 5 · Lesson 5.3 "Expressions: $cond, dates, $facet and $bucket"
 * Nguồn: ngu-canh/bai-web.html (Chapter 5 · Lesson 5.3). Mọi lệnh mongosh và output đều lấy trực tiếp từ bài web nguồn.
 */
import { lamDeck, mongosh, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, hub, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-05-3',
  code: 'MGO 5.3',
  title: 'Expressions: $cond, dates, $facet and $bucket',
  sub: 'Time zones, calendar math, array expressions, buckets & dashboards',
};

/* SVG 1: Cửa hàng xuyên đêm Hà Nội — lệch 7 tiếng giữa UTC và Asia/Ho_Chi_Minh. */
const nightShift = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <rect x="620" y="38" width="255" height="190" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="12" y="82" font-size="19" font-weight="800" fill="#336791">UTC (stored)</text>
  <text x="12" y="106" font-size="16" fill="#666">MongoDB Date</text>
  <text x="12" y="176" font-size="19" font-weight="800" fill="#2f7d4f">Hà Nội (UTC+7)</text>
  <text x="12" y="200" font-size="16" fill="#666">Asia/Ho_Chi_Minh</text>

  <rect x="200" y="56" width="420" height="62" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="410" y="93" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">31 Dec · 00:00 → 17:00 UTC</text>

  <rect x="620" y="56" width="255" height="62" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="747" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Still "31 Dec"</text>
  <text x="747" y="106" text-anchor="middle" font-size="16" fill="#a52a1d">17:00 → 24:00 UTC</text>

  <rect x="875" y="56" width="220" height="62" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="985" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">1 Jan UTC</text>
  <text x="985" y="106" text-anchor="middle" font-size="16" fill="#555">from 00:00 UTC</text>

  <rect x="200" y="150" width="420" height="62" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="410" y="187" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">31 Dec · 07:00 → 24:00 Hà Nội</text>

  <rect x="620" y="150" width="255" height="62" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="747" y="176" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">Already "1 Jan"</text>
  <text x="747" y="200" text-anchor="middle" font-size="16" fill="#9a4a12">00:00 → 07:00 VN</text>

  <rect x="875" y="150" width="220" height="62" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="985" y="176" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">1 Jan Hà Nội</text>
  <text x="985" y="200" text-anchor="middle" font-size="16" fill="#555">from 07:00 VN</text>

  <line x1="620" y1="30" x2="620" y2="238" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="600" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">31/12 17:00 UTC = 1/1 00:00 VN</text>
  <text x="615" y="260" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">✓ VN day starts here</text>

  <line x1="875" y1="30" x2="875" y2="238" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="905" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">1/1 00:00 UTC = 07:00 VN</text>
  <text x="885" y="260" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ UTC report cuts here</text>
</svg>`;

/* SVG 2: Chuỗi sự cố Microsoft Azure ngày nhuận 29/02/2012. */
const azureOutage = () => `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
  <defs><marker id="azA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="6" width="1090" height="38" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="28" y="31" font-size="17" font-weight="800" fill="#a52a1d">00:00 UTC · 29 Feb 2012 (4:00 PM PST, 28 Feb)</text>
  <text x="1082" y="31" text-anchor="end" font-size="17" font-weight="800" fill="#a52a1d">6:55 PM PST · global management disabled</text>

  <rect x="15" y="62" width="240" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="135" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. VM starts</text>
  <text x="135" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">validTo = year + 1</text>
  <text x="135" y="150" text-anchor="middle" font-size="16" fill="#555">on leap day</text>
  <text x="135" y="174" text-anchor="middle" font-size="16" fill="#555">29 Feb 2012</text>

  <line x1="257" y1="128" x2="290" y2="128" stroke="#b85a2b" stroke-width="3" marker-end="url(#azA)"/>

  <rect x="295" y="62" width="240" height="132" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="415" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Invalid date</text>
  <text x="415" y="124" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">2013-02-29</text>
  <text x="415" y="150" text-anchor="middle" font-size="16" fill="#555">2013 is not a</text>
  <text x="415" y="174" text-anchor="middle" font-size="16" fill="#555">leap year</text>

  <line x1="537" y1="128" x2="570" y2="128" stroke="#b85a2b" stroke-width="3" marker-end="url(#azA)"/>

  <rect x="575" y="62" width="240" height="132" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="695" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">3. Agent exits</text>
  <text x="695" y="122" text-anchor="middle" font-size="16" fill="#333">cert creation fails</text>
  <text x="695" y="150" text-anchor="middle" font-size="16" fill="#555">guest agent terminates</text>
  <text x="695" y="174" text-anchor="middle" font-size="16" fill="#555">repeatedly</text>

  <line x1="817" y1="128" x2="850" y2="128" stroke="#b85a2b" stroke-width="3" marker-end="url(#azA)"/>

  <rect x="855" y="62" width="240" height="132" rx="12" fill="#fde2e0" stroke="#a52a1d" stroke-width="2.5"/>
  <text x="975" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">4. Global impact</text>
  <text x="975" y="122" text-anchor="middle" font-size="16" fill="#333">hosts marked unhealthy</text>
  <text x="975" y="150" text-anchor="middle" font-size="16" fill="#555">clusters paused for</text>
  <text x="975" y="174" text-anchor="middle" font-size="16" fill="#555">hours worldwide</text>

  <rect x="10" y="210" width="1090" height="38" rx="8" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="555" y="235" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ Calendar-aware fix: $dateAdd('2012-02-29', +1 year) → 2013-02-28 (never builds an impossible date)</text>
</svg>`;

/* SVG 3: Biểu thức mảng chạy ngay trong 1 tài liệu (không cần $unwind). */
const arrayExpr = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs><marker id="arA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="10" y="12" width="320" height="160" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">One order document</text>
  <text x="26" y="76" font-size="16" fill="#333" font-family="Menlo,monospace">{ _id: 7, total: ...,</text>
  <text x="42" y="102" font-size="16" fill="#333" font-family="Menlo,monospace">items: [</text>
  <text x="58" y="128" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">{ name, price, qty },</text>
  <text x="42" y="154" font-size="16" fill="#333" font-family="Menlo,monospace">... ] }</text>

  <line x1="334" y1="92" x2="448" y2="92" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arA)"/>
  <text x="392" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">stays 1 doc</text>
  <text x="392" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">no $unwind</text>

  <rect x="460" y="12" width="308" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="614" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">$reduce</text>
  <text x="614" y="68" text-anchor="middle" font-size="16" fill="#404040">fold → 1 value ($$value, $$this)</text>

  <rect x="792" y="12" width="308" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="946" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">$filter</text>
  <text x="946" y="68" text-anchor="middle" font-size="16" fill="#404040">keep items matching cond</text>

  <rect x="460" y="100" width="308" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="614" y="130" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">$map</text>
  <text x="614" y="156" text-anchor="middle" font-size="16" fill="#404040">transform each item (in)</text>

  <rect x="792" y="100" width="308" height="72" rx="10" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="946" y="130" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">$size</text>
  <text x="946" y="156" text-anchor="middle" font-size="16" fill="#404040">count elements in array</text>
</svg>`;

/* SVG 4: Biểu đồ đuôi dài $bucket vs tứ phân vị đều của $bucketAuto (số đo thật CT Shop). */
const bucketChart = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <rect x="6" y="4" width="576" height="198" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="24" y="32" font-size="18" font-weight="800" fill="#b85a2b">$bucket — long tail: 246 orders = 21.2B / 36.9B</text>

  <text x="24" y="64" font-size="16" font-weight="700" fill="#333">0–1M</text>
  <rect x="102" y="48" width="240" height="20" rx="3" fill="#f3e8dc"/>
  <rect x="102" y="48" width="6" height="20" rx="3" fill="#336791"/>
  <text x="356" y="64" font-size="16" fill="#404040">258 orders · 0.16B</text>

  <text x="24" y="94" font-size="16" font-weight="700" fill="#333">1–5M</text>
  <rect x="102" y="78" width="240" height="20" rx="3" fill="#f3e8dc"/>
  <rect x="102" y="78" width="27" height="20" rx="3" fill="#336791"/>
  <text x="356" y="94" font-size="16" fill="#404040">883 orders · 2.40B</text>

  <text x="24" y="124" font-size="16" font-weight="700" fill="#333">5–20M</text>
  <rect x="102" y="108" width="240" height="20" rx="3" fill="#f3e8dc"/>
  <rect x="102" y="108" width="33" height="20" rx="3" fill="#336791"/>
  <text x="356" y="124" font-size="16" fill="#404040">310 orders · 2.90B</text>

  <text x="24" y="154" font-size="16" font-weight="700" fill="#333">20–50M</text>
  <rect x="102" y="138" width="240" height="20" rx="3" fill="#f3e8dc"/>
  <rect x="102" y="138" width="116" height="20" rx="3" fill="#e08a1e"/>
  <text x="356" y="154" font-size="16" fill="#404040">303 orders · 10.24B</text>

  <text x="24" y="184" font-size="16" font-weight="800" fill="#c0392b">≥ 50M</text>
  <rect x="102" y="168" width="240" height="20" rx="3" fill="#c0392b"/>
  <text x="356" y="184" font-size="16" font-weight="800" fill="#c0392b">246 orders · 21.23B ★</text>

  <rect x="598" y="4" width="506" height="198" rx="12" fill="#eef4fa" stroke="#c9dbec" stroke-width="2"/>
  <text x="616" y="32" font-size="18" font-weight="800" fill="#245077">$bucketAuto (4 buckets) — equal quartiles</text>

  <text x="616" y="68" font-size="16" font-weight="800" fill="#245077">Q1</text>
  <rect x="654" y="49" width="174" height="26" rx="5" fill="#2f7d4f"/>
  <text x="741" y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">502</text>
  <text x="842" y="68" font-size="16" fill="#404040">150K – 1.84M</text>

  <text x="616" y="106" font-size="16" font-weight="800" fill="#245077">Q2</text>
  <rect x="654" y="87" width="173" height="26" rx="5" fill="#2f7d4f"/>
  <text x="740" y="106" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">500</text>
  <text x="842" y="106" font-size="16" fill="#404040">1.84M – 4.04M</text>

  <text x="616" y="144" font-size="16" font-weight="800" fill="#245077">Q3</text>
  <rect x="654" y="125" width="173" height="26" rx="5" fill="#2f7d4f"/>
  <text x="740" y="144" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">500</text>
  <text x="842" y="144" font-size="16" fill="#404040">4.04M – 23.24M</text>

  <text x="616" y="182" font-size="16" font-weight="800" fill="#245077">Q4</text>
  <rect x="654" y="163" width="172" height="26" rx="5" fill="#2f7d4f"/>
  <text x="740" y="182" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">498</text>
  <text x="842" y="182" font-size="16" fill="#404040">23.24M – 216.1M</text>
</svg>`;

/* SVG 5: Kiến trúc $facet — lọc có index trước, tách 3 nhánh song song, gom 1 tài liệu < 16 MB. */
const facetArch = () => `<svg viewBox="0 0 1110 274" width="1110" height="274" font-family="Arial">
  <defs><marker id="faA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="80" width="144" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="80" y="118" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">db.orders</text>
  <text x="80" y="146" text-anchor="middle" font-size="16" fill="#555">collection</text>

  <line x1="154" y1="125" x2="188" y2="125" stroke="#b85a2b" stroke-width="3" marker-end="url(#faA)"/>

  <rect x="192" y="64" width="176" height="122" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="280" y="96" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">$match</text>
  <text x="280" y="122" text-anchor="middle" font-size="16" fill="#404040">Oct 2026 (VN)</text>
  <rect x="214" y="138" width="132" height="30" rx="6" fill="#2f7d4f"/>
  <text x="280" y="159" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">uses index ✓</text>

  <line x1="370" y1="125" x2="404" y2="125" stroke="#b85a2b" stroke-width="3" marker-end="url(#faA)"/>

  <rect x="408" y="64" width="138" height="122" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="477" y="106" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">$facet</text>
  <text x="477" y="134" text-anchor="middle" font-size="16" fill="#555">1 read pass</text>
  <text x="477" y="158" text-anchor="middle" font-size="16" fill="#555">3 sub-pipelines</text>

  <line x1="548" y1="100" x2="590" y2="41" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#faA)"/>
  <line x1="548" y1="125" x2="590" y2="125" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#faA)"/>
  <line x1="548" y1="150" x2="590" y2="209" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#faA)"/>

  <rect x="594" y="8" width="276" height="66" rx="10" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="732" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">tongQuan</text>
  <text x="732" y="60" text-anchor="middle" font-size="16" fill="#404040">203 orders · 3.46B VND</text>

  <rect x="594" y="92" width="276" height="66" rx="10" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="732" y="118" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">theoTrangThai</text>
  <text x="732" y="144" text-anchor="middle" font-size="16" fill="#404040">$sortByCount '$status'</text>

  <rect x="594" y="176" width="276" height="66" rx="10" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="732" y="202" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">top3ThanhPho</text>
  <text x="732" y="228" text-anchor="middle" font-size="16" fill="#404040">Cần Thơ, Đà Nẵng, Hà Nội</text>

  <line x1="872" y1="41" x2="914" y2="100" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#faA)"/>
  <line x1="872" y1="125" x2="914" y2="125" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#faA)"/>
  <line x1="872" y1="209" x2="914" y2="150" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#faA)"/>

  <rect x="918" y="58" width="184" height="134" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1010" y="92" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">1 BSON doc</text>
  <text x="1010" y="118" text-anchor="middle" font-size="16" fill="#404040">3 result arrays</text>
  <rect x="940" y="138" width="140" height="32" rx="6" fill="#c0392b"/>
  <text x="1010" y="160" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">must &lt; 16 MB</text>

  <text x="732" y="266" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Sub-pipelines work on the stream — no index inside $facet</text>
</svg>`;

/* Icon nét mảnh dùng cho icards. */
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791', 42);
const icoCal = iconSvg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>', '#c0392b', 42);
const icoBranch = iconSvg('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M6 8.5v7M8.5 6H15.5M18 8.5c0 4-3 5.5-9.5 6.5"/>', '#e08a1e', 42);
const icoGrid = iconSvg('<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>', '#2f7d4f', 42);
const icoFunnel = iconSvg('<path d="M3 5h18l-7 8v6l-4-2v-4z"/>', '#2f7d4f', 38);
const icoAlert = iconSvg('<path d="M12 3L2 20h20z"/><path d="M12 10v4M12 17h.01"/>', '#e08a1e', 38);
const icoScale = iconSvg('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>', '#c0392b', 38);

export const slides = lamDeck({ chuong: 'Chapter 5 — The aggregation pipeline', bai: '5.3' }, [
  {
    cover: true,
    t: 'Expressions: $cond, dates,<br>$facet and $bucket',
    sub: 'Time zones, calendar arithmetic, array calculations,<br>value distributions &amp; one-pass dashboards.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
${box('Stages vs. expressions', '<b>Stages</b> (<code class="i">$match</code>, <code class="i">$group</code>, <code class="i">$project</code>) decide <i>what happens to the stream</i>; <b>expressions</b> decide <i>what is computed for each document</i>.', 'lam')}
${icards([
  [icoClock, 'Dates &amp; time zones', 'Why UTC-only grouping shifts daily and monthly totals by hundreds — and how <code class="i">timezone</code> fixes it.'],
  [icoCal, 'Calendar arithmetic', '<code class="i">$dateAdd</code>, <code class="i">$dateDiff</code>, safe parsing with <code class="i">onError</code>, and the 2012 Azure leap-day outage.'],
  [icoBranch, 'Logic, nulls &amp; arrays', '<code class="i">$switch</code>, <code class="i">$cond</code>, defending <code class="i">$concat</code> with <code class="i">$ifNull</code>, and <code class="i">$reduce</code>/<code class="i">$filter</code>/<code class="i">$map</code> without <code class="i">$unwind</code>.'],
  [icoGrid, 'Buckets &amp; dashboards', '<code class="i">$bucket</code> / <code class="i">$bucketAuto</code> for value distributions, and <code class="i">$facet</code> for a full dashboard in one read.'],
], 2)}
${box('Most important part', 'Date handling is the #1 source of wrong numbers in production reports — in MongoDB and every other database.', '')}`,
  },

  {
    t: 'Everyday example: the night-shift shop',
    body: `
${nightShift()}
<p style="font-size:22px;margin:0">A Hà Nội convenience store stays open all night. MongoDB stores every receipt in <b>UTC</b> — 7 hours behind. Cutting the day at UTC midnight drops the last 7 hours of 31 Dec and adds the first 7 hours of 1 Jan.</p>
${two(
  box('Not a math bug', 'Nobody added wrong; the day was simply cut at the <b>wrong clock</b> (07:00 Hà Nội instead of 00:00).', 'do2'),
  box('The complete fix', 'Use <b>17:00 UTC</b> in <code class="i">$match</code> and <code class="i">timezone: \'Asia/Ho_Chi_Minh\'</code> — never hard-code <code class="i">+7</code>.', 'xanh')
)}`,
  },

  {
    t: 'The time zone trap, measured',
    body: `
${runMongo(`db.don.aggregate([
  { $match: { ngay: { $gte: ISODate('2025-12-31T00:00:00Z'),
                      $lt:  ISODate('2026-01-02T00:00:00Z') } } },
  { $facet: {
    theoUTC: [{ $group: { _id: { $dateToString: { date: '$ngay', format: '%Y-%m-%d' } },
      n: { $sum: 1 } } }, { $sort: { _id: 1 } }],
    theoGioVN: [{ $group: { _id: { $dateToString: { date: '$ngay', format: '%Y-%m-%d',
      timezone: 'Asia/Ho_Chi_Minh' } }, n: { $sum: 1 } } }, { $sort: { _id: 1 } }]
  } }
])`, `[{ theoUTC:   [ { _id: '2025-12-31', n: 1480 }, { _id: '2026-01-01', n: 1429 } ],
   theoGioVN: [ { _id: '2025-12-31', n: 1051 },
                { _id: '2026-01-01', n: 1434 },
                { _id: '2026-01-02', n: 424  } ] }]`, { hl: [8], hlOut: [1, 2, 4] })}
${box('Same orders, completely different daily totals', '31 Dec shows <b>1,480</b> in UTC vs <b>1,051</b> in Vietnam time — and a <b>third day</b> (<code class="i">2026-01-02: 424</code>) appears because the last 7 UTC hours of 1 Jan are already 2 Jan in Hà Nội.', 'do2')}`,
  },

  {
    t: 'Monthly reports need TWO timezone fixes',
    body: `
${mongosh(`const thang = (tz) => db.don.aggregate([
  { $match: { trangThai: { $in: ['PAID', 'SHIPPED', 'DELIVERED'] },
    ngay: { $gte: ISODate('2025-12-31T17:00:00Z'), $lt: ISODate('2026-03-31T17:00:00Z') } } },
  { $group: { _id: { $dateTrunc: { date: '$ngay', unit: 'month', timezone: tz } },
    n: { $sum: 1 } } },
  { $sort: { _id: 1 } }
]).toArray().map((d) => d._id.toISOString().slice(0, 16) + ' → ' + d.n);
({ khongTimezone: thang('UTC'), timezoneVN: thang('Asia/Ho_Chi_Minh') })`, { sm: true, hl: [3, 4] })}
${two(
  term(`{ khongTimezone: [
    '2025-12-01T00:00 → 378',
    '2026-01-01T00:00 → 38678',
    '2026-02-01T00:00 → 34951',
    '2026-03-01T00:00 → 37853' ],
  timezoneVN: [
    '2025-12-31T17:00 → 38726',
    '2026-01-31T17:00 → 34921',
    '2026-02-28T17:00 → 38213' ] }`, { sm: true, hl: [2, 7] }),
  cot(
    box('Without timezone (UTC)', 'Invents a <b>fake December (378 orders)</b> from Jan 1 00:00–07:00 VN and shifts every month’s total.', 'do2'),
    box('With Asia/Ho_Chi_Minh', 'Each month starts at <b>17:00 UTC</b> of the previous day (= 00:00 VN). Using an Olson name also handles daylight saving.', 'xanh')
  )
)}`,
  },

  {
    t: 'Weeks start on Sunday — unless you say Monday',
    body: `
${runMongo(`db.don.aggregate([
  { $match: { ngay: { $gte: ISODate('2026-03-01T17:00:00Z'),
                      $lt:  ISODate('2026-03-15T17:00:00Z') } } },
  { $group: { _id: { $dateTrunc: { date: '$ngay', unit: 'week',
    startOfWeek: 'monday', timezone: 'Asia/Ho_Chi_Minh' } }, n: { $sum: 1 } } },
  { $sort: { _id: 1 } }
])`, `[ { _id: ISODate('2026-03-01T17:00:00.000Z'), n: 9792 },
  { _id: ISODate('2026-03-08T17:00:00.000Z'), n: 10057 } ]`, { hl: [5] })}
${bang(['Report part', 'MongoDB default', 'Fix for Vietnam reports'], [
  ['$match boundaries', 'UTC midnight (<code class="i">T00:00:00Z</code>)', 'Previous day <code class="i">T17:00:00Z</code> (= 00:00 VN)'],
  ['Date grouping', 'UTC (<code class="i">$dateTrunc</code>, <code class="i">$dateToString</code>, <code class="i">$hour</code>)', '<code class="i">timezone: \'Asia/Ho_Chi_Minh\'</code> (not <code class="i">+07:00</code>)'],
  ['Weekly buckets', '<code class="i">startOfWeek: \'sunday\'</code>', '<code class="i">startOfWeek: \'monday\'</code>'],
], { crit: true, co: 19 })}`,
  },

  {
    t: 'Date arithmetic: let the server count days',
    body: `
${runMongo(`db.aggregate([{ $documents: [{}] }, { $project: {
  cong1NamTu29_2:    { $dateAdd: { startDate: ISODate('2012-02-29'), unit: 'year',  amount: 1 } },
  cong1ThangTu31_1:  { $dateAdd: { startDate: ISODate('2026-01-31'), unit: 'month', amount: 1 } },
  ghepTay_29_2_2013: { $dateFromParts: { year: 2013, month: 2, day: 29 } },
  soNgay: { $dateDiff: { startDate: ISODate('2026-01-01'),
                         endDate:   ISODate('2026-11-24'), unit: 'day' } }
} }])`, `[ {
  cong1NamTu29_2:    ISODate('2013-02-28T00:00:00.000Z'),
  cong1ThangTu31_1:  ISODate('2026-02-28T00:00:00.000Z'),
  ghepTay_29_2_2013: ISODate('2013-03-01T00:00:00.000Z'),
  soNgay: Long('327')
} ]`, { hl: [2, 3, 4], hlOut: [2, 3, 4] })}
${two(
  box('$dateAdd & $dateDiff know the calendar', '29 Feb 2012 + 1 year → <b>28 Feb 2013</b>; 31 Jan + 1 month → <b>28 Feb</b>; <code class="i">$dateDiff</code> counts <b>327</b> days.', 'xanh'),
  box('$dateFromParts silently rolls over', 'Assembling <b>2013-02-29</b> by hand quietly becomes <b>2013-03-01</b> — no error, wrong date.', 'do2')
)}`,
  },

  {
    t: 'Parsing date strings safely with onError',
    body: `
${vsd(
  mongosh(`db.aggregate([
  { $documents: [{ s: '2013-02-29' }] },
  { $project: { d: { $dateFromString:
    { dateString: '$s' } } } }
])`, { sm: true }) + '<div style="height:8px"></div>' +
  term(`MongoServerError: PlanExecutor error ...
Error parsing date string '2013-02-29';
11: The parsed date was invalid '\\u0000'`, { sm: true, hl: [1, 2] }),
  mongosh(`db.aggregate([
  { $documents: [{ s: '2013-02-29' },
                 { s: '2026-11-24' }] },
  { $project: { s: 1, d: { $dateFromString: {
    dateString: '$s', onError: 'NGÀY SAI'
  } } } }
])`, { sm: true, hl: [5] }) + '<div style="height:8px"></div>' +
  term(`[ { s: '2013-02-29', d: 'NGÀY SAI' },
  { s: '2026-11-24',
    d: ISODate('2026-11-24T00:00:00.000Z') } ]`, { sm: true, hl: [1] }),
  '✗ Without onError — whole pipeline fails',
  '✓ With onError — bad row marked, job survives'
)}
${box('Why it matters in nightly reports', 'One invalid date string in an imported file aborts the entire aggregation. With <code class="i">onError</code>, a bad row becomes a visible marker instead of waking someone up at 03:00.', 'lam')}`,
  },

  {
    t: 'Real incident: Microsoft Azure, 29 Feb 2012',
    body: `
${azureOutage()}
${two(
  box('Root cause (Microsoft Azure RCA)', 'Azure’s guest agent generated a 1-year transfer certificate by <b>taking the current date and adding 1 to its year</b>. On leap day that produced <b>29 Feb 2013</b>, crashing VM agents across clusters worldwide.', 'do2'),
  box('How to defend your code', 'Never do calendar math by editing date parts. Use calendar-aware functions (<code class="i">$dateAdd</code> in MongoDB, <code class="i">java.time</code> or a date library in app code) — and explicitly test <b>29 Feb</b> and <b>31st of a month</b>.', 'xanh')
)}`,
  },

  {
    t: 'Conditions: $switch and $cond',
    body: `
${mongosh(`db.orders.aggregate([
  { $project: {
    hang: { $switch: { branches: [
      { case: { $gte: ['$total', NumberDecimal('50000000')] }, then: 'lớn' },
      { case: { $gte: ['$total', NumberDecimal('5000000')]  }, then: 'vừa' }
    ], default: 'nhỏ' } },
    coGiaoHang: { $cond: [{ $in: ['$status', ['SHIPPED']] }, 1, 0] } } },
  { $group: { _id: '$hang', soDon: { $sum: 1 }, dangGiao: { $sum: '$coGiaoHang' } } },
  { $sort: { soDon: -1 } }
])`, { sm: true, hl: [4, 5, 7] })}
${two(
  term(`[
  { _id: 'nhỏ', soDon: 1141, dangGiao: 285 },
  { _id: 'vừa', soDon: 613,  dangGiao: 165 },
  { _id: 'lớn', soDon: 246,  dangGiao: 72  }
]`, { sm: true }),
  `<ul style="font-size:20px;gap:6px">
  <li>${c('$switch')} tests branches <b>in order</b> and picks the first match — put the <b>larger threshold first</b> (50M before 5M)</li>
  <li>${c('$cond: [if, then, else]')} turns “is SHIPPED” into <b>1 or 0</b> so ${c('$sum')} counts it</li>
  <li>Compare ${c('Decimal128')} against ${c("NumberDecimal('...')")} to keep thresholds exact</li>
</ul>`
)}
${box('', '<b>Pattern:</b> conditional counting in MongoDB = <code class="i">$sum</code> over a <code class="i">$cond</code> returning <code class="i">1</code> or <code class="i">0</code>.', 'lam')}`,
  },

  {
    t: 'Trap: one missing field turns $concat into null',
    body: `
${runMongo(`db.customers.aggregate([
  { $match: { _id: { $in: ['KH0004', 'KH0005', 'KH0008'] } } },
  { $sort: { _id: 1 } },
  { $project: { _id: 0,
    sai:  { $concat: ['$name', ' — ', '$phone'] },
    dung: { $concat: ['$name', ' — ', { $ifNull: ['$phone', 'chưa có số'] }] } } }
])`, `[
  { sai: 'Bùi Thu Linh — 0944505007', dung: 'Bùi Thu Linh — 0944505007' },
  { sai: null, dung: 'Bùi Văn Khoa — chưa có số' },
  { sai: null, dung: 'Vũ Thu Khoa — chưa có số' }
]`, { hl: [5, 6], hlOut: [3, 4] })}
${vsd(
  `<p style="font-size:19px;margin:0">Any missing or ${c('null')} argument turns the whole ${c('$concat')} (or ${c('$add')}) into <b>null</b> — wiping out the customer’s name too.</p>`,
  `<p style="font-size:19px;margin:0">Wrap optional fields with ${c('$ifNull')} (e.g. ${c("'chưa có số'")}), or enforce defaults in the schema (Lesson 1.3).</p>`
)}`,
  },

  {
    t: 'Array expressions: compute inside a document',
    body: `
${arrayExpr()}
${runMongo(`db.orders.aggregate([
  { $set: { tinhLai: { $reduce: { input: '$items', initialValue: NumberDecimal('0'),
    in: { $add: ['$$value', { $multiply: ['$$this.price', '$$this.qty'] }] } } } } },
  { $group: { _id: null, soDon: { $sum: 1 },
    lech: { $sum: { $cond: [{ $ne: ['$tinhLai', '$total'] }, 1, 0] } } } }
])`, `[ { _id: null, soDon: 2000, lech: 0 } ]`, { hl: [2, 3], hlOut: [1] })}
<p style="font-size:20px;margin:0"><b>0 mismatches out of 2,000 orders</b> — recomputing stored totals from <code class="i">$items</code> with <code class="i">$reduce</code> reconciles denormalized data (Lesson 3.3) cheaply without <code class="i">$unwind</code>.</p>`,
  },

  {
    t: '$filter, $map and $size in action',
    body: `
${mongosh(`db.orders.aggregate([
  { $match: { _id: 7 } },
  { $project: {
    soMon:  { $size: '$items' },
    monDat: { $filter: { input: '$items',
      cond: { $gte: ['$$this.price', NumberDecimal('1000000')] } } },
    tenMon: { $map: { input: '$items', in: '$$this.name' } } } },
  { $project: { soMon: 1, tenMon: 1, soMonTren1Trieu: { $size: '$monDat' } } }
])`, { sm: true, hl: [4, 5, 6, 7] })}
${two(
  term(`[ {
  _id: 7, soMon: 4,
  tenMon: [
    'Khoá học trực tuyến số 16',
    'Khoá học trực tuyến số 23',
    'Khoá học trực tuyến số 12',
    'Bàn phím cơ' ],
  soMonTren1Trieu: 0
} ]`, { sm: true }),
  cot(
    box('$field vs $$variable', 'Single <code class="i">$</code> reads a document field (<code class="i">$items</code>). Double <code class="i">$$</code> reads a loop variable (<code class="i">$$this</code>, <code class="i">$$value</code>).', 'lam'),
    box('When to skip $unwind', 'Use <b>array expressions</b> to compute <i>inside one document</i>. Use <code class="i">$unwind</code> (Lesson 5.2) only when grouping <i>across</i> documents.', 'xanh')
  )
)}`,
  },

  {
    t: '$bucket: fixed ranges and the default trap',
    body: `
${runMongo(`db.orders.aggregate([{ $bucket: { groupBy: '$total', boundaries: [0, 1000000, 5000000] } }])`,
`MongoServerError: PlanExecutor error during aggregation :: caused by ::
$switch could not find a matching branch for an input, and no default was specified.`, { hlOut: [1, 2] })}
${runMongo(`db.orders.aggregate([{ $bucket: { groupBy: '$total',
  boundaries: [0, 1000000, 5000000, 20000000, 50000000],
  default: 'từ 50 triệu',
  output: { soDon: { $sum: 1 }, doanhThu: { $sum: '$total' } } } }])`,
`[ { _id: 0,             soDon: 258, doanhThu: Decimal128('157144400')   },
  { _id: 1000000,       soDon: 883, doanhThu: Decimal128('2397031200')  },
  { _id: 5000000,       soDon: 310, doanhThu: Decimal128('2903660000')  },
  { _id: 20000000,      soDon: 303, doanhThu: Decimal128('10239977600') },
  { _id: 'từ 50 triệu', soDon: 246, doanhThu: Decimal128('21229146400') } ]`, { hl: [3], hlOut: [5] })}
<p style="font-size:19px;margin:0">Each bucket is <b>[lower, next)</b>. MongoDB rewrites <code class="i">$bucket</code> into <code class="i">$group</code> + <code class="i">$switch</code> — so any value outside <code class="i">boundaries</code> crashes without <code class="i">default</code>.</p>`,
  },

  {
    t: 'The long tail — and $bucketAuto quartiles',
    body: `
${bucketChart()}
${bang(['Criterion', '$bucket', '$bucketAuto'], [
  ['Boundaries', 'You choose <code class="i">boundaries: [...]</code>', 'MongoDB picks ranges automatically'],
  ['Bucket counts', 'Uneven — exposes skew &amp; long tail', 'Roughly equal (502, 500, 500, 498)'],
  ['Outliers', '<span class="do">Error</span> unless <code class="i">default</code> is given', 'Always included (no <code class="i">default</code> needed)'],
  ['Best for', 'Known business tiers (0–1M–5M–50M)', 'Exploring unknown data / quartiles'],
], { crit: true, co: 19 })}
${mongosh(`db.orders.aggregate([{ $bucketAuto: { groupBy: '$total', buckets: 4 } }])`, { sm: true })}`,
  },

  {
    t: '$facet: one read, one dashboard',
    body: `
${facetArch()}
${icards([
  [icoFunnel, 'Filter before $facet', 'Put <code class="i">$match</code> first so MongoDB uses an index and shrinks the stream before branching.'],
  [icoAlert, 'No index inside', 'Sub-pipelines work on the in-memory stream — never scan a whole collection inside a facet.'],
  [icoScale, 'Stay under 16 MB', 'All facets return in <b>one document</b>. Keep outputs small (counts, top N — never full lists).'],
], 3)}`,
  },

  {
    t: '$facet in action: October 2026 dashboard',
    body: `
${runMongo(`db.orders.aggregate([
  { $match: { createdAt: { $gte: ISODate('2026-09-30T17:00:00Z'), $lt: ISODate('2026-10-31T17:00:00Z') } } },
  { $facet: {
    tongQuan:      [{ $group: { _id: null, soDon: { $sum: 1 }, doanhThu: { $sum: '$total' } } },
                    { $project: { _id: 0 } }],
    theoTrangThai: [{ $sortByCount: '$status' }],
    top3ThanhPho:  [{ $group: { _id: '$shipTo.city', n: { $sum: 1 } } },
                    { $sort: { n: -1, _id: 1 } }, { $limit: 3 }]
  } }
])`, `[{ tongQuan:      [ { soDon: 203, doanhThu: Decimal128('3459058800') } ],
   theoTrangThai: [ { _id: 'PAID', count: 90 }, { _id: 'SHIPPED', count: 56 },
                    { _id: 'PENDING', count: 32 }, { _id: 'CANCELLED', count: 25 } ],
   top3ThanhPho:  [ { _id: 'Cần Thơ', n: 44 }, { _id: 'Đà Nẵng', n: 40 },
                    { _id: 'Hà Nội', n: 37 } ] }]`, { hl: [2, 3] })}
${box('', '<b>One pass over Oct 2026:</b> Vietnam-time bounds (<code class="i">30 Sep 17:00Z → 31 Oct 17:00Z</code>) filter with an index first, then compute all 3 tiles.', 'xanh')}`,
  },

  {
    t: 'At work: the report that changes at midnight',
    body: `
${box('The production bug', 'A Vietnamese client’s 07:00 daily sales email never matches the cash register. The previous developer grouped with <code class="i">$dateToString</code> without <code class="i">timezone</code> and filtered with <code class="i">new Date()</code> minus 24 hours.', 'do2')}
${two(
  cot(
    `<p style="font-size:21px;font-weight:800;color:#245077;margin:0">The 3-part fix a reviewer expects</p>`,
    steps([
      'Compute <b>$match</b> boundaries as <b>midnight Vietnam time</b> (in code or with <code class="i">$dateTrunc</code>)',
      'Pass <code class="i">timezone: \'Asia/Ho_Chi_Minh\'</code> to <b>every</b> grouping expression',
      'Add a test with orders at <b>23:30</b> and <b>00:30</b> Vietnam time',
    ])
  ),
  cot(
    box('One shared constant', 'Store the reporting time zone in <b>one constant</b> — it is a business rule, not an implementation detail.', 'xanh'),
    box('Same problem in SQL', 'See <b>PostgreSQL 2.3 — Dates and times</b> (<code class="i">timestamptz</code>, <code class="i">AT TIME ZONE</code>).', 'lam')
  ), 'r64'
)}
${box('Interview favourite', '<b>“Dates are in UTC. How do you report by day in Vietnam?”</b> — Match at 17:00 UTC the day before (= 00:00 VN) and group with <code class="i">timezone</code> in <code class="i">$dateTrunc</code> / <code class="i">$dateToString</code>.', 'lam')}`,
  },

  {
    t: 'Practice: 3 exercises on CT Shop',
    body: `
${two(
  steps([
    '<b>Orders per hour of day</b> (VN time). Run again without <code class="i">timezone</code>: every hour shifts by 7 (20:00 → 13:00)!',
    'Add <code class="i">hanGiao</code> = <code class="i">createdAt</code> + 3 days, or <b>+4 days</b> on Sat/Sun VN time (<code class="i">$dayOfWeek</code>: 1 = Sun, 7 = Sat).',
    'One <code class="i">$facet</code> for the product page: price <code class="i">$bucket</code> (with <code class="i">default</code>!), count per category, 3 cheapest in stock.',
  ]),
  mongosh(`// 1. Orders by hour (Vietnam time)
{ $group: { _id: { $hour: { date: '$createdAt',
  timezone: 'Asia/Ho_Chi_Minh' } }, n: { $sum: 1 } } }
// 2. Weekend delivery +4 days, weekday +3
{ $set: { hanGiao: { $dateAdd: { startDate: '$createdAt',
  unit: 'day', amount: { $cond: [{ $in: [{ $dayOfWeek: {
    date: '$createdAt', timezone: 'Asia/Ho_Chi_Minh' } },
    [1, 7]] }, 4, 3] } } } } }
// 3. Product page $facet (default catches >= 10M!)
{ $facet: {
  gia: [{ $bucket: { groupBy: '$price', default: 'từ 10 triệu',
    boundaries: [0, 500000, 2000000, 10000000] } }],
  theoDanhMuc: [{ $sortByCount: '$category' }],
  reNhat: [{ $match: { stock: { $gt: 0 } } }, ...] } }`, { sm: true }), 'r46'
)}
${box('Done when…', 'Every date in your reports has an explicit <code class="i">timezone</code>, and you can explain every tile of a <code class="i">$facet</code> dashboard.', 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why should you use <code class="i">$dateAdd</code> instead of adding 1 to the year — and which 2012 outage proved it?</li>
<li>What happens to <code class="i">$concat</code> when one field is missing, and how do you guard against it?</li>
<li>What is the real cost and size limit of <code class="i">$facet</code> — and where must <code class="i">$match</code> go?</li>
</ol>
${box('Answers', '1) Calendar edge cases like 29 Feb and the 31st; Microsoft Azure’s 29 Feb 2012 outage failed on “year + 1” → 29 Feb 2013.<br>2) The whole string becomes <code class="i">null</code>; wrap optional fields with <code class="i">$ifNull</code>.<br>3) One read of the input, but sub-pipelines cannot use indexes and the single output doc must stay under 16 MB — always filter with <code class="i">$match</code> before <code class="i">$facet</code>.', 'xanh')}`,
  },

  {
    t: 'Summary — Lesson 5.3',
    body: `
${hub(['MongoDB', 'Expressions'], [
  { t: 'Time zones', s: '$match + timezone in group', mau: '#336791' },
  { t: '$dateAdd / $dateDiff', s: 'calendar math &amp; onError', mau: '#c0392b' },
  { t: '$switch &amp; $cond', s: 'first match &amp; 1/0 count', mau: '#e08a1e' },
  { t: '$ifNull', s: 'guards $concat from null', mau: '#b85a2b' },
  { t: '$reduce / $filter / $map', s: 'array math, no $unwind', mau: '#2f7d4f' },
  { t: '$bucket &amp; $facet', s: 'default outlier; 1-pass &lt;16MB', mau: '#336791' },
], { h: 390, bw: 300, bh: 68, fs: 20 })}
${box('Takeaway &amp; next', 'Dates are UTC: always put Vietnam-time boundaries in <code class="i">$match</code> and <code class="i">timezone</code> in every grouping expression. Compare with <b>PostgreSQL 2.3 — Dates and times</b> · Next: <b>Lesson 5.4</b>.', 'lam')}`,
  },
]);
