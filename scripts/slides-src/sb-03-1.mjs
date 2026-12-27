/**
 * sb-03-1 — Spring Boot · Chapter 3 · Lesson 3.1 "The IoC container and beans" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Output chạy thật: MiniContainer (Temurin 21.0.12.1) & IocApp (Spring Boot 4.1.2 / Spring Framework 7.0.10).
 */
import { lamDeck, java, term, bang, two, cot, box, cards, icards, iconSvg, hub, layers, flow, kw, vsd, c, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-03-1',
  code: 'SB 3.1',
  title: 'The IoC container and beans',
  sub: '50-line MiniContainer · BeanDefinition · ApplicationContext · @Lazy · 4 startup phases',
};

/* Sơ đồ 1 (Slide 3): Ví dụ bếp nhà hàng — ẩn dụ IoC trước khi định nghĩa. */
const kitchenSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="kArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="kArrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="12" y="14" width="286" height="186" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="155" y="64" text-anchor="middle" font-size="40">👩‍🍳</text>
  <text x="155" y="106" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">Head Chef</text>
  <text x="155" y="136" text-anchor="middle" font-size="18" fill="#555">= your class (@Service)</text>
  <text x="155" y="170" text-anchor="middle" font-size="17" fill="#336791" font-weight="700">never goes to the market</text>

  <line x1="302" y1="107" x2="392" y2="107" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#kArr)"/>
  <text x="347" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">declares</text>

  <rect x="398" y="10" width="308" height="194" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="552" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Kitchen Board</text>
  <text x="552" y="70" text-anchor="middle" font-size="17" fill="#555">= constructor parameters</text>
  <rect x="424" y="86" width="256" height="102" rx="10" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="444" y="114" font-size="18" fill="#404040">• fish sauce</text>
  <text x="444" y="142" font-size="18" fill="#404040">• shallots</text>
  <text x="444" y="170" font-size="18" fill="#404040">• a sous-chef</text>

  <line x1="800" y1="78" x2="710" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#kArr)"/>
  <text x="755" y="66" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">reads</text>
  <line x1="800" y1="138" x2="710" y2="138" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#kArrG)"/>
  <text x="755" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">supplies</text>

  <rect x="806" y="14" width="292" height="186" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="952" y="64" text-anchor="middle" font-size="40">🧑‍💼</text>
  <text x="952" y="106" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">Manager</text>
  <text x="952" y="136" text-anchor="middle" font-size="18" fill="#555">= IoC Container</text>
  <text x="952" y="170" text-anchor="middle" font-size="17" fill="#1f6b40" font-weight="700">delivers before opening</text>

  <rect x="12" y="218" width="1086" height="46" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="248" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Missing fish sauce? The restaurant does NOT open — never discover it mid-order!</text>
</svg>`;

/* Sơ đồ 2 (Slide 4): Gọi new thủ công vs IoC container dựng đồ thị. */
const whoCallsNewSvg = () => `<svg viewBox="0 0 1110 274" width="1110" height="274" font-family="Arial">
  <defs>
    <marker id="wArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#404040"/>
    </marker>
    <marker id="wArrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="8" y="6" width="520" height="262" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="268" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Without a container: YOU call new</text>
  <rect x="30" y="54" width="476" height="150" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="48" y="85" font-size="17" fill="#333" font-family="Menlo,monospace">var repo = new JdbcBookingRepo();</text>
  <text x="48" y="115" font-size="17" fill="#333" font-family="Menlo,monospace">var clock = new SystemClock();</text>
  <text x="48" y="145" font-size="17" fill="#333" font-family="Menlo,monospace">var svc = new BookingService(repo, clock);</text>
  <text x="48" y="175" font-size="17" fill="#333" font-family="Menlo,monospace">var ctl = new BookingController(svc);</text>
  <text x="268" y="238" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Right order, once each — rewrite in every test</text>

  <line x1="534" y1="137" x2="570" y2="137" stroke="#404040" stroke-width="4" marker-end="url(#wArr)"/>

  <rect x="578" y="6" width="524" height="262" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="840" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">With IoC: container builds the graph</text>
  <rect x="606" y="54" width="210" height="40" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="711" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">BookingController</text>
  <line x1="818" y1="74" x2="862" y2="74" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#wArrG)"/>
  <rect x="866" y="54" width="208" height="40" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="970" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">BookingService</text>

  <path d="M 920 94 L 920 111 L 711 111 L 711 125" fill="none" stroke="#2f7d4f" stroke-width="2.4" marker-end="url(#wArrG)"/>
  <line x1="970" y1="94" x2="970" y2="125" stroke="#2f7d4f" stroke-width="2.4" marker-end="url(#wArrG)"/>

  <rect x="606" y="128" width="210" height="40" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="711" y="154" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">BookingRepo</text>
  <rect x="866" y="128" width="208" height="40" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="970" y="154" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">TimeSource</text>

  <rect x="606" y="182" width="468" height="36" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="840" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">+ DB pool · JSON mapper · tx manager · web server</text>
  <text x="840" y="248" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Classes only declare needs — container wires all</text>
</svg>`;

/* Sơ đồ 3 (Slide 5): Ba cấu trúc dữ liệu bên trong MiniContainer. */
const miniStructsSvg = () => `<svg viewBox="0 0 1110 138" width="1110" height="138" font-family="Arial">
  <rect x="4" y="6" width="348" height="126" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="178" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077" font-family="Menlo,monospace">1. definitions</text>
  <text x="178" y="66" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">Map&lt;Class&lt;?&gt;, Class&lt;?&gt;&gt;</text>
  <text x="178" y="94" text-anchor="middle" font-size="17" fill="#555">BookingRepo → JdbcBookingRepo</text>
  <text x="178" y="118" text-anchor="middle" font-size="16" fill="#245077" font-weight="700">lookup by class or interface</text>

  <rect x="381" y="6" width="348" height="126" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">2. singletons</text>
  <text x="555" y="66" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">Map&lt;Class&lt;?&gt;, Object&gt;</text>
  <text x="555" y="94" text-anchor="middle" font-size="17" fill="#555">cache of already-built beans</text>
  <text x="555" y="118" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">one instance per container</text>

  <rect x="758" y="6" width="348" height="126" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="932" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">3. creating</text>
  <text x="932" y="66" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">Deque&lt;Class&lt;?&gt;&gt;</text>
  <text x="932" y="94" text-anchor="middle" font-size="17" fill="#555">stack of in-progress builds</text>
  <text x="932" y="118" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">detects A → B → A cycles</text>
</svg>`;

/* Sơ đồ 4 (Slide 7): Đồ thị phụ thuộc DFS và phát hiện vòng. */
const dfsGraphSvg = () => `<svg viewBox="0 0 540 272" width="540" height="272" font-family="Arial">
  <defs>
    <marker id="dArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="145" y="6" width="250" height="46" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="270" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">BookingController</text>
  <circle cx="395" cy="14" r="14" fill="#e08a1e"/><text x="395" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">4</text>

  <line x1="270" y1="52" x2="270" y2="74" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#dArr)"/>

  <rect x="155" y="76" width="230" height="46" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="270" y="105" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">BookingService</text>
  <circle cx="385" cy="84" r="14" fill="#e08a1e"/><text x="385" y="90" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">3</text>

  <line x1="225" y1="122" x2="145" y2="148" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#dArr)"/>
  <line x1="315" y1="122" x2="395" y2="148" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#dArr)"/>

  <rect x="10" y="150" width="244" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="132" y="174" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">JdbcBookingRepo</text>
  <text x="132" y="196" text-anchor="middle" font-size="16" fill="#555">via BookingRepo</text>
  <circle cx="252" cy="158" r="14" fill="#2f7d4f"/><text x="252" y="164" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">1</text>

  <rect x="286" y="150" width="234" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="403" y="174" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">SystemClock</text>
  <text x="403" y="196" text-anchor="middle" font-size="16" fill="#555">via TimeSource</text>
  <circle cx="520" cy="158" r="14" fill="#2f7d4f"/><text x="520" y="164" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">2</text>

  <rect x="10" y="218" width="516" height="46" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="268" y="247" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Cycle refused: Invoice ⇄ Payment → error</text>
</svg>`;

/* Sơ đồ 5 (Slide 12): Dòng thời gian Eager singleton vs @Lazy. */
const eagerVsLazySvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <rect x="8" y="26" width="636" height="170" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="326" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Startup: inside SpringApplication.run()</text>
  <rect x="26" y="78" width="194" height="46" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="123" y="107" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">JdbcBookingRepo</text>
  <rect x="236" y="78" width="174" height="46" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="323" y="107" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">SystemClock</text>
  <rect x="426" y="78" width="200" height="46" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="526" y="107" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">BookingService</text>
  <text x="326" y="164" text-anchor="middle" font-size="18" fill="#1f6b40" font-weight="700">Non-lazy singletons built &amp; checked now (fail fast)</text>

  <line x1="664" y1="22" x2="664" y2="200" stroke="#b85a2b" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="664" y="17" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">deploy ready</text>

  <rect x="684" y="26" width="418" height="170" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="893" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Runtime (e.g. 2:00 a.m.)</text>
  <rect x="742" y="78" width="302" height="46" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="893" y="107" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">@Lazy ReportGenerator</text>
  <text x="893" y="164" text-anchor="middle" font-size="18" fill="#b85a2b" font-weight="700">Built only on first getBean() / use</text>
</svg>`;

/* Sơ đồ 6 (Slide 13): Quan hệ kế thừa BeanFactory → ApplicationContext. */
const bfVsAcSvg = () => `<svg viewBox="0 0 1110 100" width="1110" height="100" font-family="Arial">
  <defs>
    <marker id="inh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="10" width="286" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="151" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">BeanFactory</text>
  <text x="151" y="72" text-anchor="middle" font-size="16" fill="#555">getBean() · lazy · core</text>

  <line x1="378" y1="50" x2="298" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#inh)"/>
  <text x="338" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">extends</text>

  <rect x="382" y="10" width="356" height="80" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="560" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">ApplicationContext</text>
  <text x="560" y="72" text-anchor="middle" font-size="16" fill="#555">eager · events · Environment · i18n</text>

  <line x1="818" y1="50" x2="742" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#inh)"/>
  <text x="780" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">impl</text>

  <rect x="822" y="10" width="280" height="80" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="962" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Spring Boot</text>
  <text x="962" y="72" text-anchor="middle" font-size="16" fill="#555">Non-web / Web (+Tomcat)</text>
</svg>`;

/* Icon nét mảnh dùng cho icards (Slide 16 & Slide 18). */
const ico = {
  plug: iconSvg('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>', '#2f7d4f'),
  box: iconSvg('<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>', '#336791'),
  repeat: iconSvg('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>', '#e08a1e'),
  file: iconSvg('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h8"/><path d="M8 17h5"/>', '#b85a2b'),
  layers: iconSvg('<path d="m12 2 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>', '#336791'),
  clock: iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e'),
  tree: iconSvg('<circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M12 7.5V12m0 0-6 4.5M12 12l6 4.5"/>', '#2f7d4f'),
};

export const slides = lamDeck({ chuong: 'Chapter 3 — Spring core', bai: '3.1' }, [
  {
    cover: true,
    t: 'The IoC container<br>and beans',
    sub: 'Build a 50-line container in plain Java —<br>then open Spring Boot’s ApplicationContext.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
<li>Why manual ${c('new')} chains break down — <b>Inversion of Control</b> &amp; <b>Dependency Injection</b></li>
<li>How a <b>50-line Java container</b> builds dependencies, caches singletons, and catches cycles</li>
<li>What Spring’s real ${c('ApplicationContext')} stores: ${c('BeanDefinition')}, scope, ${c('@Lazy')}, and graph edges</li>
<li>${c('BeanFactory')} vs ${c('ApplicationContext')}, and the <b>four startup phases</b></li>
<li>How Spring compares with <b>Express &amp; NestJS</b> — plus 4 classic interview questions</li>
</ul>
${box('Goal', 'Replace “Spring magically injects my service” with a <b>concrete mental model</b> of what lives inside the container.', 'lam')}`,
  },

  {
    t: 'Everyday example first: a restaurant kitchen',
    body: `
${kitchenSvg()}
<p style="font-size:23px;margin:0">The head chef does not shop at the market. She writes her needs on the board, and the manager ensures everything is ready <b>before the doors open</b>.</p>
${two(
  box('In a real kitchen', 'If the fish sauce supplier failed to deliver, the restaurant <b>does not open</b> — you never find out halfway through a customer’s order.', 'do2'),
  box('In Spring Boot', 'Your classes declare dependencies in their constructor; the <b>container</b> builds and checks every bean before the app accepts traffic.', 'xanh'),
)}`,
  },

  {
    t: 'The problem: who calls new?',
    body: `
${whoCallsNewSvg()}
<p style="margin:0">${kw('IoC', 'Inversion of Control')} &nbsp; ${kw('DI', 'Dependency Injection')} &nbsp; <span class="nho">Martin Fowler (2004)</span></p>
${box('The Hollywood principle', '<b>“Don’t call us, we’ll call you.”</b> Instead of every class creating its own collaborators (and rewiring them in every test), classes declare what they need and a container builds the entire object graph.', 'lam')}`,
  },

  {
    t: 'MiniContainer (1/3): three structures & register()',
    body: `
${miniStructsSvg()}
${java(`public class MiniContainer {
    private final Map<Class<?>, Class<?>> definitions = new LinkedHashMap<>(); // type -> impl
    private final Map<Class<?>, Object> singletons = new HashMap<>();
    private final Deque<Class<?>> creating = new ArrayDeque<>();               // detect cycles

    void register(Class<?> impl) {
        if (!impl.isAnnotationPresent(Component.class))
            throw new IllegalArgumentException(impl + " is not a @Component");
        definitions.put(impl, impl);
        for (Class<?> itf : impl.getInterfaces()) definitions.put(itf, impl);  // by interface too
    }`, { sm: true, hl: [2, 3, 4, 10] })}
${box('Register interfaces too', `Registering ${c('JdbcBookingRepo')} maps both the concrete class and its ${c('BookingRepo')} interface — callers stay decoupled.`, 'xanh')}`,
  },

  {
    t: 'MiniContainer (2/3): recursive getBean()',
    body: `
${java(`<T> T getBean(Class<T> type) {
    Class<?> impl = definitions.get(type);
    if (impl == null) throw new IllegalStateException("No bean of type " + type.getSimpleName());
    Object existing = singletons.get(impl);
    if (existing != null) return type.cast(existing);
    if (creating.contains(impl))
        throw new IllegalStateException("Cycle: " + creating + " -> " + impl.getSimpleName());
    creating.push(impl);
    try {
        Constructor<?> ctor = impl.getDeclaredConstructors()[0];
        Object[] args = Arrays.stream(ctor.getParameterTypes()).map(this::getBean).toArray();
        Object bean = ctor.newInstance(args); singletons.put(impl, bean); return type.cast(bean);
    } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
    finally { creating.pop(); } }`, { sm: true, hl: [5, 6, 11, 12] })}
${flow([
  { t: '1. Cache hit?', s: 'return singleton', mau: '#336791' },
  { t: '2. Cycle check', s: 'in creating? throw', mau: '#c0392b' },
  { t: '3. Recurse deps', s: 'getBean() each arg', mau: '#e08a1e' },
  { t: '4. Build & cache', s: 'newInstance + put', mau: '#2f7d4f' },
], { h: 122, fs: 21 })}`,
  },

  {
    t: 'MiniContainer (3/3): real run & DFS build order',
    body: `
${two(
  cot(
    term(`$ java MiniContainer.java
getBean(BookingController):
  new JdbcBookingRepo(0 deps)
  new SystemClock(0 deps)
  new BookingService(2 deps)
  new BookingController(1 deps)
booking #101 for Lab Mạng at 2026-11-19T08:00
same service? true
Cycle: [class Payment, class Invoice] -> Invoice`, { sm: true, hl: [3, 4, 5, 6, 9], title: 'terminal · Temurin 21.0.12.1' }),
    cap('Real run: asking for BookingController builds its leaves first.'),
  ),
  dfsGraphSvg(),
)}
${cards([
  ['Graph sets build order', 'Depth-first walk of constructors: repo &amp; clock are constructed before service and controller.'],
  ['Interfaces decouple', `${c('BookingService')} asks for ${c('BookingRepo')} — swap a fake in tests without editing the service.`],
  ['Singletons &amp; cycles', `${c('same service? true')} (one per container). Constructor cycles have no valid order and must fail.`],
], 3)}`,
  },

  {
    t: 'What Spring’s real container adds',
    body: `
${hub(['Spring', 'Container'], [
  { t: 'BeanDefinition', s: 'recipes read before objects', mau: '#336791' },
  { t: 'Component scanning', s: 'finds @Component (lesson 3.3)', mau: '#2f7d4f' },
  { t: 'Scopes', s: 'singleton, prototype, web (3.4)', mau: '#e08a1e' },
  { t: 'Lifecycle callbacks', s: '@PostConstruct / @PreDestroy', mau: '#b85a2b' },
  { t: 'BeanPostProcessor', s: 'wraps proxies: @Transactional', mau: '#c0392b' },
  { t: 'Conditions &amp; Env', s: 'auto-config &amp; profiles (3.6–3.7)', mau: '#336791' },
], { h: 432, bw: 310, bh: 82, fs: 20 })}
<p style="font-size:21px;margin:0;text-align:center">Our 50-line toy proves the core idea; Spring adds <b>15+ years of production needs</b> on top.</p>`,
  },

  {
    t: 'Inside Spring Boot: four real beans',
    body: `
${java(`@Component class SystemClock {
    SystemClock() { System.out.println("   new SystemClock()"); }
    String now() { return "2026-11-19T08:00"; }
}
@Repository class JdbcBookingRepo {
    private final AtomicLong seq = new AtomicLong(100);
    JdbcBookingRepo() { System.out.println("   new JdbcBookingRepo()"); }
    long save(String lab) { return seq.incrementAndGet(); }
}
@Service class BookingService { // repo & clock injected via constructor
    BookingService(JdbcBookingRepo repo, SystemClock clock) {
        System.out.println("   new BookingService(repo, clock)"); /* … */ } }`, { sm: true, hl: [1, 5, 10] })}
${java(`@Component @Lazy class ReportGenerator {
    ReportGenerator() { System.out.println("   new ReportGenerator()  <- only now, because @Lazy"); }
    void print() { System.out.println("   report printed"); }
}`, { sm: true, hl: [1, 2] })}
${box('Same shape, real annotations', `Every constructor prints a line so we can watch <b>exactly when</b> Spring creates each bean — notice ${c('@Lazy')} on ${c('ReportGenerator')}.`, 'lam')}`,
  },

  {
    t: 'Inspecting ApplicationContext in IocApp',
    body: `
${java(`@SpringBootApplication public class IocApp {
    public static void main(String[] args) {
        System.out.println("1) before SpringApplication.run");
        ConfigurableApplicationContext ctx = new SpringApplicationBuilder(IocApp.class)
                .web(WebApplicationType.NONE).logStartupInfo(false).run(args);
        var factory = ctx.getBeanFactory();
        System.out.println("   bean definitions: " + ctx.getBeanDefinitionNames().length);
        // For bookingService, jdbcBookingRepo, systemClock, reportGenerator:
        BeanDefinition bd = factory.getBeanDefinition(name);   // scope, lazy, class
        String[] deps = factory.getDependenciesForBean(name);  // recorded graph edges
        System.out.println("3) " + ctx.getBean(BookingService.class).book("Lab Mạng"));
        ctx.getBean(ReportGenerator.class).print();            // first use triggers @Lazy
        ctx.close();
    }`, { sm: true, hl: [4, 5, 9, 10, 12] })}
${two(
  box('No web server needed', `${c('WebApplicationType.NONE')} boots the IoC container without Tomcat — fast and focused for inspecting beans.`, 'lam'),
  box('Recipes &amp; graph edges', `${c('getBeanDefinition()')} reveals scope and laziness; ${c('getDependenciesForBean()')} shows edges recorded while injecting.`, 'xanh'),
)}`,
  },

  {
    t: 'Real output: Spring Boot 4.1.2 / Framework 7.0.10',
    body: `
${term(`$ java … com.cuongthai.c3.ioc.IocApp
1) before SpringApplication.run
   new JdbcBookingRepo()
   new SystemClock()
   new BookingService(repo, clock)
2) context ready: AnnotationConfigApplicationContext
   bean definitions: 122
   bookingService   scope=singleton lazy=false class=BookingService deps=[jdbcBookingRepo, systemClock]
   jdbcBookingRepo  scope=singleton lazy=false class=JdbcBookingRepo deps=[]
   systemClock      scope=singleton lazy=false class=SystemClock deps=[]
   reportGenerator  scope=singleton lazy=true  class=ReportGenerator deps=[]
3) booking #101 for Lab Mạng at 2026-11-19T08:00
   same instance? true
4) first getBean(ReportGenerator):
   new ReportGenerator()  <- only now, because @Lazy
   report printed`, { sm: true, hl: [3, 4, 5, 7, 15], title: 'terminal · Spring Boot 4.1.2 · Spring Framework 7.0.10' })}
${cards([
  ['Eager singletons', '3 constructors ran <strong>inside</strong> SpringApplication.run(), before step 2.'],
  ['122 definitions', '4 are ours; 118 are Spring infra &amp; auto-config (HikariCP, txManager…).'],
  ['@Lazy &amp; graph', 'ReportGenerator waited for step 4; context recorded deps=[...].'],
], 3)}`,
  },

  {
    t: 'Eager singletons vs @Lazy: when beans are born',
    body: `
${eagerVsLazySvg()}
${vsd(
  `<p style="font-size:19px;margin:0">Marking beans ${c('@Lazy')} by habit hides a missing dependency or bad config until the <b>first customer hits it at 2 a.m.</b></p>`,
  `<p style="font-size:19px;margin:0">Keep singletons <b>eager</b> so startup fails fast at deploy time. Reserve ${c('@Lazy')} for expensive beans that are rarely needed.</p>`,
  '✗ Overusing @Lazy',
  '✓ Default eager singletons',
)}
<p style="font-size:20px;margin:0">Default bean name = lower-camelCase class name (${c('bookingService')}). Asking by type or by name returns the <b>same instance</b> (${c('same instance? true')}).</p>`,
  },

  {
    t: 'BeanFactory vs ApplicationContext',
    body: `
${bfVsAcSvg()}
${bang(['Aspect', 'BeanFactory', 'ApplicationContext'], [
  ['Role', 'Minimal low-level core interface', 'Extends BeanFactory — full application container'],
  ['Singleton timing', 'Lazy (created on demand via getBean)', '<span class="xanh">Eager at startup</span> — fail fast at deploy time'],
  ['Built-in services', 'Basic bean lookup &amp; wiring only', 'Events, Environment (properties/profiles), resources, i18n'],
  ['In Spring Boot', 'Internal backing factory', `${c('AnnotationConfigApplicationContext')} or Servlet web (+Tomcat)`],
], { crit: true, co: 19 })}
${box('🎤 Interviewer’s favourite one-liner', '“<b>BeanFactory</b> is lazy and basic; <b>ApplicationContext</b> is eager and full-featured, and it is what we actually use.”', 'lam')}`,
  },

  {
    t: 'Spring startup in four phases',
    body: `
${layers([
  { t: '1. Read recipes', s: 'scan · @Bean · auto-config', ben: 'BeanDefinition registry (no objects yet)', mau: '#336791' },
  { t: '2. Edit recipes', s: 'BeanFactoryPostProcessor', ben: 'resolves ${…} property placeholders', mau: '#e08a1e' },
  { t: '3. Build objects', s: 'ctor → inject → init → BPP', ben: 'deps first; BPP may wrap in a proxy', mau: '#2f7d4f' },
  { t: '4. Ready', s: 'Lifecycle beans start', ben: 'web server opens; ApplicationReadyEvent', mau: '#b85a2b' },
], { bh: 74, gap: 28, fs: 21, mui: ['definitions ready', 'recipes edited', 'singletons built'] })}
${box('Daily skill at work: APPLICATION FAILED TO START', 'Always read the <b>first</b> failure block in Spring’s log — it is the container telling you, before any user arrives, which recipe it could not complete.', 'do2')}`,
  },

  {
    t: 'Common traps: silent overwrites & cycles',
    giua: true,
    body: `
${vsd(
  `<p style="font-size:19px;margin:0">In our toy, ${c('definitions.put(itf, impl)')} <b>silently overwrites</b> the first implementation — behaviour depends on registration order.</p>`,
  `<p style="font-size:19px;margin:0">Spring <b>fails fast at startup</b> when two beans match one injection point — you must choose explicitly (${c('@Primary')} / ${c('@Qualifier')}, lesson 3.2).</p>`,
  '✗ Trap 1: Two implementations silently clobber',
  '✓ Fail fast on ambiguity',
)}
${vsd(
  `<p style="font-size:19px;margin:0">${c('Invoice(Payment)')} + ${c('Payment(Invoice)')} has no valid build order — caught by ${c('creating')} stack: ${c('Cycle: [class Payment, class Invoice] -> Invoice')}.</p>`,
  `<p style="font-size:19px;margin:0">Cycles are <b>detected, not solved</b>. Spring Boot refuses circular dependencies by default too (lesson 3.2) — fix the design instead.</p>`,
  '✗ Trap 2: Circular constructor dependency',
  '✓ Break the cycle in design',
)}
${box('One rule behind both traps', 'A good container <b>fails loudly at startup</b> instead of letting ambiguous or impossible wiring reach production.', 'lam')}`,
  },

  {
    t: 'Compared with Node.js: Express vs NestJS vs Spring',
    body: `
${bang(['Framework', 'How objects are wired', 'Best fit'], [
  ['Express (Node.js)', `No container — manual composition root: ${c('new BookingService(repo, sender)')}`, 'Small apps (perfectly fine)'],
  ['NestJS (Node.js)', `Spring-style IoC container with ${c('@Injectable()')} &amp; constructor injection`, 'Large Node codebases'],
  ['Spring Boot (Java)', `${c('ApplicationContext')} scans, reads recipes, builds eager singletons &amp; proxies`, 'Production Java backends'],
], { crit: true, co: 20 })}
${icards([
  [ico.plug, 'DI is a design pattern', 'Passing collaborators via constructors works even without a container — lesson 3.2 runs the plain composition-root version.'],
  [ico.box, 'A container automates DI', 'Once an app has dozens of services plus pools, JSON mappers, and transactions, a container removes tedious manual wiring.'],
], 2, { fs: 19 })}
${box('🎤 Good interview answer', '<b>“Dependency Injection is a pattern; an IoC container is one way to automate it.”</b>', 'xanh')}`,
  },

  {
    t: 'Practice (20 minutes) & one solution',
    body: `
${box('🧪 Hands-on tasks', `<ol style="margin:4px 0 0;font-size:19px">
<li>Add ${c('<T> List<T> getBeansOfType(Class<T> type)')} to ${c('MiniContainer')}.</li>
<li>Register a second ${c('TimeSource')} — make ${c('register()')} throw a clear error naming both classes.</li>
<li>In ${c('IocApp')}, print all bean definition names containing ${c('"transaction"')} (expect at least ${c('transactionManager')}).</li>
</ol>`, 'lam')}
${java(`<T> List<T> getBeansOfType(Class<T> type) {                // 1)
    return definitions.values().stream().distinct().filter(type::isAssignableFrom)
            .map(impl -> type.cast(getBean(impl))).toList();
}
// 2) register(): fail fast if an interface gets a second implementation
for (Class<?> itf : impl.getInterfaces()) {
    Class<?> old = definitions.putIfAbsent(itf, impl);
    if (old != null && old != impl)
        throw new IllegalStateException(itf.getSimpleName() + " has two implementations: "
                + old.getSimpleName() + ", " + impl.getSimpleName());
}
// 3) IocApp
Arrays.stream(ctx.getBeanDefinitionNames())
        .filter(n -> n.contains("transaction")).forEach(System.out::println);`, { sm: true, hl: [1, 7, 8, 14] })}`,
  },

  {
    t: 'Key terms at a glance',
    giua: true,
    body: `
${icards([
  [ico.repeat, 'IoC', 'The framework, not your code, creates objects and calls into them.'],
  [ico.box, 'Bean', 'An object whose creation, wiring, and lifecycle are managed by the Spring container.'],
  [ico.file, 'BeanDefinition', 'The recipe for a bean: class, scope, laziness, callbacks, and dependencies.'],
  [ico.layers, 'ApplicationContext', 'Spring’s full container: BeanFactory + eager singletons, events, Environment, resources.'],
  [ico.clock, '@Lazy', 'Create the bean on first use instead of during startup context refresh.'],
  [ico.tree, 'Composition root', 'The single place where an app without a container wires its objects by hand.'],
], 3, { fs: 19 })}
${box('Mental model', '“Spring manages the bean” = Spring reads its <b>BeanDefinition</b>, builds dependencies first, caches the singleton, and runs its lifecycle callbacks.', 'xanh')}`,
  },

  {
    t: 'Check yourself — interview questions',
    to: true,
    giua: true,
    body: `
<ol>
<li>What is <b>Inversion of Control</b>?</li>
<li>What is a <b>bean</b>?</li>
<li>${c('BeanFactory')} or ${c('ApplicationContext')} — which do we use and why?</li>
<li><b>When</b> are singleton beans created?</li>
</ol>
${box('Answers', `1) Objects declare dependencies instead of creating them; a container (or composition root) supplies them — DI is the main form. 2) An object managed by Spring, described by a ${c('BeanDefinition')}. 3) ${c('ApplicationContext')}: eager singletons (fail fast), events, Environment, messages. 4) During context refresh at startup (dependencies first), unless ${c('@Lazy')}.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>A container = <b>definitions</b> + <b>singleton cache</b> + <b>recursive build</b> (~50 lines in plain Java)</li>
<li>Spring separates recipes (${c('BeanDefinition')}) from objects, building <b>eager singletons</b> at startup so errors surface at deploy time</li>
<li>The context records the <b>dependency graph</b> and returns one instance per singleton bean</li>
<li>Use ${c('ApplicationContext')}; reach for ${c('@Lazy')} only with a clear reason</li>
</ul>
${box('Next — Lesson 3.2: Dependency Injection', `Constructor vs field injection, choosing between candidates (${c('@Primary')} / ${c('@Qualifier')}), a manual composition root, and why Spring refuses cycles.`, 'lam')}
<p class="nho" style="margin:0">Verified outputs: MiniContainer on Temurin 21.0.12.1 · IocApp on Spring Boot 4.1.2 / Spring Framework 7.0.10 · docs.spring.io</p>`,
  },
]);
