/**
 * MMA301 — chương 2 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MMA301) 2026-12-06T23:16.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 2,
  lessons: [
    {
      title: "2.3 — React Navigation: Stack, Bottom Tabs, Drawer, params & nested navigators|||2.3 — React Navigation đi sâu: Stack, Bottom Tabs, Drawer, tham số & navigator lồng nhau",
      slug: "mma301-d2-3-stack-tab-drawer",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Đi sâu React Navigation: Native Stack, Bottom Tabs, Drawer, ngăn xếp màn hình, truyền tham số, lồng Tab trong Stack theo khuôn PE 3 tab, icon @expo/vector-icons, useFocusEffect và so sánh Expo Router.",
      content: `
<div class="ml-en">
<span class="eyebrow">MMA301 · Chapter 2 · Lesson 2.3 · Session 9 (FLM) · CLO4</span>
<h2>React Navigation in depth: Stack, Bottom Tabs, Drawer, params and nested navigators</h2>
<p class="lead">Coming from React on the web (FER202), you are used to URLs changing in a browser address bar. On a phone, there is no address bar — instead, screens stack like cards, switch across bottom tabs, or slide out from a side drawer. This lesson maps to <strong>Session 9 of the FLM syllabus (CLO4)</strong> and builds directly on <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-1-navigation">Lesson 2.1</a>: you will master <strong>React Navigation</strong>, simulate the real back stack in Node.js, assemble the exact 3-tab-plus-Detail architecture used in FPTU Practical Exams, wire tab icons with <code>@expo/vector-icons</code>, reload stale tabs with <code>useFocusEffect</code>, and see how this compares with Expo Router.</p>

<h3>1. Why mobile navigation is not browser routing — and the three core navigators</h3>
<p>In a web app built with React Router (which you met in <a href="/academy/courses/front-end-web-development-with-react">FER202</a> and can deepen in <a href="/courses/react/learn?lessonSlug=rx-7-1-router">React Lesson 7.1</a>), switching from <code>/products</code> to <code>/products/12</code> unmounts the list component and mounts the detail component. Mobile operating systems work differently. Think of a <strong>physical desk with three folders</strong>:</p>
<ul>
<li><strong>Native Stack Navigator (<code>createNativeStackNavigator</code>):</strong> a pile of paper cards stacked on top of one another. Opening a detail screen places a new card on top; swiping from the left edge (iOS) or tapping the hardware Back button (Android) slides the top card off to reveal the card underneath — still alive, still scrolled to the exact pixel where you left it.</li>
<li><strong>Bottom Tabs Navigator (<code>createBottomTabNavigator</code>):</strong> the three big folder dividers always pinned at the bottom of your screen (for example <code>Home</code>, <code>Favorite</code>, <code>Explore</code>). Switching tabs flips between peer sections in a single tap without destroying the previous tab's state.</li>
<li><strong>Drawer Navigator (<code>createDrawerNavigator</code>):</strong> a slide-out cabinet tucked behind the left edge of the screen, great for secondary destinations like Settings, Account, or Help when you have more top-level sections than fit cleanly in 3–5 bottom tabs.</li>
</ul>

<p><img src="https://media.cuongthai.com/images/academy/MMA301/mma301-d2-3-stack-tab-drawer-a1.webp" alt="Illustration of the three React Navigation patterns: a side Drawer sliding from the left edge, a Bottom Tabs screen with three icons (home, heart, compass), and a Detail screen pushed on top of the root Stack covering the bottom tab bar"></p>

<p>Everything lives inside <strong>one single root <code>&lt;NavigationContainer&gt;</code></strong>. Think of <code>NavigationContainer</code> as the air-traffic controller for the whole app: it tracks the entire navigation state tree, wires up the Android hardware Back button, handles deep links, and exposes hooks like <code>useNavigation</code>, <code>useRoute</code>, <code>useIsFocused</code>, and <code>useFocusEffect</code> to every descendant component.</p>

<table>
<thead>
<tr><th>Navigator</th><th>Package &amp; factory</th><th>Real-world analogy</th><th>When to use it</th></tr>
</thead>
<tbody>
<tr><td><strong>Native Stack</strong></td><td><code>@react-navigation/native-stack</code><br><code>createNativeStackNavigator()</code></td><td>Stack of cards (LIFO)</td><td>List → Detail, Checkout step 1 → 2 → 3, Login → Verify OTP. Uses native OS primitives (<code>UINavigationController</code> on iOS, <code>Fragment</code> on Android) for smooth 60fps transitions.</td></tr>
<tr><td><strong>Bottom Tabs</strong></td><td><code>@react-navigation/bottom-tabs</code><br><code>createBottomTabNavigator()</code></td><td>Bottom folder tabs</td><td>3–5 primary peer destinations reachable in one tap (the exact skeleton of MMA301 PE papers: <code>Home</code>, <code>Favorite</code>, <code>Explore</code>).</td></tr>
<tr><td><strong>Drawer</strong></td><td><code>@react-navigation/drawer</code><br><code>createDrawerNavigator()</code></td><td>Side filing drawer</td><td>Admin panels, secondary menus (Settings, About, Support), or apps with 6+ sections. Requires <code>react-native-gesture-handler</code> and <code>react-native-reanimated</code>.</td></tr>
</tbody>
</table>

<div class="callout warn"><p><strong>Two Final Exam distinctions worth noting early:</strong> First, React Navigation v5+ bundles three main navigator families (Stack, Tab, Drawer) — it does <strong>not</strong> include <code>SwitchNavigator</code> anymore (authentication flows now use conditional rendering inside a Stack — see "How companies do this"). Second, React Native itself ships an Android-only core component named <code>DrawerLayoutAndroid</code> (configured via <code>renderNavigationView</code> and <code>drawerPosition</code>); in real cross-platform Expo apps you almost always use <code>@react-navigation/drawer</code> instead so both iOS and Android work identically, though <code>DrawerLayoutAndroid</code> still appears in FE questions.</p></div>

<p>Because <code>createDrawerNavigator</code> is a first-class navigator in the syllabus, let us inspect how a real Drawer works when it <strong>nests Bottom Tabs (or a Stack)</strong>, configures <code>drawerPosition</code>, and exposes <code>openDrawer()</code>, <code>toggleDrawer()</code>, and <code>closeDrawer()</code> (saved in <code>chay/mma301-d2-3-stack-tab-drawer/app/DrawerExample.js</code> — illustration only, since the build machine does not run Expo; see Section 7 for step-by-step Expo Go instructions):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Must be imported at the very top of your app entry file for gesture support</span>
import &#39;react-native-gesture-handler&#39;;
import React from &#39;react&#39;;
import { Pressable, StyleSheet, Text, View } from &#39;react-native&#39;;
import { DrawerActions, NavigationContainer } from &#39;@react-navigation/native&#39;;
import { createDrawerNavigator } from &#39;@react-navigation/drawer&#39;;
import { createBottomTabNavigator } from &#39;@react-navigation/bottom-tabs&#39;;
import { Ionicons } from &#39;@expo/vector-icons&#39;;

const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

function FeedScreen({ navigation }) {
  return (
    &lt;View style&#61;{styles.center}&gt;
      &lt;Text style&#61;{styles.title}&gt;Feed Tab (inside Drawer)&lt;/Text&gt;
      &lt;Pressable
        style&#61;{styles.btn}
        onPress={() =&gt; navigation.dispatch(DrawerActions.toggleDrawer())}
      &gt;
        &lt;Text style&#61;{styles.btnText}&gt;Toggle Drawer&lt;/Text&gt;
      &lt;/Pressable&gt;
    &lt;/View&gt;
  );
}

function ProfileScreen() {
  return (
    &lt;View style&#61;{styles.center}&gt;
      &lt;Text style&#61;{styles.title}&gt;Profile Tab&lt;/Text&gt;
    &lt;/View&gt;
  );
}

function MainTabs() {
  return (
    &lt;Tab.Navigator
      screenOptions={({ navigation, route }) =&gt; ({
        tabBarActiveTintColor: &#39;#2563eb&#39;,
        headerLeft: () =&gt; (
          &lt;Pressable
            style&#61;{styles.menuBtn}
            onPress={() =&gt; navigation.dispatch(DrawerActions.toggleDrawer())}
          &gt;
            &lt;Ionicons name=&quot;menu&quot; size={24} color=&quot;#0f172a&quot; /&gt;
          &lt;/Pressable&gt;
        ),
        tabBarIcon: ({ focused, color, size }) =&gt; (
          &lt;Ionicons
            name={
              route.name === &#39;Feed&#39;
                ? focused ? &#39;newspaper&#39; : &#39;newspaper-outline&#39;
                : focused ? &#39;person&#39; : &#39;person-outline&#39;
            }
            size={size}
            color={color}
          /&gt;
        ),
      })}
    &gt;
      &lt;Tab.Screen name=&quot;Feed&quot; component={FeedScreen} /&gt;
      &lt;Tab.Screen name=&quot;Profile&quot; component={ProfileScreen} /&gt;
    &lt;/Tab.Navigator&gt;
  );
}

function SettingsScreen({ navigation }) {
  return (
    &lt;View style&#61;{styles.center}&gt;
      &lt;Text style&#61;{styles.title}&gt;Settings Screen&lt;/Text&gt;
      &lt;View style&#61;{styles.row}&gt;
        &lt;Pressable style&#61;{styles.btn} onPress={() =&gt; navigation.openDrawer()}&gt;
          &lt;Text style&#61;{styles.btnText}&gt;Open&lt;/Text&gt;
        &lt;/Pressable&gt;
        &lt;Pressable style&#61;{styles.btn} onPress={() =&gt; navigation.toggleDrawer()}&gt;
          &lt;Text style&#61;{styles.btnText}&gt;Toggle&lt;/Text&gt;
        &lt;/Pressable&gt;
        &lt;Pressable style&#61;{styles.btnAlt} onPress={() =&gt; navigation.closeDrawer()}&gt;
          &lt;Text style&#61;{styles.btnText}&gt;Close&lt;/Text&gt;
        &lt;/Pressable&gt;
      &lt;/View&gt;
    &lt;/View&gt;
  );
}

export default function DrawerExample() {
  return (
    &lt;NavigationContainer&gt;
      &lt;Drawer.Navigator
        screenOptions={{
          drawerPosition: &#39;left&#39;, <span class="tok-comment">// Use &#39;right&#39; for a right-side filter or settings panel</span>
          drawerActiveTintColor: &#39;#2563eb&#39;,
          drawerType: &#39;front&#39;,
        }}
      &gt;
        &lt;Drawer.Screen
          name=&quot;MainTabs&quot;
          component={MainTabs}
          options={{
            title: &#39;Home &amp; Profile&#39;,
            headerShown: false, <span class="tok-comment">// Avoid Double Header: inner Tab renders its own header + menu button</span>
            drawerIcon: ({ color, size }) =&gt; (
              &lt;Ionicons name=&quot;albums-outline&quot; size={size} color={color} /&gt;
            ),
          }}
        /&gt;
        &lt;Drawer.Screen
          name=&quot;Settings&quot;
          component={SettingsScreen}
          options={{
            drawerIcon: ({ color, size }) =&gt; (
              &lt;Ionicons name=&quot;settings-outline&quot; size={size} color={color} /&gt;
            ),
          }}
        /&gt;
      &lt;/Drawer.Navigator&gt;
    &lt;/NavigationContainer&gt;
  );
}</code></pre>

<p><strong>Drawer + nested Tab/Stack &amp; drawer controls at a glance:</strong></p>
<ul>
<li><strong>Control methods:</strong> Direct screens inside <code>Drawer.Navigator</code> (like <code>SettingsScreen</code>) can call <code>navigation.openDrawer()</code>, <code>navigation.closeDrawer()</code>, and <code>navigation.toggleDrawer()</code> directly. From a screen nested inside a child Tab or Stack (like <code>FeedScreen</code>), dispatch <code>navigation.dispatch(DrawerActions.toggleDrawer())</code> (imported from <code>@react-navigation/native</code>) so the action bubbles up cleanly to the parent Drawer.</li>
<li><strong><code>drawerPosition</code> &amp; <code>drawerType</code>:</strong> <code>drawerPosition</code> accepts <code>&#39;left&#39;</code> (default) or <code>&#39;right&#39;</code> (handy for filter panels); <code>drawerType</code> supports <code>&#39;front&#39;</code>, <code>&#39;back&#39;</code>, <code>&#39;slide&#39;</code>, or <code>&#39;permanent&#39;</code> (tablets).</li>
<li><strong>Nesting Drawer with Tabs or Stack:</strong> Place <code>Tab.Navigator</code> or <code>Stack.Navigator</code> inside a <code>Drawer.Screen</code> with <code>headerShown: false</code> on the outer <code>Drawer.Screen</code> (so you never get two stacked headers) and add a hamburger icon in the inner navigator's <code>headerLeft</code> calling <code>DrawerActions.toggleDrawer()</code>.</li>
</ul>

<p>We can verify these exact Drawer state transitions (<code>openDrawer</code>, <code>toggleDrawer</code>, <code>closeDrawer</code>, <code>drawerPosition</code>, and jumping into a nested tab) right now in Node.js (<code>chay/mma301-d2-3-stack-tab-drawer/04-drawer-state-simulator.mjs</code>):</p>
<div class="out">=== Drawer + Nested Tabs Simulation ===
[1. Initial state] open=false | route=MainTabs | tab=Feed | side=left
[2. openDrawer()] open=true | route=MainTabs | tab=Feed | side=left
[3. toggleDrawer() (closes)] open=false | route=MainTabs | tab=Feed | side=left
[4. toggleDrawer() (opens)] open=true | route=MainTabs | tab=Feed | side=left
[5. Select Settings in drawer] open=false | route=Settings | tab=- | side=left
[6. Switch side -&gt; drawerPosition="right"] open=false | route=Settings | tab=- | side=right
[7. openDrawer() on right] open=true | route=Settings | tab=- | side=right
[8. Jump to MainTabs/Profile] open=false | route=MainTabs | tab=Profile | side=right
[9. closeDrawer() (idempotent)] open=false | route=MainTabs | tab=Profile | side=right</div>

<h3>2. Inside the back stack: navigate, push, goBack, replace, popToTop, params, and setOptions</h3>
<p>Every screen component registered in a navigator automatically receives two props: <code>navigation</code> (methods to move around or configure the header) and <code>route</code> (information about the current screen, including <code>route.name</code> and <code>route.params</code>). If you are inside a deeply nested child component (such as a reusable ProductCard that is not itself a Screen), you do not need to pass <code>navigation</code> down five levels — call the hooks <code>useNavigation()</code> and <code>useRoute()</code> from <code>@react-navigation/native</code> instead.</p>

<p>Beginners often treat <code>navigate</code> and <code>push</code> as synonyms until their app behaves strangely when opening a "Related item" from inside a <code>Detail</code> screen. Look at how each action actually mutates the back stack:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">replace</span><span class="lz-t">Swap top screen</span><span class="lz-d"><code>Login</code> becomes <code>Home</code>. Depth stays 1 — pressing Back cannot return to <code>Login</code>.</span></div>
<div class="lz-step"><span class="lz-k">navigate</span><span class="lz-t">Update current or push (v6 vs v7)</span><span class="lz-d">If <em>already on</em> <code>Detail</code>, updates params in place (both v6 &amp; v7). If target is deeper in stack: <strong>v6</strong> pops back, whereas <strong>v7</strong> pushes a new screen on top!</span></div>
<div class="lz-step"><span class="lz-k">push</span><span class="lz-t">Always stack a new screen</span><span class="lz-d">Calling <code>push(&#39;Detail&#39;, { itemId: 303 })</code> adds a brand-new <code>Detail</code> instance on top even when already on <code>Detail</code>.</span></div>
<div class="lz-step"><span class="lz-k">popTo (v7)</span><span class="lz-t">Pop back to a named screen</span><span class="lz-d"><code>popTo(&#39;Detail&#39;)</code> (or <code>navigate(name, params, { pop: true })</code>) pops screens above an existing route in v7.</span></div>
<div class="lz-step"><span class="lz-k">goBack / popToTop</span><span class="lz-t">Pop one or pop all</span><span class="lz-d"><code>goBack()</code> removes the top card; <code>popToTop()</code> drops every card above the root screen in one shot.</span></div>
</div>

<table>
<thead>
<tr><th>Action</th><th>React Navigation v6</th><th>React Navigation v7 (current Expo default)</th><th>Typical use case</th></tr>
</thead>
<tbody>
<tr><td><code>navigate(name, params)</code></td><td>If <code>name</code> is anywhere in the stack, pops back / updates params; otherwise pushes.</td><td>Updates params <strong>only if already on</strong> <code>name</code>; if <code>name</code> is deeper in the stack, <strong>pushes a new screen</strong> on top.</td><td>Normal forward navigation (Home → Detail), or updating params on the current screen.</td></tr>
<tr><td><code>popTo(name, params)</code></td><td><em>Not available in v6</em> (plain <code>navigate</code> handled this).</td><td>Pops back to an existing screen matching <code>name</code> in the stack and merges params (equivalent to <code>navigate(name, params, { pop: true })</code>).</td><td>Returning from a deep screen (e.g., Reviews → Detail, or Detail → MainTabs/Favorite) without duplicating screens.</td></tr>
<tr><td><code>push(name, params)</code></td><td>Always pushes a new instance on top.</td><td>Always pushes a new instance on top.</td><td>Recursive drill-down on the same screen (Detail #202 → Related Detail #303).</td></tr>
<tr><td><code>replace(name, params)</code></td><td>Swaps the top screen in place.</td><td>Swaps the top screen in place.</td><td>Login → Home so Back cannot return to Login.</td></tr>
<tr><td><code>goBack()</code> / <code>popToTop()</code> / <code>reset()</code></td><td>Pop 1 / pop to root / wipe &amp; rebuild stack.</td><td>Identical behavior.</td><td>Back button / jump home / clear history on sign-out.</td></tr>
</tbody>
</table>

<p>Let us prove this by running a pure JavaScript back-stack engine (v7 semantics) in Node.js (<code>chay/mma301-d2-3-stack-tab-drawer/01-navigation-stack-simulator.mjs</code> importing <code>createStackNavigatorEngine</code> from <code>navigationLogic.mjs</code>). Watch the stack depth and keys change at every step:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d2-3-stack-tab-drawer/01-navigation-stack-simulator.mjs</span>
import { createStackNavigatorEngine } from &#39;./navigationLogic.mjs&#39;;

const nav = createStackNavigatorEngine(&#39;Login&#39;);

function logStep(label, res) {
  const top = nav.getCurrentRoute();
  console.log(&#96;[&#36;{label}] action=&#36;{res.action} | depth=&#36;{nav.getDepth()} | title=&quot;&#36;{top.options.title}&quot;&#96;);
  console.log(&#96;  stack: &#36;{nav.formatStack()}&#96;);
}

console.log(&#39;=== Initial stack ===&#39;);
console.log(&#96;  stack: &#36;{nav.formatStack()}&#96;);

logStep(&#39;1. Login OK -&gt; replace(&quot;Home&quot;)&#39;, nav.replace(&#39;Home&#39;));
logStep(&#39;2. Press Back on Home&#39;, nav.goBack());
logStep(&#39;3. Open item 101 -&gt; navigate(&quot;Detail&quot;)&#39;, nav.navigate(&#39;Detail&#39;, { itemId: 101 }));
logStep(&#39;4. Already on Detail -&gt; navigate(&quot;Detail&quot;, 202) (updates params)&#39;, nav.navigate(&#39;Detail&#39;, { itemId: 202 }));
logStep(&#39;5. Open related item -&gt; push(&quot;Detail&quot;, 303)&#39;, nav.push(&#39;Detail&#39;, { itemId: 303 }));
logStep(&#39;6. Open reviews -&gt; navigate(&quot;Reviews&quot;, 303)&#39;, nav.navigate(&#39;Reviews&#39;, { itemId: 303 }));
logStep(&#39;7. Update header -&gt; setOptions({ title })&#39;, nav.setOptions({ title: &#39;Keychron K2&#39; }));
logStep(&#39;8. Back to Detail (v7) -&gt; popTo(&quot;Detail&quot;)&#39;, nav.popTo(&#39;Detail&#39;));
logStep(&#39;9. Press Back once -&gt; goBack()&#39;, nav.goBack());
logStep(&#39;10. Jump straight home -&gt; popToTop()&#39;, nav.popToTop());
logStep(&#39;11. Sign out -&gt; reset([{ name: &quot;Login&quot; }])&#39;, nav.reset([{ name: &#39;Login&#39; }]));</code></pre>
<div class="out">=== Initial stack ===
  stack: Login(Login-1)
[1. Login OK -&gt; replace("Home")] action=replace | depth=1 | title="Home"
  stack: Home(Home-2)
[2. Press Back on Home] action=goBack(blocked-at-root) | depth=1 | title="Home"
  stack: Home(Home-2)
[3. Open item 101 -&gt; navigate("Detail")] action=navigate(new) | depth=2 | title="Detail"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":101})
[4. Already on Detail -&gt; navigate("Detail", 202) (updates params)] action=navigate(update-current) | depth=2 | title="Detail"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":202})
[5. Open related item -&gt; push("Detail", 303)] action=push | depth=3 | title="Detail"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":202}) -&gt; Detail(Detail-4 {"itemId":303})
[6. Open reviews -&gt; navigate("Reviews", 303)] action=navigate(new) | depth=4 | title="Reviews"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":202}) -&gt; Detail(Detail-4 {"itemId":303}) -&gt; Reviews(Reviews-5 {"itemId":303})
[7. Update header -&gt; setOptions({ title })] action=setOptions | depth=4 | title="Keychron K2"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":202}) -&gt; Detail(Detail-4 {"itemId":303}) -&gt; Reviews(Reviews-5 {"itemId":303})
[8. Back to Detail (v7) -&gt; popTo("Detail")] action=popTo | depth=3 | title="Detail"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":202}) -&gt; Detail(Detail-4 {"itemId":303})
[9. Press Back once -&gt; goBack()] action=goBack | depth=2 | title="Detail"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":202})
[10. Jump straight home -&gt; popToTop()] action=popToTop | depth=1 | title="Home"
  stack: Home(Home-2)
[11. Sign out -&gt; reset([{ name: "Login" }])] action=reset | depth=1 | title="Login"
  stack: Login(Login-6)</div>

<p>Read steps 3 through 10 carefully — that single output explains 90% of mobile navigation bugs:</p>
<ul>
<li><strong>Step 4 vs Step 5 vs Step 8 (v6 vs v7):</strong> At Step 4, because you are <em>already standing on</em> <code>Detail</code>, <code>navigate(&#39;Detail&#39;, { itemId: 202 })</code> updates params on <code>Detail-3</code> in place (depth stays 2 — true in <strong>both v6 and v7</strong>). At Step 5, <code>push</code> forces a brand-new <code>Detail-4</code> on top so Back walks step by step through related items. At Step 8, from <code>Reviews</code> we call <code>popTo(&#39;Detail&#39;)</code> to pop back to the existing <code>Detail-4</code>: in React Navigation <strong>v7</strong>, calling plain <code>navigate(&#39;Detail&#39;)</code> from <code>Reviews</code> would have pushed a new <code>Detail</code> screen (depth 5) instead of popping back! Always check your <code>@react-navigation/*</code> version in <code>package.json</code> and use <code>popTo(...)</code> (or <code>navigate(name, params, { pop: true })</code>) when you want to pop back in v7.</li>
<li><strong><code>route.params</code> &amp; <code>initialParams</code>:</strong> Pass only lightweight, JSON-serializable data (such as <code>{ itemId: 101, title: &#39;Keychron K2&#39; }</code>), and always read safely with optional chaining (<code>route.params?.itemId</code>) or provide defaults via <code>initialParams</code> on <code>&lt;Stack.Screen&gt;</code>. Never crash when a screen opens with empty params.</li>
<li><strong><code>navigation.setOptions</code>:</strong> Dynamically update the native header title or add a heart button in <code>headerRight</code> inside <code>useLayoutEffect</code> (preferred over <code>useEffect</code> for header updates so the title changes before the screen paints, avoiding a brief flash of the default route name). Never call <code>navigation.setOptions</code> directly in the render body!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — three instant crashes or warnings beginners trigger with Stack and params.</strong> (1) Wrapping each navigator in its own <code>&lt;NavigationContainer&gt;</code> throws an error because an app must have only <em>one</em> root container. (2) Passing a callback function or class instance inside <code>route.params</code> (for example <code>navigate(&#39;Detail&#39;, { onToggle: handleToggle })</code>) triggers React Navigation's yellow warning <em>"Non-serializable values were found in the navigation state"</em>, breaks state persistence and deep linking — share mutations via storage, Context (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-4-context-api">Lesson 3.4</a>), or reload on focus instead. (3) Calling <code>navigation.setOptions(...)</code> directly during render causes infinite re-renders; always put it inside <code>useLayoutEffect</code> with <code>[navigation, ...]</code>.</p></div>

<h3>3. Nesting navigators: the PE 3-tab-inside-Stack architecture vs Stack-inside-Tab</h3>
<p>In <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-1-navigation">Lesson 2.1</a>, you saw a brief mention of placing a Stack inside each Tab. In real apps — and specifically in the <strong>FPTU MMA301 Practical Exam</strong> — there are two competing nesting patterns, and choosing the right one saves you 20 minutes of fighting the tab bar:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">NavigationContainer</span><span class="lz-v">Single root controller for the entire app (deep links, hardware Back, focus events).</span></div>
<div class="lz-layer"><span class="lz-k">Root NativeStack</span><span class="lz-v">Contains two sibling screens: <code>MainTabs</code> (with <code>headerShown: false</code>) and <code>Detail</code> (on top).</span></div>
<div class="lz-layer"><span class="lz-k">MainTabs (BottomTabs)</span><span class="lz-v">Holds the 3 PE tabs: <code>Home</code>, <code>Favorite</code>, <code>Explore</code> — each switched in one tap via bottom icons.</span></div>
<div class="lz-layer"><span class="lz-k">Detail (Stack Screen)</span><span class="lz-v">Pushed on Root Stack from ANY tab — automatically covers the Bottom Tab bar and shows a native Back button!</span></div>
</div>

<table>
<thead>
<tr><th>Criterion</th><th>Tab inside Root Stack (PE skeleton)</th><th>Stack inside each Tab (Lesson 2.1 callout)</th></tr>
</thead>
<tbody>
<tr><td><strong>When Detail opens</strong></td><td><code>Detail</code> slides over the entire screen and <strong>hides the bottom tab bar automatically</strong> — zero hacky <code>tabBarStyle: { display: &#39;none&#39; }</code>.</td><td>Bottom tab bar stays visible underneath <code>Detail</code>; each tab remembers its own drill-down history.</td></tr>
<tr><td><strong>Code simplicity</strong></td><td>Declare <code>DetailScreen</code> <strong>once</strong> in Root Stack; <code>Home</code>, <code>Favorite</code>, and <code>Explore</code> all call <code>navigation.navigate(&#39;Detail&#39;, ...)</code>.</td><td>Must register <code>DetailScreen</code> inside 3 separate child stacks (HomeStack, FavStack, ExploreStack).</td></tr>
<tr><td><strong>Double-header bug</strong></td><td>Set <code>options={{ headerShown: false }}</code> on the <code>MainTabs</code> screen inside Root Stack so only the active tab's header shows.</td><td>Set <code>headerShown: false</code> on the Tab screen so only the inner Stack's header shows.</td></tr>
<tr><td><strong>Best fit</strong></td><td><strong>MMA301 Practical Exam (85 min)</strong>, e-commerce product detail, video/photo viewers.</td><td>Social apps (Instagram, X) where every tab has a deep independent feed history.</td></tr>
</tbody>
</table>

<p>What if the user is inside <code>Detail</code> and taps a button "Jump to Favorite tab"? Because <code>Favorite</code> lives inside the nested <code>MainTabs</code> navigator underneath <code>Detail</code>, on <strong>React Navigation v7</strong> (current Expo default) you should use <code>navigation.popTo(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })</code> (or <code>navigation.navigate(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; }, { pop: true })</code>) so <code>Detail</code> is cleanly popped and stack depth returns to 1. (Caution: calling plain <code>navigation.navigate(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })</code> pops back only on <strong>v6</strong>; on <strong>v7</strong> it can push a brand-new <code>MainTabs</code> on top of <code>Detail</code>, leaving <code>[MainTabs, Detail, MainTabs]</code>! Check your <code>package.json</code> to verify whether your project is on v6 or v7.)</p>

<p>Let us verify this nested router, the Ionicons mapping, and safe param validation in Node.js (<code>chay/mma301-d2-3-stack-tab-drawer/02-nested-tab-stack-router.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d2-3-stack-tab-drawer/02-nested-tab-stack-router.mjs</span>
import {
  createNestedTabStackEngine,
  parseDetailParams,
  resolveTabIconName,
} from &#39;./navigationLogic.mjs&#39;;

const router = createNestedTabStackEngine([&#39;Home&#39;, &#39;Favorite&#39;, &#39;Explore&#39;], &#39;Home&#39;);

function printView(step, view) {
  console.log(
    &#96;&#36;{step}: root=&#36;{view.rootScreen} | activeTab=&#36;{view.activeTab} | tabBarVisible=&#36;{view.tabBarVisible} | depth=&#36;{view.stackDepth}&#96;
  );
}

console.log(&#39;=== Part A: PE 3-Tab inside Root NativeStack ===&#39;);
printView(&#39;1. Launch app&#39;, router.getActiveView());
printView(&#39;2. Tap Explore tab&#39;, router.switchTab(&#39;Explore&#39;));
printView(
  &#39;3. Tap card -&gt; Detail (covers tabs)&#39;,
  router.navigate(&#39;Detail&#39;, { itemId: 12, title: &#39;Mechanical Keyboard&#39; })
);
printView(&#39;4. Press Back -&gt; returns to Explore&#39;, router.goBack());
printView(
  &#39;5. From Explore -&gt; Detail #19&#39;,
  router.navigate(&#39;Detail&#39;, { itemId: 19, title: &#39;USB-C Dock&#39; })
);
printView(
  &#39;6. Cross-navigator popTo MainTabs/Favorite (v7)&#39;,
  router.popTo(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })
);</code></pre>
<div class="out">=== Part A: PE 3-Tab inside Root NativeStack ===
1. Launch app: root=MainTabs | activeTab=Home | tabBarVisible=true | depth=1
2. Tap Explore tab: root=MainTabs | activeTab=Explore | tabBarVisible=true | depth=1
3. Tap card -&gt; Detail (covers tabs): root=Detail | activeTab=Explore | tabBarVisible=false | depth=2
4. Press Back -&gt; returns to Explore: root=MainTabs | activeTab=Explore | tabBarVisible=true | depth=1
5. From Explore -&gt; Detail #19: root=Detail | activeTab=Explore | tabBarVisible=false | depth=2
6. Cross-navigator popTo MainTabs/Favorite (v7): root=MainTabs | activeTab=Favorite | tabBarVisible=true | depth=1

=== Part B: Ionicons mapping for 3 Bottom Tabs ===
  Home: focused="home" | unfocused="home-outline"
  Favorite: focused="heart" | unfocused="heart-outline"
  Explore: focused="compass" | unfocused="compass-outline"

=== Part C: Safe route.params validation (defending deep links) ===
  [Valid object] -&gt; {"ok":true,"itemId":12,"title":"Ergonomic Mouse","error":null}
  [String numeric ID] -&gt; {"ok":true,"itemId":42,"title":"Item #42","error":null}
  [Missing params] -&gt; {"ok":false,"itemId":null,"title":"Detail","error":"Missing route.params"}
  [Tampered SQL-like string] -&gt; {"ok":false,"itemId":null,"title":"Detail","error":"Invalid itemId: &#92;"12; DROP TABLE items&#92;""}
  [Negative ID] -&gt; {"ok":false,"itemId":null,"title":"Detail","error":"Invalid itemId: -5"}</div>

<div class="callout danger"><p><strong>Attacker mindset — deep-link param tampering and client-side "hidden tabs".</strong> Beginners sometimes assume that because an app has no browser URL bar, nobody can pass weird parameters or open an admin screen. In reality, mobile apps accept deep links (<code>myapp://detail?itemId=...</code>), Android Intents can launch exported activities, and anyone with a proxy or reverse-engineered JS bundle can call your backend API directly. Two mandatory habits: (1) always validate <code>route.params</code> at screen entry (like <code>parseDetailParams</code> above) so missing or malformed values show a clean fallback instead of crashing or crafting bad query strings; (2) hiding a tab or conditionally excluding an Admin screen in React Navigation is only <em>UX</em>, never <em>authorization</em> — real permission checks must always live on the backend API (as you learned in <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a>) and auth flows must use conditional navigator rendering or <code>reset()</code> on logout so pressing Android Hardware Back never reveals a previous user's screen.</p></div>

<h3>4. Tab icons with @expo/vector-icons</h3>
<p>Expo bundles <code>@expo/vector-icons</code> out of the box (including <code>Ionicons</code>, <code>MaterialIcons</code>, <code>Feather</code>, and <code>FontAwesome</code>), so you get crisp vector icons with zero extra native configuration. To style all 3 tabs cleanly in one place, pass a function to <code>screenOptions</code> on <code>&lt;Tab.Navigator&gt;</code>:</p>
<pre><code class="language-jsx"><span class="tok-comment">// Clean centralized tab icon setup using our tested helper resolveTabIconName</span>
<span class="tok-comment">// favoriteCount comes from your state or Context (Lesson 3.4); default 0 avoids ReferenceError</span>
import { Ionicons } from &#39;@expo/vector-icons&#39;;
import { resolveTabIconName } from &#39;./navigationLogic&#39;;

function MainTabs({ favoriteCount = 0 }) {
  return (
    &lt;Tab.Navigator
      screenOptions={({ route }) =&gt; ({
        tabBarActiveTintColor: &#39;#2563eb&#39;,
        tabBarInactiveTintColor: &#39;#64748b&#39;,
        tabBarIcon: ({ focused, color, size }) =&gt; (
          &lt;Ionicons
            name={resolveTabIconName(route.name, focused)}
            size={size}
            color={color}
          /&gt;
        ),
      })}
    &gt;
      &lt;Tab.Screen name=&quot;Home&quot; component={HomeScreen} /&gt;
      &lt;Tab.Screen
        name=&quot;Favorite&quot;
        component={FavoriteScreen}
        options={{ tabBarBadge: favoriteCount &gt; 0 ? favoriteCount : undefined }}
      /&gt;
      &lt;Tab.Screen name=&quot;Explore&quot; component={ExploreScreen} /&gt;
    &lt;/Tab.Navigator&gt;
  );
}</code></pre>
<p>Notice two small details that make your app feel immediately polished: (1) switching between filled (<code>home</code>, <code>heart</code>, <code>compass</code>) when <code>focused === true</code> and outlined (<code>home-outline</code>, <code>heart-outline</code>, <code>compass-outline</code>) when unfocused matches iOS and Android design guidelines; (2) passing <code>undefined</code> (never <code>0</code>!) to <code>tabBarBadge</code> hides the red badge automatically when the user has zero favorites.</p>

<h3>5. Screen lifecycle &amp; useFocusEffect: why the Favorite tab goes stale in PE</h3>
<p>Here is the <strong>#1 Practical Exam bug</strong> that costs students points on Task 4: you open the <code>Favorite</code> tab once (empty), switch to <code>Home</code>, tap the heart icon on two items (saving them to <code>AsyncStorage</code> — covered in depth in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d4-3-asyncstorage">Lesson 4.3</a>), and switch back to <code>Favorite</code> — and the screen is STILL empty until you restart the entire app!</p>

<p><strong>Why did that happen?</strong> Because in a Bottom Tab Navigator (and in a Stack Navigator when another screen is pushed on top), leaving a screen does <em>not</em> unmount it. The component stays alive in memory so your scroll position and local state are preserved. Therefore, <code>useEffect(() =&gt; { loadFavorites(); }, [])</code> runs <strong>only once on first mount</strong> and never runs again when you tap back onto that tab!</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Mount</span><span class="lz-t">First visit to Favorite</span><span class="lz-d"><code>FavoriteScreen</code> mounts. Both <code>useEffect([])</code> and <code>useFocusEffect</code> run and read <code>[]</code>.</span></div>
<div class="lz-step"><span class="lz-k">2. Blur</span><span class="lz-t">Switch to Home / Detail</span><span class="lz-d"><code>FavoriteScreen</code> loses focus (<code>isFocused = false</code>) and runs its cleanup, but <strong>stays mounted</strong>.</span></div>
<div class="lz-step"><span class="lz-k">3. Mutate</span><span class="lz-t">Heart items #101, #102</span><span class="lz-d">User adds favorites on <code>Home</code> and <code>Detail</code>; storage now holds <code>[101, 102]</code>.</span></div>
<div class="lz-step"><span class="lz-k">4. Re-focus</span><span class="lz-t">Tap Favorite tab again</span><span class="lz-d">No remount! <code>useEffect([])</code> is skipped (stale <code>[]</code>), while <code>useFocusEffect</code> fires and shows <code>[101, 102]</code>.</span></div>
</div>

<p>React Navigation gives you two focus tools:</p>
<ul>
<li><strong><code>useFocusEffect(useCallback(() =&gt; { ... return () =&gt; { ... }; }, []))</code>:</strong> runs your side effect every time the screen becomes focused, and runs the returned cleanup function when the screen loses focus (blurs) or unmounts. Ideal for reloading favorites from storage, refreshing an API list, or pausing a timer/video on blur.</li>
<li><strong><code>useIsFocused()</code>:</strong> returns a boolean (<code>true</code> when the screen is focused, <code>false</code> when blurred) and causes the component to re-render when focus changes — handy for pausing animations or conditional UI, and tested frequently in MMA301 Final Exams!</li>
</ul>

<p>Let us run our third Node simulation (<code>chay/mma301-d2-3-stack-tab-drawer/03-focus-lifecycle-simulator.mjs</code> — note that <code>AsyncStorage</code> is simulated here with an in-memory <code>Map</code> so it runs in Node without Expo) to watch <code>useEffect([])</code> stay stale while <code>useFocusEffect</code> stays fresh:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/mma301-d2-3-stack-tab-drawer/03-focus-lifecycle-simulator.mjs</span>
<span class="tok-comment">// Simulated AsyncStorage (in-memory Map, same async getItem/setItem contract)</span>
const fakeStorage = new Map([[&#39;favorites:se180001&#39;, JSON.stringify([])]]);

async function refocusFavoriteTab() {
  favoriteScreen.isFocused = true;
  <span class="tok-comment">// mounted is ALREADY true, so useEffect(..., []) does NOT re-run!</span>
  favoriteScreen.focusRunCount += 1;
  favoriteScreen.listWithUseFocusEffect = await getFavoritesFromSimulatedStorage();
  console.log(
    &#96;[Focus] Returned to FavoriteScreen (remounted=false, isFocused=&#36;{favoriteScreen.isFocused}, focusRunCount=&#36;{favoriteScreen.focusRunCount})&#96;
  );
  console.log(&#96;  BUG  useEffect([]) still shows: &#36;{JSON.stringify(favoriteScreen.listWithUseEffectOnly)}&#96;);
  console.log(&#96;  OK   useFocusEffect reloads:    &#36;{JSON.stringify(favoriteScreen.listWithUseFocusEffect)}&#96;);
}</code></pre>
<div class="out">=== Focus Lifecycle Simulation (Simulated AsyncStorage in Node) ===
[Mount] FavoriteScreen mounted (isFocused=true)
  useEffect([]) list=[] | useFocusEffect list=[]
[Blur] Left FavoriteScreen -&gt; Home (still mounted=true, isFocused=false, cleanupCount=1)
[Home] Tapped heart on #101 -&gt; storage=[101]
[Detail] Opened Detail for #102 over tabs
[Detail] Tapped heart on #102 -&gt; storage=[101,102]
[Focus] Returned to FavoriteScreen (remounted=false, isFocused=true, focusRunCount=2)
  BUG  useEffect([]) still shows: []
  OK   useFocusEffect reloads:    [101,102]
[Blur] Left FavoriteScreen -&gt; Explore (still mounted=true, isFocused=false, cleanupCount=2)
[Explore] Removed #101 -&gt; storage=[102]
[Focus] Returned to FavoriteScreen (remounted=false, isFocused=true, focusRunCount=3)
  BUG  useEffect([]) still shows: []
  OK   useFocusEffect reloads:    [102]</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>useCallback</code> inside <code>useFocusEffect</code> causes an infinite loop.</strong> Unlike <code>useEffect</code>, <code>useFocusEffect</code> takes a single callback argument and re-runs whenever that function reference changes. If you write <code>useFocusEffect(() =&gt; { fetchData().then(setList); })</code> directly without wrapping it in <code>useCallback(..., [])</code>, then every <code>setList</code> triggers a re-render → creates a brand-new arrow function → fires <code>useFocusEffect</code> again → fetches forever and freezes the phone! Always wrap the callback in <code>React.useCallback(..., [deps])</code>, and never pass an <code>async</code> function directly to <code>useFocusEffect</code> (define an inner <code>async function load()</code> and invoke it instead, because <code>useFocusEffect</code> expects either nothing or a synchronous cleanup function as its return value).</p></div>

<h3>6. Quick comparison: React Navigation vs Expo Router (file-based routing)</h3>
<p>When you run <code>npx create-expo-app@latest</code> with the default template today, Expo generates an <code>app/</code> folder using <strong>Expo Router</strong> — a file-based router inspired by Next.js. Do not confuse the two or panic when you see it! Expo Router is actually built <strong>on top of React Navigation</strong> underneath; it simply reads your folder structure (<code>app/_layout.tsx</code>, <code>app/(tabs)/_layout.tsx</code>, <code>app/detail/[id].tsx</code>) and generates the React Navigation Stack/Tab trees for you.</p>

<table>
<thead>
<tr><th>Aspect</th><th>React Navigation (code-based — MMA301 FLM &amp; PE)</th><th>Expo Router (file-based — modern Expo default)</th></tr>
</thead>
<tbody>
<tr><td><strong>How routes are defined</strong></td><td>Explicit JSX: <code>&lt;Stack.Navigator&gt;</code>, <code>&lt;Tab.Navigator&gt;</code>, <code>&lt;Stack.Screen&gt;</code>.</td><td>Files inside <code>app/</code>: <code>app/(tabs)/index.tsx</code>, <code>app/detail/[id].tsx</code>.</td></tr>
<tr><td><strong>How you navigate</strong></td><td><code>navigation.navigate(&#39;Detail&#39;, { itemId: 12 })</code>.</td><td><code>&lt;Link href=&quot;/detail/12&quot; /&gt;</code> or <code>router.push(&#39;/detail/12&#39;)</code>.</td></tr>
<tr><td><strong>Deep linking &amp; Web URLs</strong></td><td>Requires manual <code>linking</code> config object on <code>NavigationContainer</code>.</td><td>Automatic URL mapping for every screen out of the box.</td></tr>
<tr><td><strong>When to use which</strong></td><td><strong>Use in MMA301 (PE, FE, FLM)</strong> with <code>--template blank</code> so you match lectures and exam questions 100%.</td><td>Great for new Expo production apps after you master the underlying Stack/Tab concepts here.</td></tr>
</tbody>
</table>

<p>Want to go deep into Expo Router for production apps? Continue in the dedicated <code>react-native</code> course on this site: <a href="/courses/react-native/learn?lessonSlug=rn-3-1-file-based-routing">3.1 File-based routing</a>, <a href="/courses/react-native/learn?lessonSlug=rn-3-2-tab-stack">3.2 Tab and Stack in Expo Router</a>, <a href="/courses/react-native/learn?lessonSlug=rn-3-3-dynamic-route">3.3 Dynamic routes and params</a>, and <a href="/courses/react-native/learn?lessonSlug=rn-3-4-auth-flow-nav">3.4 Auth flow protection</a>. For web nested layouts in React Router, revisit <a href="/courses/react/learn?lessonSlug=rx-7-2-layout">React Lesson 7.2</a>.</p>

<h3>7. Step-by-step hands-on: running the PE 3-tab + Detail app on your phone (Expo Go)</h3>
<p>Follow these exact commands on your machine to run the complete nested navigation app (<code>chay/mma301-d2-3-stack-tab-drawer/app/App.js</code>) on your phone with Expo Go or an Android emulator:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Create a blank Expo project (no Expo Router yet — matches MMA301 PE)</span>
npx create-expo-app@latest nav-pe-demo --template blank
cd nav-pe-demo

<span class="tok-comment"># 2. Install React Navigation core + Native Stack + Bottom Tabs + peer dependencies</span>
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context

<span class="tok-comment"># (Optional, only if you also run DrawerExample.js)</span>
npx expo install @react-navigation/drawer react-native-gesture-handler react-native-reanimated

<span class="tok-comment"># 3. Start Metro and scan the QR code with Expo Go</span>
npx expo start</code></pre>

<div class="callout warn"><p><strong>Check <code>package.json</code> right after installing (SDK &amp; React Navigation version):</strong> Always install native packages with <code>npx expo install</code> (not plain <code>npm install</code>) so versions align with your Expo SDK. Open <code>package.json</code> and check two things: (1) if <code>create-expo-app@latest</code> generates a newer Expo SDK than the <strong>Expo Go</strong> app on your phone, Expo Go will display an SDK mismatch error — update Expo Go from the App Store / Play Store, or pin the matching SDK template (e.g., <code>--template blank-sdk-52</code>) and run <code>npx expo install --fix</code>; (2) check whether <code>@react-navigation/native</code> is <strong>v7</strong> (<code>^7.x</code>) or <strong>v6</strong> (<code>^6.x</code>): on v7 use <code>navigation.popTo(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })</code> (as in <code>App.js</code> below), whereas on v6 use <code>navigation.navigate(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })</code>.</p></div>

<p>Next, copy <code>chay/mma301-d2-3-stack-tab-drawer/navigationLogic.mjs</code> into your Expo project root and rename it to <strong><code>navigationLogic.js</code></strong> (so extensionless <code>import ... from &#39;./navigationLogic&#39;</code> resolves cleanly in Metro), then replace <code>App.js</code> with the full screen code below (matching <code>chay/mma301-d2-3-stack-tab-drawer/app/App.js</code> — illustration only, not executed on the build machine):</p>
<pre><code class="language-jsx"><span class="tok-comment">// App.js — Complete PE 3-Tab skeleton nested inside Root NativeStack</span>
import React, { useCallback, useLayoutEffect, useState } from &#39;react&#39;;
import { FlatList, Pressable, StyleSheet, Text, View } from &#39;react-native&#39;;
import { NavigationContainer, useFocusEffect } from &#39;@react-navigation/native&#39;;
import { createNativeStackNavigator } from &#39;@react-navigation/native-stack&#39;;
import { createBottomTabNavigator } from &#39;@react-navigation/bottom-tabs&#39;;
import { Ionicons } from &#39;@expo/vector-icons&#39;;
import {
  parseDetailParams,
  resolveTabIconName,
  toggleFavoriteId,
} from &#39;./navigationLogic&#39;;

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const CATALOG = [
  { id: 101, name: &#39;Keychron K2 Mechanical&#39;, category: &#39;Keyboard&#39;, price: 89 },
  { id: 102, name: &#39;MX Master 3S Mouse&#39;, category: &#39;Mouse&#39;, price: 99 },
  { id: 103, name: &#39;Anker 7-in-1 USB-C Hub&#39;, category: &#39;Hub&#39;, price: 45 },
];

<span class="tok-comment">// Temporary in-memory store for Chapter 2 (swap to AsyncStorage in Lesson 4.3)</span>
let savedFavoriteIds = [101];

function HomeScreen({ navigation }) {
  const [favoriteIds, setFavoriteIds] = useState(savedFavoriteIds);

  useFocusEffect(
    useCallback(() =&gt; {
      setFavoriteIds([...savedFavoriteIds]);
    }, [])
  );

  const handleToggle = (id) =&gt; {
    savedFavoriteIds = toggleFavoriteId(savedFavoriteIds, id);
    setFavoriteIds(savedFavoriteIds);
  };

  return (
    &lt;View style&#61;{styles.container}&gt;
      &lt;FlatList
        data={CATALOG}
        keyExtractor={(item) =&gt; String(item.id)}
        renderItem={({ item }) =&gt; {
          const isFav = favoriteIds.includes(item.id);
          return (
            &lt;View style&#61;{styles.card}&gt;
              &lt;Pressable
                style&#61;{styles.cardBody}
                onPress={() =&gt;
                  navigation.navigate(&#39;Detail&#39;, { itemId: item.id, title: item.name })
                }
              &gt;
                &lt;Text style&#61;{styles.itemTitle}&gt;{item.name}&lt;/Text&gt;
                &lt;Text style&#61;{styles.itemSub}&gt;{item.category} · &#36;{item.price}&lt;/Text&gt;
              &lt;/Pressable&gt;
              &lt;Pressable onPress={() =&gt; handleToggle(item.id)} hitSlop={8}&gt;
                &lt;Ionicons
                  name={isFav ? &#39;heart&#39; : &#39;heart-outline&#39;}
                  size={24}
                  color={isFav ? &#39;#e11d48&#39; : &#39;#64748b&#39;}
                /&gt;
              &lt;/Pressable&gt;
            &lt;/View&gt;
          );
        }}
      /&gt;
    &lt;/View&gt;
  );
}

function FavoriteScreen({ navigation }) {
  const [favoriteIds, setFavoriteIds] = useState([]);

  useFocusEffect(
    useCallback(() =&gt; {
      setFavoriteIds([...savedFavoriteIds]);
    }, [])
  );

  const favItems = CATALOG.filter((item) =&gt; favoriteIds.includes(item.id));
  return (
    &lt;View style&#61;{styles.container}&gt;
      {favItems.length === 0 ? (
        &lt;Text style&#61;{styles.empty}&gt;No favorites yet. Tap a heart on Home.&lt;/Text&gt;
      ) : (
        &lt;FlatList
          data={favItems}
          keyExtractor={(item) =&gt; String(item.id)}
          renderItem={({ item }) =&gt; (
            &lt;Pressable
              style&#61;{styles.card}
              onPress={() =&gt;
                navigation.navigate(&#39;Detail&#39;, { itemId: item.id, title: item.name })
              }
            &gt;
              &lt;Text style&#61;{styles.itemTitle}&gt;{item.name}&lt;/Text&gt;
              &lt;Ionicons name=&quot;chevron-forward&quot; size={20} color=&quot;#64748b&quot; /&gt;
            &lt;/Pressable&gt;
          )}
        /&gt;
      )}
    &lt;/View&gt;
  );
}

function ExploreScreen({ navigation }) {
  const budgetItems = CATALOG.filter((item) =&gt; item.price &lt; 95);
  return (
    &lt;View style&#61;{styles.container}&gt;
      &lt;Text style&#61;{styles.sectionHint}&gt;Under $95 picks&lt;/Text&gt;
      {budgetItems.map((item) =&gt; (
        &lt;Pressable
          key={item.id}
          style&#61;{styles.card}
          onPress={() =&gt;
            navigation.navigate(&#39;Detail&#39;, { itemId: item.id, title: item.name })
          }
        &gt;
          &lt;Text style&#61;{styles.itemTitle}&gt;{item.name}&lt;/Text&gt;
          &lt;Text style&#61;{styles.itemSub}&gt;&#36;{item.price}&lt;/Text&gt;
        &lt;/Pressable&gt;
      ))}
    &lt;/View&gt;
  );
}

function DetailScreen({ route, navigation }) {
  const parsed = parseDetailParams(route.params);
  const item = parsed.ok ? CATALOG.find((e) =&gt; e.id === parsed.itemId) : null;
  const [isFav, setIsFav] = useState(item ? savedFavoriteIds.includes(item.id) : false);

  useLayoutEffect(() =&gt; {
    navigation.setOptions({
      title: item ? item.name : &#39;Not Found&#39;,
      headerRight: () =&gt;
        item ? (
          &lt;Pressable
            onPress={() =&gt; {
              savedFavoriteIds = toggleFavoriteId(savedFavoriteIds, item.id);
              setIsFav(savedFavoriteIds.includes(item.id));
            }}
            hitSlop={8}
          &gt;
            &lt;Ionicons
              name={isFav ? &#39;heart&#39; : &#39;heart-outline&#39;}
              size={22}
              color={isFav ? &#39;#e11d48&#39; : &#39;#0f172a&#39;}
            /&gt;
          &lt;/Pressable&gt;
        ) : null,
    });
  }, [navigation, item, isFav]);

  if (!parsed.ok || !item) {
    return (
      &lt;View style&#61;{styles.container}&gt;
        &lt;Text style&#61;{styles.empty}&gt;Invalid item parameter: {parsed.error}&lt;/Text&gt;
      &lt;/View&gt;
    );
  }

  return (
    &lt;View style&#61;{styles.container}&gt;
      &lt;Text style&#61;{styles.detailTitle}&gt;{item.name}&lt;/Text&gt;
      &lt;Text style&#61;{styles.itemSub}&gt;Category: {item.category} · Price: &#36;{item.price}&lt;/Text&gt;
      &lt;Pressable
        style&#61;{styles.primaryBtn}
        onPress={() =&gt;
          <span class="tok-comment">// v7: popTo() pops Detail cleanly (depth=1). On v6, use navigate(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; }).</span>
          navigation.popTo(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })
        }
      &gt;
        &lt;Text style&#61;{styles.primaryBtnText}&gt;Jump to Favorite tab&lt;/Text&gt;
      &lt;/Pressable&gt;
    &lt;/View&gt;
  );
}

function MainTabs() {
  return (
    &lt;Tab.Navigator
      screenOptions={({ route }) =&gt; ({
        tabBarActiveTintColor: &#39;#2563eb&#39;,
        tabBarInactiveTintColor: &#39;#64748b&#39;,
        tabBarIcon: ({ focused, color, size }) =&gt; (
          &lt;Ionicons name={resolveTabIconName(route.name, focused)} size={size} color={color} /&gt;
        ),
      })}
    &gt;
      &lt;Tab.Screen name=&quot;Home&quot; component={HomeScreen} /&gt;
      &lt;Tab.Screen name=&quot;Favorite&quot; component={FavoriteScreen} /&gt;
      &lt;Tab.Screen name=&quot;Explore&quot; component={ExploreScreen} /&gt;
    &lt;/Tab.Navigator&gt;
  );
}

export default function App() {
  return (
    &lt;NavigationContainer&gt;
      &lt;RootStack.Navigator&gt;
        &lt;RootStack.Screen name=&quot;MainTabs&quot; component={MainTabs} options={{ headerShown: false }} /&gt;
        &lt;RootStack.Screen name=&quot;Detail&quot; component={DetailScreen} /&gt;
      &lt;/RootStack.Navigator&gt;
    &lt;/NavigationContainer&gt;
  );
}</code></pre>

<p>When Expo Go finishes bundling, here is what you will see and feel on your phone:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Single clean header bar (no double header)</div><div class="lz-nsub">Because <code>MainTabs</code> sets <code>headerShown: false</code>, each tab displays only its own clean native header (<code>Home</code>, <code>Favorite</code>, <code>Explore</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Three white product cards + red/gray heart icons</div><div class="lz-nsub">Tapping a heart toggles its color instantly; switching to the <code>Favorite</code> tab shows the updated list immediately thanks to <code>useFocusEffect</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Full-screen Detail push covering the bottom bar</div><div class="lz-nsub">Tapping any card pushes <code>Detail</code> on RootStack: the bottom tabs vanish cleanly, the header title updates to the product name via <code>setOptions</code>, and a heart icon appears in <code>headerRight</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Back arrow &amp; cross-navigator jump</div><div class="lz-nsub">Pressing Back returns to the exact tab you came from (<code>Explore</code> stays <code>Explore</code>); tapping "Jump to Favorite tab" calls <code>popTo(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })</code> (v7) to pop <code>Detail</code> cleanly and land directly on <code>Favorite</code> (use <code>navigate</code> if your <code>package.json</code> is on v6).</div></div></div>
</div>

<div class="callout ok"><p><strong>Try <code>DrawerExample.js</code> on Expo Go too:</strong> (1) Run <code>npx expo install @react-navigation/drawer react-native-gesture-handler react-native-reanimated</code>. (2) Keep <code>import &#39;react-native-gesture-handler&#39;;</code> on line 1 of your entry file. For <code>react-native-reanimated</code>, recent Expo SDKs using <code>babel-preset-expo</code> usually configure the Babel plugin automatically, <strong>but</strong> if Metro throws a Reanimated/worklets error (or you use a custom <code>babel.config.js</code>), follow the official Drawer/Reanimated docs to add <code>&#39;react-native-reanimated/plugin&#39;</code> (or <code>&#39;react-native-worklets/plugin&#39;</code> on Reanimated v4+) as the <strong>last</strong> item in <code>plugins</code> inside <code>babel.config.js</code>, then restart Metro with a clean cache (<code>npx expo start -c</code>). (3) Copy <code>chay/mma301-d2-3-stack-tab-drawer/app/DrawerExample.js</code> into your project and temporarily replace <code>App.js</code> with <code>export { default } from &#39;./DrawerExample&#39;;</code> to test swiping from the edge, tapping the hamburger <code>Toggle Drawer</code> button, switching between nested <code>MainTabs</code> and <code>Settings</code>, and trying <code>drawerPosition: &#39;right&#39;</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>navigate(&#39;Home&#39;)</code> instead of <code>replace(&#39;Home&#39;)</code> after Login, and forgetting to rename <code>.mjs</code> to <code>.js</code>.</strong> If you call <code>navigation.navigate(&#39;Home&#39;)</code> from <code>LoginScreen</code>, <code>Login</code> remains at index 0 of the back stack — pressing Android Hardware Back sends a signed-in user right back to the Login form! Always use <code>replace(&#39;Home&#39;)</code> (or better yet, render an Auth Stack vs App Stack conditionally based on <code>userToken</code>). Also remember: when copying <code>navigationLogic.mjs</code> into your blank Expo project, rename it to <code>navigationLogic.js</code> so <code>import ... from &#39;./navigationLogic&#39;</code> resolves seamlessly.</p></div>

<h3>🎯 What the exam asks</h3>
<p>Navigation hooks, lifecycle behavior, and core navigator types appear in almost every MMA301 Progress Test 1 and Final Exam (50 questions, pass gate ≥ 4), and nested Tab+Stack is the mandatory backbone of every Practical Exam (85 minutes). Practice these 5 brand-new exam-style questions:</p>

<ol>
<li><strong>Code reading (<code>useIsFocused</code> + <code>useEffect</code>):</strong> A <code>CatalogScreen</code> uses <code>const isFocused = useIsFocused();</code> and inside <code>useEffect</code> logs <code>&#39;Catalog active&#39;</code> when <code>isFocused</code> is true, otherwise logs <code>&#39;Catalog paused&#39;</code>, with dependency <code>[isFocused]</code>. The user opens <code>CatalogScreen</code> first and then taps the <code>Cart</code> tab. What is logged in order?<br>
<strong>Answer:</strong> <code>&#39;Catalog active&#39;</code> first, followed by <code>&#39;Catalog paused&#39;</code>. <em>Why:</em> On initial mount while visible, <code>isFocused</code> is <code>true</code>. Switching tabs blurs <code>CatalogScreen</code> without unmounting it, flipping <code>isFocused</code> to <code>false</code> and re-running the effect.</li>
<li><strong>Hook selection (route params &amp; route name):</strong> Inside a child component deep below <code>DetailScreen</code> (not receiving <code>route</code> as a prop), which hook gives you both <code>route.name</code> and <code>route.params</code>?<br>
<strong>Answer:</strong> <code>useRoute()</code> from <code>@react-navigation/native</code> (not <code>useNavigation()</code>, which gives navigation actions like <code>navigate</code>/<code>goBack</code>, and not <code>useIsFocused()</code>, which only returns a boolean).</li>
<li><strong><code>useFocusEffect</code> behavior:</strong> If a screen registers <code>useFocusEffect(useCallback(() =&gt; { loadItems(); }, []))</code>, when does <code>loadItems()</code> execute?<br>
<strong>Answer:</strong> Every time the screen gains focus (both on initial mount and on every subsequent return from another tab or popped stack screen) — NOT only once on mount (that would be <code>useEffect(..., [])</code>) and NOT when unfocused (that is when the optional cleanup function runs).</li>
<li><strong>Back stack trace (<code>navigate</code> vs <code>push</code> vs <code>replace</code>):</strong> Your stack is currently <code>[Home, ProductDetail(id=5)]</code>. From <code>ProductDetail(id=5)</code>, you call <code>navigation.push(&#39;ProductDetail&#39;, { id: 9 })</code>, then call <code>navigation.goBack()</code>. What is the active screen?<br>
<strong>Answer:</strong> <code>ProductDetail(id=5)</code>. <em>Why:</em> <code>push</code> stacked a second <code>ProductDetail</code> instance on top (<code>[Home, ProductDetail(5), ProductDetail(9)]</code>), so a single <code>goBack()</code> pops only <code>id=9</code>. Had you called <code>navigate</code> instead of <code>push</code> while already focused on <code>ProductDetail</code>, the stack would have stayed depth 2 (true in both v6 and v7) and <code>goBack()</code> would have landed on <code>Home</code>.</li>
<li><strong>Main navigators &amp; Android component trap:</strong> Which navigator is <em>not</em> one of the three main navigators bundled in modern React Navigation (v5+) — Stack, Tab, Drawer, or Switch Navigator? And on Android's core <code>DrawerLayoutAndroid</code> component, which prop renders the slide-out panel content?<br>
<strong>Answer:</strong> <code>SwitchNavigator</code> is not bundled in modern React Navigation (auth switching uses conditional rendering). For <code>DrawerLayoutAndroid</code>, the prop is <code>renderNavigationView</code> (and <code>drawerPosition</code> controls left vs right).</li>
</ol>

<div class="callout ok"><p><strong>How to score full marks on MMA301 Practical Exam (PE):</strong> In recent PE papers (check real papers in the <a href="/exam?course=MMA301">Exam Room</a> and the full 85-minute walkthrough in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-3-giai-de-pe">Lesson 6.3</a>), <strong>Task 1</strong> requires 3 bottom tabs switchable in a single tap (<code>Home</code>, <code>Favorite</code>, <code>Explore</code>); <strong>Tasks 2, 4, and 5</strong> require tapping an image or title to open <code>Detail</code>; and <strong>Task 4</strong> requires the <code>Favorite</code> tab to reflect additions/deletions immediately. Build the <code>RootStack &gt; MainTabs + Detail</code> skeleton in the first 5 minutes, add <code>headerShown: false</code> on <code>MainTabs</code>, and put <code>useFocusEffect</code> on <code>Favorite</code> (and <code>Home</code>/<code>Explore</code> if they show heart icons) so you never lose points to stale UI!</p></div>

<h3>How companies do this</h3>
<ul>
<li><strong>Conditional Auth Stack instead of <code>replace</code>:</strong> Production apps rarely call <code>replace(&#39;Home&#39;)</code> after login. Instead, they read <code>isAuthenticated</code> from Auth Context or Redux and render either the <code>AuthStack</code> (<code>Login</code>, <code>Register</code>) or the <code>AppStack</code> (<code>MainTabs</code>, <code>Detail</code>) inside <code>&lt;NavigationContainer&gt;</code>. When the user logs out or a refresh token expires, React Navigation automatically tears down the entire authenticated stack in one clean transition.</li>
<li><strong>Typed route param lists (TypeScript):</strong> Teams define a central <code>RootStackParamList</code> type so passing <code>{ id: 12 }</code> when <code>Detail</code> expects <code>{ itemId: number }</code> fails at compile time in VS Code instead of crashing at runtime on a customer's phone.</li>
<li><strong>Root Navigation Ref for Push Notifications:</strong> When a user taps a push notification outside any screen component (Chapter 4), apps use <code>createNavigationContainerRef()</code> attached to <code>&lt;NavigationContainer ref={navigationRef}&gt;</code> to navigate safely once <code>navigationRef.isReady()</code> is true.</li>
<li><strong>Centralized screen analytics:</strong> Instead of sprinkling tracking calls in 40 screens, teams attach <code>onStateChange</code> on <code>&lt;NavigationContainer&gt;</code> to log screen views in one place.</li>
</ul>

<div class="note-ct"><p><strong>Real-world note (cuongthai.com vs CT Language iOS app):</strong> On the <code>cuongthai.com</code> web platform (Next.js), every lesson lives at a shareable URL and browser navigation replaces the page view. On the mobile side (like the CT Language iOS app), users expect instant bottom-tab switching and native swipe-back gestures that preserve scroll position in long lesson or vocabulary lists — that exact difference in user expectation is why React Navigation maintains a live screen stack in memory rather than mimicking a browser reload.</p></div>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"What is the difference between <code>navigation.navigate()</code>, <code>navigation.push()</code>, and <code>navigation.popTo()</code> in React Navigation?"</strong><br>
<em>Short answer:</em> <code>push()</code> always stacks a brand-new instance of the target screen on top (ideal for recursive screens like profile → follower profile). <code>navigate()</code> depends on the version: if you are <em>already on</em> that screen name, it updates params in place in both v6 and v7; if the screen sits deeper in the stack, <strong>v6</strong> pops back to it, whereas <strong>v7</strong> pushes a new screen on top instead — so in v7 you use <code>navigation.popTo(name, params)</code> (or <code>navigate(name, params, { pop: true })</code>) to pop back to an existing screen.</li>
<li><strong>"Why does <code>useEffect(..., [])</code> fail to refresh data when a user switches back to a Bottom Tab, and how do you fix it?"</strong><br>
<em>Short answer:</em> Tab screens remain mounted when you switch away, so mount-only <code>useEffect</code> runs just once. The fix is <code>useFocusEffect(useCallback(() =&gt; { ... }, []))</code> from <code>@react-navigation/native</code>, which re-runs every time the screen gains focus and runs its cleanup when blurred.</li>
<li><strong>"How do you hide the Bottom Tab bar on a Detail screen without messy hacks?"</strong><br>
<em>Short answer:</em> Nest the Bottom Tab Navigator <em>inside</em> a Root Native Stack Navigator, and place <code>Detail</code> as a sibling screen of <code>MainTabs</code> in that Root Stack (with <code>headerShown: false</code> on <code>MainTabs</code>). Pushing <code>Detail</code> naturally covers the bottom bar.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all four Node simulations locally from your workspace folder: <code>node chay/mma301-d2-3-stack-tab-drawer/01-navigation-stack-simulator.mjs</code>, <code>02-nested-tab-stack-router.mjs</code>, <code>03-focus-lifecycle-simulator.mjs</code>, and <code>04-drawer-state-simulator.mjs</code>, and trace each back-stack depth, Drawer toggle, and focus transition.</li>
<li>Create a blank Expo project (<code>npx create-expo-app@latest nav-pe-demo --template blank</code>), install the React Navigation packages with <code>npx expo install</code>, check <code>package.json</code> (Expo SDK &amp; React Navigation v6/v7), copy <code>navigationLogic.mjs</code> as <code>navigationLogic.js</code> and <code>app/App.js</code>, then launch it on Expo Go (and optionally swap in <code>app/DrawerExample.js</code> to test the nested Drawer).</li>
<li>Add a 4th item to <code>CATALOG</code>, toggle hearts on both <code>Home</code> and inside <code>Detail</code>'s <code>headerRight</code> button, and verify the <code>Favorite</code> tab updates immediately without reloading Expo.</li>
<li>Apply the same <code>RootStack &gt; MainTabs (Home / Favorite / Explore) + Detail</code> skeleton to your ongoing capstone project from <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-9-lab">Lab 1</a> so you are ready for forms in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Lesson 2.4</a> and <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-6-lab">Lab 2</a>.</li>
</ol>
<p><strong>Done when:</strong> All 4 Node demos exit cleanly with <code>depth=1</code> after <code>popToTop()</code>, <code>tabBarVisible=false</code> on <code>Detail</code>, <code>useFocusEffect</code> printing <code>[101,102]</code> then <code>[102]</code>, and Drawer toggling <code>open=true/false</code> with <code>side=right</code>; and on Expo Go, tapping any card opens <code>Detail</code> covering the bottom tabs while toggling favorites reflects immediately on the <code>Favorite</code> tab.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">NavigationContainer</span><span class="v">The single root wrapper that manages navigation state, deep links, and Android Back events for the whole app.</span></div>
<div class="kv"><span class="k">Back stack</span><span class="v">The LIFO pile of mounted screens in a Stack Navigator that determines where <code>goBack()</code> returns.</span></div>
<div class="kv"><span class="k">Native Stack Navigator</span><span class="v">A stack navigator backed by native iOS/Android navigation primitives for smooth transitions.</span></div>
<div class="kv"><span class="k">Bottom Tabs Navigator</span><span class="v">A tab bar at the bottom of the screen that switches between peer top-level screens in one tap while keeping them mounted.</span></div>
<div class="kv"><span class="k">Drawer Navigator</span><span class="v">A slide-out side menu (configured via <code>drawerPosition</code> left/right) opened or toggled by swiping or calling <code>openDrawer()</code>, <code>closeDrawer()</code>, or <code>toggleDrawer()</code>.</span></div>
<div class="kv"><span class="k">route.params</span><span class="v">A serializable object passed from one screen to another (e.g., <code>{ itemId: 101 }</code>) and read via <code>route.params</code> or <code>useRoute()</code>.</span></div>
<div class="kv"><span class="k">useFocusEffect</span><span class="v">A React Navigation hook (paired with <code>useCallback</code>) that runs side effects every time a mounted screen gains focus.</span></div>
<div class="kv"><span class="k">Nested navigators</span><span class="v">Placing one navigator inside another (such as Bottom Tabs inside a Root Native Stack) so Detail screens cleanly cover the tab bar.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Always wrap the entire app in exactly one <code>&lt;NavigationContainer&gt;</code>, and choose among Native Stack (hierarchical drill-down), Bottom Tabs (3–5 peer sections), and Drawer (secondary side menu).</li>
<li>Know your stack actions across versions: <code>navigate</code> updates params when already on that screen (v6 &amp; v7), pops back only in v6, and pushes a new screen in v7; use <code>popTo</code> (or <code>navigate(..., { pop: true })</code>) to pop back in v7, <code>push</code> to always stack a new instance, <code>replace</code> to swap the top screen (after Login), <code>goBack</code> to pop one, and <code>popToTop</code> to clear back to root.</li>
<li>For the MMA301 PE 3-tab pattern, nest <code>MainTabs</code> (with <code>headerShown: false</code>) inside a Root <code>NativeStack</code> alongside <code>Detail</code> so pushing <code>Detail</code> covers the bottom tab bar automatically.</li>
<li>Keep <code>route.params</code> lightweight and JSON-serializable, validate incoming params defensively against malformed deep links, and update dynamic headers via <code>navigation.setOptions</code> inside <code>useLayoutEffect</code>.</li>
<li>Because tab and stack screens stay mounted in memory, use <code>useFocusEffect(useCallback(..., []))</code> (not mount-only <code>useEffect([])</code>) to reload the <code>Favorite</code> list whenever the user returns to that tab.</li>
<li>Expo Router is file-based routing built on top of React Navigation — learn the explicit React Navigation API first for MMA301 exams, then explore Expo Router in <code>/courses/react-native</code>.</li>
</ul>

<h3>📚 Further reading &amp; video</h3>
<a class="link-card" href="https://www.youtube.com/watch?v=0-S5a0eXPoc" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Video: React Native Tutorial for Beginners (Programming with Mosh — English captions)</span><span class="lc-sub">Hands-on visual walkthrough of Expo, core components, and multi-screen mobile app structure.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/getting-started" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Getting Started</span><span class="lc-sub">Official installation steps for Expo, peer dependencies, and NavigationContainer setup.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/native-stack-navigator" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Native Stack Navigator</span><span class="lc-sub">Full API reference for createNativeStackNavigator, header options, push, replace, and popToTop.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/bottom-tab-navigator" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Bottom Tabs Navigator</span><span class="lc-sub">Official guide to tabBarIcon, tabBarActiveTintColor, tabBarBadge, and screenOptions.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/drawer-navigator" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Drawer Navigator</span><span class="lc-sub">Setup instructions for @react-navigation/drawer, gesture handler, and custom drawer content.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/nesting-navigators" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Nesting Navigators</span><span class="lc-sub">Deep guide on combining Tab + Stack, avoiding double headers, and cross-navigator navigation.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/use-focus-effect" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — useFocusEffect</span><span class="lc-sub">Official rules for pairing useFocusEffect with useCallback and cleaning up async tasks on blur.</span></span>
</a>
<a class="link-card" href="https://docs.expo.dev/guides/icons/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Expo Docs — Icons (@expo/vector-icons)</span><span class="lc-sub">How to pick and render Ionicons and other built-in vector icon families in Expo.</span></span>
</a>
<a class="link-card" href="https://docs.expo.dev/router/introduction/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Expo Docs — Introduction to Expo Router</span><span class="lc-sub">Overview of file-based routing built on top of React Navigation for modern Expo projects.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MMA301 · Chương 2 · Bài 2.3 · Buổi 9 (FLM) · CLO4</span>
<h2>React Navigation đi sâu: Stack, Bottom Tabs, Drawer, tham số và navigator lồng nhau</h2>
<p class="lead">Học từ React web (FER202) sang, bạn đã quen chuyện chuyển trang là đổi đường dẫn URL trên thanh địa chỉ trình duyệt. Trên điện thoại không có thanh địa chỉ — thay vào đó, các màn hình xếp chồng như lá bài, chuyển nhanh qua thanh tab dưới đáy, hoặc trượt ra từ ngăn kéo cạnh bên. Bài này ứng với <strong>Buổi 9 của giáo trình FLM (CLO4)</strong> và đi sâu hơn hẳn phần mở đầu ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-1-navigation">Bài 2.1</a>: bạn sẽ làm chủ <strong>React Navigation</strong> (thư viện điều hướng chuẩn của React Native), chạy mô phỏng ngăn xếp màn hình thật bằng Node.js, dựng đúng khuôn 3 tab + màn Detail của đề Practical Exam FPTU, gắn icon tab bằng <code>@expo/vector-icons</code>, tải lại danh sách yêu thích bằng <code>useFocusEffect</code> và biết nó khác Expo Router ở đâu.</p>

<h3>1. Vì sao điều hướng di động không giống định tuyến web — và ba bộ điều hướng cốt lõi</h3>
<p>Ở web React dùng React Router (bạn đã học ở <a href="/academy/courses/front-end-web-development-with-react">FER202</a> và có thể học sâu hơn ở <a href="/courses/react/learn?lessonSlug=rx-7-1-router">khoá React Bài 7.1</a>), khi đi từ <code>/products</code> sang <code>/products/12</code>, component danh sách thường bị gỡ khỏi DOM (unmount) rồi component chi tiết mới được gắn vào (mount). App di động vận hành khác hẳn. Hãy hình dung <strong>một chiếc bàn làm việc với ba kiểu sắp hồ sơ</strong>:</p>
<ul>
<li><strong>Native Stack Navigator (ngăn xếp màn hình native — <code>createNativeStackNavigator</code>):</strong> giống một chồng thẻ bài xếp chồng lên nhau. Mở màn hình chi tiết là đặt thêm một lá bài lên đỉnh chồng; vuốt từ cạnh trái (iOS) hoặc bấm nút Back phần cứng (Android) là nhấc lá trên cùng ra để lộ lá bên dưới — vẫn sống nguyên, vẫn cuộn đúng vị trí pixel bạn đang đọc dở.</li>
<li><strong>Bottom Tabs Navigator (thanh tab dưới đáy — <code>createBottomTabNavigator</code>):</strong> giống ba thẻ bìa phân mục lớn luôn ghim dưới đáy màn hình (ví dụ <code>Home</code>, <code>Favorite</code>, <code>Explore</code>). Chạm một lần là chuyển ngay giữa các mục ngang hàng mà không làm mất trạng thái của tab vừa rời đi.</li>
<li><strong>Drawer Navigator (ngăn kéo trượt bên cạnh — <code>createDrawerNavigator</code>):</strong> giống ngăn tủ trượt ra từ mép trái màn hình, hợp cho các mục phụ như Cài đặt, Tài khoản, Trợ giúp khi app có quá nhiều khu vực không nhét vừa 3–5 tab dưới đáy.</li>
</ul>

<p><img src="https://media.cuongthai.com/images/academy/MMA301/mma301-d2-3-stack-tab-drawer-a1.webp" alt="Minh hoạ ba kiểu điều hướng của React Navigation: ngăn kéo Drawer trượt từ cạnh trái, màn hình Bottom Tabs với ba biểu tượng (nhà, tim, la bàn), và màn hình Chi tiết đẩy lên đỉnh Stack che phủ thanh tab bên dưới"></p>

<p>Tất cả navigator (bộ điều hướng) đều phải nằm trong <strong>duy nhất một <code>&lt;NavigationContainer&gt;</code> gốc</strong>. Hãy coi <code>NavigationContainer</code> như đài kiểm soát không lưu của cả ứng dụng: nó giữ toàn bộ cây trạng thái điều hướng (navigation state tree), bắt sự kiện nút Back cứng trên Android, xử lý đường dẫn mở sâu vào app (deep link), và cấp các hook như <code>useNavigation</code>, <code>useRoute</code>, <code>useIsFocused</code>, <code>useFocusEffect</code> cho mọi component con bên trong.</p>

<table>
<thead>
<tr><th>Navigator</th><th>Gói cài &amp; hàm tạo</th><th>Liên tưởng đời thường</th><th>Khi nào nên dùng</th></tr>
</thead>
<tbody>
<tr><td><strong>Native Stack</strong></td><td><code>@react-navigation/native-stack</code><br><code>createNativeStackNavigator()</code></td><td>Chồng bài (vào sau ra trước — LIFO)</td><td>Danh sách → Chi tiết, Thanh toán bước 1 → 2 → 3, Đăng nhập → Nhập OTP. Dùng thẳng thành phần native của hệ điều hành (<code>UINavigationController</code> trên iOS, <code>Fragment</code> trên Android) nên chuyển cảnh rất mượt.</td></tr>
<tr><td><strong>Bottom Tabs</strong></td><td><code>@react-navigation/bottom-tabs</code><br><code>createBottomTabNavigator()</code></td><td>Thẻ bìa ghim dưới đáy</td><td>3–5 mục chính ngang hàng, chạm một cái là tới ngay (đúng khuôn đề PE môn MMA301: <code>Home</code>, <code>Favorite</code>, <code>Explore</code>).</td></tr>
<tr><td><strong>Drawer</strong></td><td><code>@react-navigation/drawer</code><br><code>createDrawerNavigator()</code></td><td>Ngăn kéo trượt mép trái</td><td>Trang quản trị, menu phụ (Cài đặt, Giới thiệu, Hỗ trợ), hoặc app có từ 6 khu vực trở lên. Cần cài thêm <code>react-native-gesture-handler</code> và <code>react-native-reanimated</code>.</td></tr>
</tbody>
</table>

<div class="callout warn"><p><strong>Hai điểm hay ra đề Final Exam cần nhớ ngay từ đầu:</strong> Thứ nhất, React Navigation bản hiện đại (v5 trở đi) đi kèm ba họ navigator chính là Stack, Tab, Drawer — <strong>không</strong> còn gói sẵn <code>SwitchNavigator</code> nữa (luồng đăng nhập giờ dùng kỹ thuật render có điều kiện ngay trong Stack, xem Mục "Ở công ty làm thế nào"). Thứ hai, bản thân React Native có một component lõi chỉ dành riêng cho Android tên là <code>DrawerLayoutAndroid</code> (nhận prop <code>renderNavigationView</code> để vẽ nội dung ngăn kéo và <code>drawerPosition</code> chọn trái/phải); khi làm app đa nền tảng bằng Expo bạn gần như luôn dùng <code>@react-navigation/drawer</code> để chạy giống nhau trên cả iOS lẫn Android, nhưng <code>DrawerLayoutAndroid</code> vẫn hay xuất hiện trong câu trắc nghiệm FE.</p></div>

<p>Vì <code>createDrawerNavigator</code> là một mục riêng trong đề cương, ta hãy xem đầy đủ cách một Drawer thực tế <strong>lồng Bottom Tabs (hoặc Stack) bên trong</strong>, cấu hình <code>drawerPosition</code> và gọi các lệnh <code>openDrawer()</code>, <code>toggleDrawer()</code>, <code>closeDrawer()</code> (lưu ở <code>chay/mma301-d2-3-stack-tab-drawer/app/DrawerExample.js</code> — chỉ in minh hoạ vì máy soạn không chạy Expo; xem Mục 7 để chạy thử trên Expo Go):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Phải import ở dòng đầu tiên của tệp gốc để bật cử chỉ vuốt ngăn kéo</span>
import &#39;react-native-gesture-handler&#39;;
import React from &#39;react&#39;;
import { Pressable, StyleSheet, Text, View } from &#39;react-native&#39;;
import { DrawerActions, NavigationContainer } from &#39;@react-navigation/native&#39;;
import { createDrawerNavigator } from &#39;@react-navigation/drawer&#39;;
import { createBottomTabNavigator } from &#39;@react-navigation/bottom-tabs&#39;;
import { Ionicons } from &#39;@expo/vector-icons&#39;;

const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

function FeedScreen({ navigation }) {
  return (
    &lt;View style&#61;{styles.center}&gt;
      &lt;Text style&#61;{styles.title}&gt;Feed Tab (inside Drawer)&lt;/Text&gt;
      &lt;Pressable
        style&#61;{styles.btn}
        onPress={() =&gt; navigation.dispatch(DrawerActions.toggleDrawer())}
      &gt;
        &lt;Text style&#61;{styles.btnText}&gt;Toggle Drawer&lt;/Text&gt;
      &lt;/Pressable&gt;
    &lt;/View&gt;
  );
}

function ProfileScreen() {
  return (
    &lt;View style&#61;{styles.center}&gt;
      &lt;Text style&#61;{styles.title}&gt;Profile Tab&lt;/Text&gt;
    &lt;/View&gt;
  );
}

function MainTabs() {
  return (
    &lt;Tab.Navigator
      screenOptions={({ navigation, route }) =&gt; ({
        tabBarActiveTintColor: &#39;#2563eb&#39;,
        headerLeft: () =&gt; (
          &lt;Pressable
            style&#61;{styles.menuBtn}
            onPress={() =&gt; navigation.dispatch(DrawerActions.toggleDrawer())}
          &gt;
            &lt;Ionicons name=&quot;menu&quot; size={24} color=&quot;#0f172a&quot; /&gt;
          &lt;/Pressable&gt;
        ),
        tabBarIcon: ({ focused, color, size }) =&gt; (
          &lt;Ionicons
            name={
              route.name === &#39;Feed&#39;
                ? focused ? &#39;newspaper&#39; : &#39;newspaper-outline&#39;
                : focused ? &#39;person&#39; : &#39;person-outline&#39;
            }
            size={size}
            color={color}
          /&gt;
        ),
      })}
    &gt;
      &lt;Tab.Screen name=&quot;Feed&quot; component={FeedScreen} /&gt;
      &lt;Tab.Screen name=&quot;Profile&quot; component={ProfileScreen} /&gt;
    &lt;/Tab.Navigator&gt;
  );
}

function SettingsScreen({ navigation }) {
  return (
    &lt;View style&#61;{styles.center}&gt;
      &lt;Text style&#61;{styles.title}&gt;Settings Screen&lt;/Text&gt;
      &lt;View style&#61;{styles.row}&gt;
        &lt;Pressable style&#61;{styles.btn} onPress={() =&gt; navigation.openDrawer()}&gt;
          &lt;Text style&#61;{styles.btnText}&gt;Open&lt;/Text&gt;
        &lt;/Pressable&gt;
        &lt;Pressable style&#61;{styles.btn} onPress={() =&gt; navigation.toggleDrawer()}&gt;
          &lt;Text style&#61;{styles.btnText}&gt;Toggle&lt;/Text&gt;
        &lt;/Pressable&gt;
        &lt;Pressable style&#61;{styles.btnAlt} onPress={() =&gt; navigation.closeDrawer()}&gt;
          &lt;Text style&#61;{styles.btnText}&gt;Close&lt;/Text&gt;
        &lt;/Pressable&gt;
      &lt;/View&gt;
    &lt;/View&gt;
  );
}

export default function DrawerExample() {
  return (
    &lt;NavigationContainer&gt;
      &lt;Drawer.Navigator
        screenOptions={{
          drawerPosition: &#39;left&#39;, <span class="tok-comment">// Đổi thành &#39;right&#39; nếu muốn ngăn kéo bộ lọc trượt từ cạnh phải</span>
          drawerActiveTintColor: &#39;#2563eb&#39;,
          drawerType: &#39;front&#39;,
        }}
      &gt;
        &lt;Drawer.Screen
          name=&quot;MainTabs&quot;
          component={MainTabs}
          options={{
            title: &#39;Home &amp; Profile&#39;,
            headerShown: false, <span class="tok-comment">// Tránh nhân đôi header: Tab bên trong tự vẽ header + nút menu</span>
            drawerIcon: ({ color, size }) =&gt; (
              &lt;Ionicons name=&quot;albums-outline&quot; size={size} color={color} /&gt;
            ),
          }}
        /&gt;
        &lt;Drawer.Screen
          name=&quot;Settings&quot;
          component={SettingsScreen}
          options={{
            drawerIcon: ({ color, size }) =&gt; (
              &lt;Ionicons name=&quot;settings-outline&quot; size={size} color={color} /&gt;
            ),
          }}
        /&gt;
      &lt;/Drawer.Navigator&gt;
    &lt;/NavigationContainer&gt;
  );
}</code></pre>

<p><strong>Lồng Drawer + Tab/Stack, <code>drawerPosition</code> và các lệnh điều khiển ngăn kéo:</strong></p>
<ul>
<li><strong>Ba lệnh điều khiển:</strong> Màn hình nằm trực tiếp trong <code>Drawer.Navigator</code> (như <code>SettingsScreen</code>) gọi thẳng <code>navigation.openDrawer()</code> (mở), <code>navigation.closeDrawer()</code> (đóng) và <code>navigation.toggleDrawer()</code> (đảo trạng thái đóng/mở). Nếu đứng từ màn con nằm trong Tab hoặc Stack lồng bên trong (như <code>FeedScreen</code>), hãy gọi <code>navigation.dispatch(DrawerActions.toggleDrawer())</code> (nhập từ <code>@react-navigation/native</code>) để lệnh đi ngược lên Drawer cha một cách an toàn.</li>
<li><strong><code>drawerPosition</code> &amp; <code>drawerType</code>:</strong> <code>drawerPosition</code> nhận <code>&#39;left&#39;</code> (mặc định) hoặc <code>&#39;right&#39;</code> (rất hợp làm bảng lọc sản phẩm bên phải); <code>drawerType</code> hỗ trợ <code>&#39;front&#39;</code>, <code>&#39;back&#39;</code>, <code>&#39;slide&#39;</code> hoặc <code>&#39;permanent&#39;</code> (máy tính bảng).</li>
<li><strong>Lồng Drawer với Tab hoặc Stack:</strong> Đặt <code>Tab.Navigator</code> hoặc <code>Stack.Navigator</code> vào một <code>Drawer.Screen</code>, bật <code>headerShown: false</code> trên <code>Drawer.Screen</code> ngoài cùng để tránh lỗi hai thanh tiêu đề chồng nhau, rồi gắn nút ba gạch (hamburger) ở <code>headerLeft</code> của navigator bên trong gọi <code>DrawerActions.toggleDrawer()</code>.</li>
</ul>

<p>Ta kiểm chứng ngay vòng đời đóng/mở Drawer (<code>openDrawer</code>, <code>toggleDrawer</code>, <code>closeDrawer</code>, đổi <code>drawerPosition</code> và nhảy vào tab lồng bên trong) bằng Node.js (<code>chay/mma301-d2-3-stack-tab-drawer/04-drawer-state-simulator.mjs</code>):</p>
<div class="out">=== Drawer + Nested Tabs Simulation ===
[1. Initial state] open=false | route=MainTabs | tab=Feed | side=left
[2. openDrawer()] open=true | route=MainTabs | tab=Feed | side=left
[3. toggleDrawer() (closes)] open=false | route=MainTabs | tab=Feed | side=left
[4. toggleDrawer() (opens)] open=true | route=MainTabs | tab=Feed | side=left
[5. Select Settings in drawer] open=false | route=Settings | tab=- | side=left
[6. Switch side -&gt; drawerPosition="right"] open=false | route=Settings | tab=- | side=right
[7. openDrawer() on right] open=true | route=Settings | tab=- | side=right
[8. Jump to MainTabs/Profile] open=false | route=MainTabs | tab=Profile | side=right
[9. closeDrawer() (idempotent)] open=false | route=MainTabs | tab=Profile | side=right</div>

<h3>2. Bên trong ngăn xếp màn hình (back stack): navigate, push, goBack, replace, popToTop, params và setOptions</h3>
<p>Mọi component màn hình được đăng ký vào navigator đều tự động nhận hai prop: <code>navigation</code> (chứa các hàm di chuyển màn hình và chỉnh thanh tiêu đề) và <code>route</code> (chứa thông tin tuyến hiện tại, gồm <code>route.name</code> là tên màn hình và <code>route.params</code> là đối tượng tham số truyền sang). Nếu bạn đứng ở một component con lồng sâu bên trong (ví dụ thẻ <code>ProductCard</code> không phải là Screen trực tiếp), đừng truyền prop <code>navigation</code> qua 4–5 tầng — hãy gọi trực tiếp hook <code>useNavigation()</code> và <code>useRoute()</code> từ <code>@react-navigation/native</code>.</p>

<p>Người mới rất hay tưởng <code>navigate</code> và <code>push</code> giống hệt nhau, cho tới ngày họ làm tính năng bấm "Sản phẩm liên quan" ngay trong màn <code>Detail</code> rồi thấy nút Back hoạt động kỳ lạ. Hãy nhìn rõ từng hành động tác động lên <strong>back stack</strong> (ngăn xếp lịch sử màn hình) ra sao:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">replace</span><span class="lz-t">Đổi màn trên đỉnh</span><span class="lz-d">Thay <code>Login</code> bằng <code>Home</code>. Độ sâu vẫn là 1 — bấm Back không thể quay lại màn <code>Login</code>.</span></div>
<div class="lz-step"><span class="lz-k">navigate</span><span class="lz-t">Cập nhật tại chỗ hoặc đẩy mới (v6 vs v7)</span><span class="lz-d">Nếu <em>đang đứng sẵn</em> trên <code>Detail</code>, cập nhật tham số tại chỗ (đúng cả v6 và v7). Nếu màn đích nằm sâu bên dưới: <strong>v6</strong> lùi về màn cũ, còn <strong>v7</strong> đẩy thêm màn mới lên đỉnh!</span></div>
<div class="lz-step"><span class="lz-k">push</span><span class="lz-t">Luôn chồng thêm màn mới</span><span class="lz-d">Gọi <code>push(&#39;Detail&#39;, { itemId: 303 })</code> luôn đẩy thêm một bản <code>Detail</code> mới lên đỉnh ngay cả khi đang đứng trên <code>Detail</code>.</span></div>
<div class="lz-step"><span class="lz-k">popTo (v7)</span><span class="lz-t">Lùi về đúng màn theo tên</span><span class="lz-d"><code>popTo(&#39;Detail&#39;)</code> (hoặc <code>navigate(name, params, { pop: true })</code>) đóng các màn phía trên để quay về màn đã có trong stack ở v7.</span></div>
<div class="lz-step"><span class="lz-k">goBack / popToTop</span><span class="lz-t">Lùi 1 bước hoặc về gốc</span><span class="lz-d"><code>goBack()</code> bỏ 1 lá trên cùng; <code>popToTop()</code> quét sạch mọi lá phía trên để về thẳng màn gốc trong 1 chạm.</span></div>
</div>

<table>
<thead>
<tr><th>Hành động</th><th>React Navigation v6</th><th>React Navigation v7 (mặc định Expo mới)</th><th>Khi nào dùng</th></tr>
</thead>
<tbody>
<tr><td><code>navigate(name, params)</code></td><td>Nếu <code>name</code> có sẵn đâu đó trong stack thì lùi về và gộp tham số; chưa có thì đẩy mới.</td><td>Chỉ cập nhật tham số nếu <strong>đang đứng sẵn</strong> trên <code>name</code>; nếu <code>name</code> nằm sâu trong stack thì <strong>đẩy màn mới</strong> lên đỉnh.</td><td>Đi tiếp sang màn mới (Home → Detail), hoặc đổi tham số ngay trên màn đang mở.</td></tr>
<tr><td><code>popTo(name, params)</code></td><td><em>Chưa có ở v6</em> (v6 dùng <code>navigate</code> trực tiếp).</td><td>Lùi về màn có tên <code>name</code> đang tồn tại trong stack và gộp tham số (tương đương <code>navigate(name, params, { pop: true })</code>).</td><td>Quay ngược từ màn sâu (vd: Reviews → Detail, hoặc Detail → MainTabs/Favorite) mà không nhân bản màn hình.</td></tr>
<tr><td><code>push(name, params)</code></td><td>Luôn chồng thêm một bản mới lên đỉnh stack.</td><td>Luôn chồng thêm một bản mới lên đỉnh stack.</td><td>Đi sâu nhiều tầng trên cùng một loại màn (Detail #202 → Sản phẩm liên quan #303).</td></tr>
<tr><td><code>replace(name, params)</code></td><td>Thay thế trực tiếp màn trên đỉnh.</td><td>Thay thế trực tiếp màn trên đỉnh.</td><td>Login → Home để bấm Back không quay lại được màn đăng nhập.</td></tr>
<tr><td><code>goBack()</code> / <code>popToTop()</code> / <code>reset()</code></td><td>Lùi 1 màn / về thẳng gốc / xoá và dựng lại cả stack.</td><td>Hành vi giống hệt v6.</td><td>Nút Back / về thẳng trang chủ / xoá sạch lịch sử khi đăng xuất.</td></tr>
</tbody>
</table>

<p>Để <strong>nhìn tận mắt</strong> ngăn xếp biến đổi theo đúng hành vi React Navigation v7, ta tách nguyên lý của Native Stack thành hàm thuần JavaScript và chạy thật bằng Node.js (<code>chay/mma301-d2-3-stack-tab-drawer/01-navigation-stack-simulator.mjs</code> nhập <code>createStackNavigatorEngine</code> từ <code>navigationLogic.mjs</code>). Theo dõi độ sâu <code>depth</code> và mã khoá <code>key</code> ở từng bước:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d2-3-stack-tab-drawer/01-navigation-stack-simulator.mjs</span>
import { createStackNavigatorEngine } from &#39;./navigationLogic.mjs&#39;;

const nav = createStackNavigatorEngine(&#39;Login&#39;);

function logStep(label, res) {
  const top = nav.getCurrentRoute();
  console.log(&#96;[&#36;{label}] action=&#36;{res.action} | depth=&#36;{nav.getDepth()} | title=&quot;&#36;{top.options.title}&quot;&#96;);
  console.log(&#96;  stack: &#36;{nav.formatStack()}&#96;);
}

console.log(&#39;=== Initial stack ===&#39;);
console.log(&#96;  stack: &#36;{nav.formatStack()}&#96;);

logStep(&#39;1. Login OK -&gt; replace(&quot;Home&quot;)&#39;, nav.replace(&#39;Home&#39;));
logStep(&#39;2. Press Back on Home&#39;, nav.goBack());
logStep(&#39;3. Open item 101 -&gt; navigate(&quot;Detail&quot;)&#39;, nav.navigate(&#39;Detail&#39;, { itemId: 101 }));
logStep(&#39;4. Already on Detail -&gt; navigate(&quot;Detail&quot;, 202) (updates params)&#39;, nav.navigate(&#39;Detail&#39;, { itemId: 202 }));
logStep(&#39;5. Open related item -&gt; push(&quot;Detail&quot;, 303)&#39;, nav.push(&#39;Detail&#39;, { itemId: 303 }));
logStep(&#39;6. Open reviews -&gt; navigate(&quot;Reviews&quot;, 303)&#39;, nav.navigate(&#39;Reviews&#39;, { itemId: 303 }));
logStep(&#39;7. Update header -&gt; setOptions({ title })&#39;, nav.setOptions({ title: &#39;Keychron K2&#39; }));
logStep(&#39;8. Back to Detail (v7) -&gt; popTo(&quot;Detail&quot;)&#39;, nav.popTo(&#39;Detail&#39;));
logStep(&#39;9. Press Back once -&gt; goBack()&#39;, nav.goBack());
logStep(&#39;10. Jump straight home -&gt; popToTop()&#39;, nav.popToTop());
logStep(&#39;11. Sign out -&gt; reset([{ name: &quot;Login&quot; }])&#39;, nav.reset([{ name: &#39;Login&#39; }]));</code></pre>
<div class="out">=== Initial stack ===
  stack: Login(Login-1)
[1. Login OK -&gt; replace("Home")] action=replace | depth=1 | title="Home"
  stack: Home(Home-2)
[2. Press Back on Home] action=goBack(blocked-at-root) | depth=1 | title="Home"
  stack: Home(Home-2)
[3. Open item 101 -&gt; navigate("Detail")] action=navigate(new) | depth=2 | title="Detail"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":101})
[4. Already on Detail -&gt; navigate("Detail", 202) (updates params)] action=navigate(update-current) | depth=2 | title="Detail"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":202})
[5. Open related item -&gt; push("Detail", 303)] action=push | depth=3 | title="Detail"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":202}) -&gt; Detail(Detail-4 {"itemId":303})
[6. Open reviews -&gt; navigate("Reviews", 303)] action=navigate(new) | depth=4 | title="Reviews"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":202}) -&gt; Detail(Detail-4 {"itemId":303}) -&gt; Reviews(Reviews-5 {"itemId":303})
[7. Update header -&gt; setOptions({ title })] action=setOptions | depth=4 | title="Keychron K2"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":202}) -&gt; Detail(Detail-4 {"itemId":303}) -&gt; Reviews(Reviews-5 {"itemId":303})
[8. Back to Detail (v7) -&gt; popTo("Detail")] action=popTo | depth=3 | title="Detail"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":202}) -&gt; Detail(Detail-4 {"itemId":303})
[9. Press Back once -&gt; goBack()] action=goBack | depth=2 | title="Detail"
  stack: Home(Home-2) -&gt; Detail(Detail-3 {"itemId":202})
[10. Jump straight home -&gt; popToTop()] action=popToTop | depth=1 | title="Home"
  stack: Home(Home-2)
[11. Sign out -&gt; reset([{ name: "Login" }])] action=reset | depth=1 | title="Login"
  stack: Login(Login-6)</div>

<p>Đọc kỹ bước 3 tới bước 10 — một đoạn output ngắn này giải thích gần như trọn vẹn hành vi back stack trên di động:</p>
<ul>
<li><strong>Bước 4 vs Bước 5 vs Bước 8 (khác biệt v6 và v7):</strong> Ở Bước 4, vì bạn <em>đang đứng sẵn trên</em> <code>Detail</code> nên <code>navigate(&#39;Detail&#39;, { itemId: 202 })</code> chỉ cập nhật tham số ngay trên <code>Detail-3</code> (độ sâu giữ nguyên 2 — đúng ở <strong>cả v6 lẫn v7</strong>). Ở Bước 5, <code>push</code> chủ động chồng thêm bản mới <code>Detail-4</code> để nút Back lùi từng món liên quan. Sang Bước 8, đang đứng ở <code>Reviews</code> mà muốn quay về <code>Detail-4</code>, ta gọi <code>popTo(&#39;Detail&#39;)</code>: ở React Navigation <strong>v7</strong>, nếu gọi <code>navigate(&#39;Detail&#39;)</code> thường từ <code>Reviews</code>, thư viện sẽ đẩy thêm một màn <code>Detail</code> mới lên đỉnh (độ sâu 5) thay vì lùi về! Hãy kiểm tra phiên bản <code>@react-navigation/*</code> trong <code>package.json</code> và dùng <code>popTo(...)</code> (hoặc <code>navigate(name, params, { pop: true })</code>) mỗi khi muốn lùi về màn cũ trên v7.</li>
<li><strong><code>route.params</code> và <code>initialParams</code>:</strong> Chỉ truyền dữ liệu nhẹ và tuần tự hoá được thành JSON (JSON-serializable, như <code>{ itemId: 101, title: &#39;Keychron K2&#39; }</code>). Luôn đọc an toàn bằng toán tử truy cập tuỳ chọn <code>route.params?.itemId</code> hoặc khai báo giá trị mặc định qua prop <code>initialParams</code> trên <code>&lt;Stack.Screen&gt;</code> để màn hình không sập nếu bị mở mà thiếu tham số.</li>
<li><strong><code>navigation.setOptions</code>:</strong> Dùng để đổi tiêu đề thanh header động theo tên sản phẩm hoặc gắn nút trái tim vào góc phải (<code>headerRight</code>). Hãy đặt nó bên trong <code>useLayoutEffect</code> (ưu tiên hơn <code>useEffect</code> cho việc sửa header vì nó chạy trước khi màn hình vẽ lên mắt người dùng, tránh nhấp nháy tiêu đề cũ <code>Detail</code> trong tích tắc). Tuyệt đối không gọi <code>setOptions</code> thẳng trong thân hàm render!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ba lỗi khiến app báo lỗi hoặc cảnh báo đỏ ngay lập tức khi dùng Stack và params.</strong> (1) Bọc mỗi navigator trong một <code>&lt;NavigationContainer&gt;</code> riêng sẽ gây lỗi, vì toàn bộ app chỉ được có <em>duy nhất một</em> <code>NavigationContainer</code> ở gốc. (2) Truyền hàm callback hoặc đối tượng class vào <code>route.params</code> (ví dụ <code>navigate(&#39;Detail&#39;, { onToggle: handleToggle })</code>) sẽ bật cảnh báo vàng <em>"Non-serializable values were found in the navigation state"</em>, làm hỏng tính năng lưu trạng thái và deep link — hãy chia sẻ thay đổi qua lưu trữ cục bộ, Context (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-4-context-api">Bài 3.4</a>), hoặc tải lại khi focus. (3) Gọi <code>navigation.setOptions(...)</code> trực tiếp trong thân render gây vòng lặp render vô hạn; luôn đặt trong <code>useLayoutEffect</code> kèm mảng phụ thuộc <code>[navigation, ...]</code>.</p></div>

<h3>3. Lồng navigator: khuôn 3 tab trong Stack của đề PE vs Stack trong từng Tab</h3>
<p>Ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-1-navigation">Bài 2.1</a>, bạn từng thấy một gợi ý ngắn về kiểu đặt Stack nằm bên trong từng Tab. Trong thực tế làm app — và đặc biệt là khi thi <strong>Practical Exam (PE) MMA301</strong> — có hai kiểu lồng navigator phổ biến. Chọn đúng ngay từ phút đầu sẽ giúp bạn tiết kiệm cả 20 phút vật lộn với thanh tab dưới đáy:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">NavigationContainer</span><span class="lz-v">Đài điều khiển duy nhất ở gốc app (quản lý deep link, nút Back Android, sự kiện focus).</span></div>
<div class="lz-layer"><span class="lz-k">Root NativeStack</span><span class="lz-v">Ngăn xếp gốc chứa hai màn ngang hàng: <code>MainTabs</code> (tắt header riêng bằng <code>headerShown: false</code>) và <code>Detail</code> nằm trên cùng.</span></div>
<div class="lz-layer"><span class="lz-k">MainTabs (BottomTabs)</span><span class="lz-v">Chứa đúng 3 tab của đề PE: <code>Home</code>, <code>Favorite</code>, <code>Explore</code> — chạm 1 lần là đổi tab.</span></div>
<div class="lz-layer"><span class="lz-k">Detail (Stack Screen)</span><span class="lz-v">Được đẩy lên đỉnh Root Stack từ BẤT KỲ tab nào — tự động che phủ thanh Bottom Tabs và hiện nút Back native!</span></div>
</div>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Lồng Tab trong Root Stack (khuôn đề PE)</th><th>Lồng Stack trong từng Tab (gợi ý Bài 2.1)</th></tr>
</thead>
<tbody>
<tr><td><strong>Khi mở màn Detail</strong></td><td><code>Detail</code> trượt đè lên toàn màn hình và <strong>tự động ẩn thanh tab dưới đáy</strong> — không cần mẹo <code>tabBarStyle: { display: &#39;none&#39; }</code> dễ lỗi bố cục.</td><td>Thanh tab dưới đáy vẫn hiện bên dưới <code>Detail</code>; mỗi tab tự nhớ lịch sử xem sâu riêng của nó.</td></tr>
<tr><td><strong>Độ gọn của mã</strong></td><td>Chỉ khai báo <code>DetailScreen</code> <strong>một lần duy nhất</strong> trong Root Stack; cả <code>Home</code>, <code>Favorite</code>, <code>Explore</code> đều gọi <code>navigation.navigate(&#39;Detail&#39;, ...)</code>.</td><td>Phải đăng ký <code>DetailScreen</code> trong 3 stack con riêng biệt (HomeStack, FavStack, ExploreStack).</td></tr>
<tr><td><strong>Lỗi hai thanh tiêu đề (Double Header)</strong></td><td>Đặt <code>options={{ headerShown: false }}</code> trên màn <code>MainTabs</code> của Root Stack để chỉ hiện 1 header của tab đang chọn.</td><td>Đặt <code>headerShown: false</code> trên màn Tab để chỉ hiện 1 header của Stack con bên trong.</td></tr>
<tr><td><strong>Hợp nhất khi nào</strong></td><td><strong>Đề thi PE 85 phút môn MMA301</strong>, màn chi tiết sản phẩm thương mại điện tử, trình xem ảnh/video.</td><td>Mạng xã hội (Instagram, X) nơi người dùng hay lướt sâu ở từng tab độc lập rồi chuyển qua lại.</td></tr>
</tbody>
</table>

<p>Tình huống đặt ra: nếu người dùng đang đứng ở màn <code>Detail</code> và bấm nút "Sang tab Yêu thích" thì gọi thế nào? Vì <code>Favorite</code> nằm lồng bên trong navigator <code>MainTabs</code> ở dưới <code>Detail</code>, trên <strong>React Navigation v7</strong> (mặc định của Expo mới) bạn nên dùng <code>navigation.popTo(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })</code> (hoặc <code>navigation.navigate(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; }, { pop: true })</code>) để đóng gọn <code>Detail</code> và đưa độ sâu ngăn xếp về 1. (Cẩn thận: lệnh <code>navigation.navigate(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })</code> trần chỉ lùi về trên <strong>v6</strong>; sang <strong>v7</strong> nó có thể đẩy thêm một <code>MainTabs</code> mới lên trên <code>Detail</code> thành <code>[MainTabs, Detail, MainTabs]</code>! Hãy xem <code>package.json</code> để biết máy bạn đang cài v6 hay v7.)</p>

<p>Hãy chạy demo Node thứ hai (<code>chay/mma301-d2-3-stack-tab-drawer/02-nested-tab-stack-router.mjs</code>) để kiểm chứng cây điều hướng lồng nhau kiểu đề PE, hàm chọn icon Ionicons, và hàm kiểm tra an toàn <code>route.params</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d2-3-stack-tab-drawer/02-nested-tab-stack-router.mjs</span>
import {
  createNestedTabStackEngine,
  parseDetailParams,
  resolveTabIconName,
} from &#39;./navigationLogic.mjs&#39;;

const router = createNestedTabStackEngine([&#39;Home&#39;, &#39;Favorite&#39;, &#39;Explore&#39;], &#39;Home&#39;);

function printView(step, view) {
  console.log(
    &#96;&#36;{step}: root=&#36;{view.rootScreen} | activeTab=&#36;{view.activeTab} | tabBarVisible=&#36;{view.tabBarVisible} | depth=&#36;{view.stackDepth}&#96;
  );
}

console.log(&#39;=== Part A: PE 3-Tab inside Root NativeStack ===&#39;);
printView(&#39;1. Launch app&#39;, router.getActiveView());
printView(&#39;2. Tap Explore tab&#39;, router.switchTab(&#39;Explore&#39;));
printView(
  &#39;3. Tap card -&gt; Detail (covers tabs)&#39;,
  router.navigate(&#39;Detail&#39;, { itemId: 12, title: &#39;Mechanical Keyboard&#39; })
);
printView(&#39;4. Press Back -&gt; returns to Explore&#39;, router.goBack());
printView(
  &#39;5. From Explore -&gt; Detail #19&#39;,
  router.navigate(&#39;Detail&#39;, { itemId: 19, title: &#39;USB-C Dock&#39; })
);
printView(
  &#39;6. Cross-navigator popTo MainTabs/Favorite (v7)&#39;,
  router.popTo(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })
);</code></pre>
<div class="out">=== Part A: PE 3-Tab inside Root NativeStack ===
1. Launch app: root=MainTabs | activeTab=Home | tabBarVisible=true | depth=1
2. Tap Explore tab: root=MainTabs | activeTab=Explore | tabBarVisible=true | depth=1
3. Tap card -&gt; Detail (covers tabs): root=Detail | activeTab=Explore | tabBarVisible=false | depth=2
4. Press Back -&gt; returns to Explore: root=MainTabs | activeTab=Explore | tabBarVisible=true | depth=1
5. From Explore -&gt; Detail #19: root=Detail | activeTab=Explore | tabBarVisible=false | depth=2
6. Cross-navigator popTo MainTabs/Favorite (v7): root=MainTabs | activeTab=Favorite | tabBarVisible=true | depth=1

=== Part B: Ionicons mapping for 3 Bottom Tabs ===
  Home: focused="home" | unfocused="home-outline"
  Favorite: focused="heart" | unfocused="heart-outline"
  Explore: focused="compass" | unfocused="compass-outline"

=== Part C: Safe route.params validation (defending deep links) ===
  [Valid object] -&gt; {"ok":true,"itemId":12,"title":"Ergonomic Mouse","error":null}
  [String numeric ID] -&gt; {"ok":true,"itemId":42,"title":"Item #42","error":null}
  [Missing params] -&gt; {"ok":false,"itemId":null,"title":"Detail","error":"Missing route.params"}
  [Tampered SQL-like string] -&gt; {"ok":false,"itemId":null,"title":"Detail","error":"Invalid itemId: &#92;"12; DROP TABLE items&#92;""}
  [Negative ID] -&gt; {"ok":false,"itemId":null,"title":"Detail","error":"Invalid itemId: -5"}</div>

<div class="callout danger"><p><strong>Góc kẻ xấu — sửa tham số deep link và ảo tưởng "ẩn tab là đã phân quyền".</strong> Nhiều sinh viên mới làm app nghĩ rằng điện thoại không có thanh địa chỉ nên người dùng không thể sửa tham số hay tự mở màn hình ẩn. Thực tế không phải vậy: app di động có thể bị mở bằng deep link (<code>myapp://detail?itemId=...</code>), Android Intent có thể gọi thẳng Activity được mở công khai, và kẻ tấn công chỉ cần đặt proxy hoặc đọc gói JS là gọi thẳng API backend được. Hãy giữ hai nguyên tắc an toàn: (1) luôn kiểm tra hợp lệ <code>route.params</code> ngay đầu màn hình (như hàm <code>parseDetailParams</code> ở trên) để dữ liệu rỗng hoặc bị chèn chuỗi lạ chỉ hiện thông báo an toàn chứ không làm sập app hay ghép bừa vào truy vấn; (2) ẩn tab Admin trong React Navigation chỉ là <em>trải nghiệm giao diện</em>, tuyệt đối không phải <em>phân quyền bảo mật</em> — kiểm tra quyền thật luôn phải nằm ở máy chủ API (như bạn đã học ở <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a>), đồng thời khi đăng xuất phải dùng render có điều kiện hoặc <code>reset()</code> để bấm nút Back cứng trên Android không quay lại được màn hình cũ của tài khoản trước.</p></div>

<h3>4. Gắn icon cho thanh tab bằng @expo/vector-icons</h3>
<p>Expo đã tích hợp sẵn gói <code>@expo/vector-icons</code> (gồm các bộ icon phổ biến như <code>Ionicons</code>, <code>MaterialIcons</code>, <code>Feather</code>, <code>FontAwesome</code>), nên bạn có icon vector sắc nét ngay lập tức mà không cần cấu hình native phức tạp. Để quản lý icon cho cả 3 tab gọn trong một chỗ, hãy truyền một hàm vào prop <code>screenOptions</code> của <code>&lt;Tab.Navigator&gt;</code>:</p>
<pre><code class="language-jsx"><span class="tok-comment">// Cấu hình icon tập trung bằng hàm resolveTabIconName đã chạy kiểm ở Node</span>
<span class="tok-comment">// favoriteCount lấy từ state hoặc Context của bạn (Bài 3.4); đặt mặc định 0 để tránh lỗi ReferenceError</span>
import { Ionicons } from &#39;@expo/vector-icons&#39;;
import { resolveTabIconName } from &#39;./navigationLogic&#39;;

function MainTabs({ favoriteCount = 0 }) {
  return (
    &lt;Tab.Navigator
      screenOptions={({ route }) =&gt; ({
        tabBarActiveTintColor: &#39;#2563eb&#39;,
        tabBarInactiveTintColor: &#39;#64748b&#39;,
        tabBarIcon: ({ focused, color, size }) =&gt; (
          &lt;Ionicons
            name={resolveTabIconName(route.name, focused)}
            size={size}
            color={color}
          /&gt;
        ),
      })}
    &gt;
      &lt;Tab.Screen name=&quot;Home&quot; component={HomeScreen} /&gt;
      &lt;Tab.Screen
        name=&quot;Favorite&quot;
        component={FavoriteScreen}
        options={{ tabBarBadge: favoriteCount &gt; 0 ? favoriteCount : undefined }}
      /&gt;
      &lt;Tab.Screen name=&quot;Explore&quot; component={ExploreScreen} /&gt;
    &lt;/Tab.Navigator&gt;
  );
}</code></pre>
<p>Để ý hai chi tiết nhỏ nhưng giúp giao diện trông chuyên nghiệp hẳn: (1) khi tab đang được chọn (<code>focused === true</code>) ta hiện icon tô đặc (<code>home</code>, <code>heart</code>, <code>compass</code>), còn khi không chọn thì hiện icon viền mảnh (<code>home-outline</code>, <code>heart-outline</code>, <code>compass-outline</code>) đúng chuẩn giao diện iOS và Android; (2) với <code>tabBarBadge</code> (chấm đỏ hiện số lượng yêu thích), hãy truyền <code>undefined</code> khi số lượng bằng 0 để ẩn chấm đỏ đi, thay vì hiện số 0 rất xấu.</p>

<h3>5. Vòng đời màn hình &amp; useFocusEffect: vì sao tab Favorite trong đề PE hay bị cũ dữ liệu</h3>
<p>Đây là <strong>lỗi mất điểm phổ biến nhất trong đề Practical Exam Task 4</strong>: bạn bấm qua tab <code>Favorite</code> lúc đầu (đang rỗng), sau đó quay sang tab <code>Home</code> bấm tim cho hai món (lưu vào <code>AsyncStorage</code> — ta sẽ học kỹ ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d4-3-asyncstorage">Bài 4.3</a>), rồi bấm lại sang tab <code>Favorite</code> — thế mà màn hình <code>Favorite</code> VẪN TRỐNG TRƠN, phải tắt app mở lại mới thấy!</p>

<p><strong>Chuyện gì đã xảy ra bên dưới?</strong> Trong Bottom Tabs Navigator (và cả Stack Navigator khi có màn mới đẩy lên đè), rời khỏi một màn hình <em>không làm nó bị unmount</em>. Component đó vẫn nằm sống nguyên trong RAM để giữ vị trí cuộn và state cục bộ. Do đó, <code>useEffect(() =&gt; { loadFavorites(); }, [])</code> chỉ chạy <strong>đúng một lần lúc mở tab lần đầu tiên</strong> rồi im bặt mãi mãi ở những lần bạn quay lại sau đó!</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Mount</span><span class="lz-t">Mở tab Favorite lần đầu</span><span class="lz-d"><code>FavoriteScreen</code> được gắn lên cây. Cả <code>useEffect([])</code> lẫn <code>useFocusEffect</code> đều chạy và đọc ra <code>[]</code>.</span></div>
<div class="lz-step"><span class="lz-k">2. Blur</span><span class="lz-t">Chuyển sang Home / Detail</span><span class="lz-d"><code>FavoriteScreen</code> mất tiêu điểm (<code>isFocused = false</code>) và chạy hàm dọn dẹp, nhưng <strong>vẫn đang mounted</strong>.</span></div>
<div class="lz-step"><span class="lz-k">3. Đổi dữ liệu</span><span class="lz-t">Thả tim món #101, #102</span><span class="lz-d">Người dùng thêm yêu thích từ <code>Home</code> và <code>Detail</code>; kho lưu trữ giờ có <code>[101, 102]</code>.</span></div>
<div class="lz-step"><span class="lz-k">4. Re-focus</span><span class="lz-t">Quay lại tab Favorite</span><span class="lz-d">Không mount lại! <code>useEffect([])</code> bị bỏ qua (vẫn giữ mảng cũ <code>[]</code>), còn <code>useFocusEffect</code> chạy lại và hiện ngay <code>[101, 102]</code>.</span></div>
</div>

<p>React Navigation cung cấp hai hook chuyên xử lý trạng thái tiêu điểm (focus):</p>
<ul>
<li><strong><code>useFocusEffect(useCallback(() =&gt; { ... return () =&gt; { ... }; }, []))</code>:</strong> chạy hiệu ứng phụ mỗi khi màn hình được focus (nhìn thấy ở mặt trước), và chạy hàm dọn dẹp (cleanup) trả về mỗi khi màn hình mất focus (blur) hoặc bị unmount. Đây là vũ khí chuẩn để tải lại danh sách yêu thích từ <code>AsyncStorage</code>, làm mới dữ liệu API, hoặc tạm dừng video/đồng hồ đếm khi chuyển màn.</li>
<li><strong><code>useIsFocused()</code>:</strong> trả về giá trị boolean (<code>true</code> khi đang focus, <code>false</code> khi bị che hoặc đổi tab) và khiến component render lại khi trạng thái đổi — rất tiện để bật/tắt hoạt ảnh hoặc hiển thị có điều kiện, và <strong>rất hay ra trong đề Final Exam MMA301</strong>!</li>
</ul>

<p>Hãy chạy demo Node thứ ba (<code>chay/mma301-d2-3-stack-tab-drawer/03-focus-lifecycle-simulator.mjs</code> — lưu ý <code>AsyncStorage</code> ở đây được <strong>giả lập bằng <code>Map</code> trong bộ nhớ</strong> để chạy kiểm chứng bằng Node không cần Expo) để so trực tiếp <code>useEffect([])</code> bị cũ dữ liệu với <code>useFocusEffect</code> luôn tươi mới:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/mma301-d2-3-stack-tab-drawer/03-focus-lifecycle-simulator.mjs</span>
<span class="tok-comment">// Giả lập AsyncStorage bằng Map trong RAM (đúng chữ ký hàm bất đồng bộ)</span>
const fakeStorage = new Map([[&#39;favorites:se180001&#39;, JSON.stringify([])]]);

async function refocusFavoriteTab() {
  favoriteScreen.isFocused = true;
  <span class="tok-comment">// mounted đã là true từ trước nên useEffect(..., []) KHÔNG chạy lại!</span>
  favoriteScreen.focusRunCount += 1;
  favoriteScreen.listWithUseFocusEffect = await getFavoritesFromSimulatedStorage();
  console.log(
    &#96;[Focus] Returned to FavoriteScreen (remounted=false, isFocused=&#36;{favoriteScreen.isFocused}, focusRunCount=&#36;{favoriteScreen.focusRunCount})&#96;
  );
  console.log(&#96;  BUG  useEffect([]) still shows: &#36;{JSON.stringify(favoriteScreen.listWithUseEffectOnly)}&#96;);
  console.log(&#96;  OK   useFocusEffect reloads:    &#36;{JSON.stringify(favoriteScreen.listWithUseFocusEffect)}&#96;);
}</code></pre>
<div class="out">=== Focus Lifecycle Simulation (Simulated AsyncStorage in Node) ===
[Mount] FavoriteScreen mounted (isFocused=true)
  useEffect([]) list=[] | useFocusEffect list=[]
[Blur] Left FavoriteScreen -&gt; Home (still mounted=true, isFocused=false, cleanupCount=1)
[Home] Tapped heart on #101 -&gt; storage=[101]
[Detail] Opened Detail for #102 over tabs
[Detail] Tapped heart on #102 -&gt; storage=[101,102]
[Focus] Returned to FavoriteScreen (remounted=false, isFocused=true, focusRunCount=2)
  BUG  useEffect([]) still shows: []
  OK   useFocusEffect reloads:    [101,102]
[Blur] Left FavoriteScreen -&gt; Explore (still mounted=true, isFocused=false, cleanupCount=2)
[Explore] Removed #101 -&gt; storage=[102]
[Focus] Returned to FavoriteScreen (remounted=false, isFocused=true, focusRunCount=3)
  BUG  useEffect([]) still shows: []
  OK   useFocusEffect reloads:    [102]</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên bọc <code>useCallback</code> bên trong <code>useFocusEffect</code> sẽ gây vòng lặp vô hạn.</strong> Khác với <code>useEffect</code>, <code>useFocusEffect</code> chỉ nhận một tham số là hàm callback và sẽ chạy lại mỗi khi tham chiếu hàm đó thay đổi. Nếu bạn viết trần <code>useFocusEffect(() =&gt; { fetchData().then(setList); })</code> không có <code>useCallback(..., [])</code>, thì mỗi lần <code>setList</code> làm component render lại → sinh ra hàm mũi tên mới → kích hoạt <code>useFocusEffect</code> chạy tiếp → gọi tải dữ liệu vô tận làm treo máy! Hãy luôn bọc bằng <code>useCallback(..., [deps])</code>, và đừng truyền thẳng hàm <code>async</code> vào <code>useFocusEffect</code> (hãy khai báo hàm <code>async function load()</code> bên trong rồi gọi nó, vì <code>useFocusEffect</code> chỉ chấp nhận giá trị trả về là rỗng hoặc một hàm dọn dẹp đồng bộ).</p></div>

<h3>6. So sánh nhanh: React Navigation vs Expo Router (định tuyến theo tệp — file-based)</h3>
<p>Nếu bạn chạy <code>npx create-expo-app@latest</code> bằng mẫu mặc định hiện nay, Expo sẽ tạo thư mục <code>app/</code> dùng <strong>Expo Router</strong> — kiểu định tuyến theo tệp (file-based routing) lấy cảm hứng từ Next.js. Đừng hoang mang hay nhầm hai công cụ này đối nghịch nhau! Thực chất <strong>Expo Router được xây ngay trên nền React Navigation</strong>: nó đọc cấu trúc thư mục của bạn (<code>app/_layout.tsx</code>, <code>app/(tabs)/_layout.tsx</code>, <code>app/detail/[id].tsx</code>) rồi tự dựng sẵn cây Stack/Tab của React Navigation bên dưới.</p>

<table>
<thead>
<tr><th>Khía cạnh</th><th>React Navigation (khai báo bằng mã — FLM &amp; PE MMA301)</th><th>Expo Router (định tuyến theo tệp — mặc định Expo mới)</th></tr>
</thead>
<tbody>
<tr><td><strong>Cách khai báo màn hình</strong></td><td>Viết JSX tường minh: <code>&lt;Stack.Navigator&gt;</code>, <code>&lt;Tab.Navigator&gt;</code>, <code>&lt;Stack.Screen&gt;</code>.</td><td>Tạo tệp trong thư mục <code>app/</code>: <code>app/(tabs)/index.tsx</code>, <code>app/detail/[id].tsx</code>.</td></tr>
<tr><td><strong>Cách chuyển màn</strong></td><td><code>navigation.navigate(&#39;Detail&#39;, { itemId: 12 })</code>.</td><td><code>&lt;Link href=&quot;/detail/12&quot; /&gt;</code> hoặc <code>router.push(&#39;/detail/12&#39;)</code>.</td></tr>
<tr><td><strong>Deep link &amp; URL web</strong></td><td>Phải tự cấu hình đối tượng <code>linking</code> trên <code>NavigationContainer</code>.</td><td>Tự động ánh xạ URL cho mọi màn hình ngay từ đầu.</td></tr>
<tr><td><strong>Khi nào chọn cái nào</strong></td><td><strong>Dùng trong môn MMA301 (PE, FE, FLM)</strong> với <code>--template blank</code> để khớp 100% giáo trình và câu hỏi đề thi.</td><td>Rất tiện cho dự án Expo thực tế sau khi bạn đã nắm chắc gốc Stack/Tab ở bài này.</td></tr>
</tbody>
</table>

<p>Sau này đi làm hay muốn học sâu về Expo Router, học tiếp khoá <code>react-native</code> ở mục Courses: <a href="/courses/react-native/learn?lessonSlug=rn-3-1-file-based-routing">Bài 3.1 Định tuyến kiểu file-based căn bản</a>, <a href="/courses/react-native/learn?lessonSlug=rn-3-2-tab-stack">Bài 3.2 Điều hướng dạng tab và dạng stack</a>, <a href="/courses/react-native/learn?lessonSlug=rn-3-3-dynamic-route">Bài 3.3 Route động và tham số</a> và <a href="/courses/react-native/learn?lessonSlug=rn-3-4-auth-flow-nav">Bài 3.4 Luồng xác thực: bảo vệ màn hình</a>. Muốn đối chiếu lại route lồng nhau bên React web, xem thêm <a href="/courses/react/learn?lessonSlug=rx-7-2-layout">khoá React Bài 7.2</a>.</p>

<h3>7. Chạy thử từng bước trên điện thoại (Expo Go): app khuôn PE 3 tab + màn Detail hoàn chỉnh</h3>
<p>Gõ đúng chuỗi lệnh sau trên máy của bạn để chạy ứng dụng điều hướng lồng nhau hoàn chỉnh (<code>chay/mma301-d2-3-stack-tab-drawer/app/App.js</code>) trên điện thoại bằng Expo Go hoặc máy ảo Android:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo dự án Expo trắng (chưa dùng Expo Router — đúng khuôn thi PE MMA301)</span>
npx create-expo-app@latest nav-pe-demo --template blank
cd nav-pe-demo

<span class="tok-comment"># 2. Cài lõi React Navigation + Native Stack + Bottom Tabs + gói phụ thuộc native</span>
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context

<span class="tok-comment"># (Tuỳ chọn, chỉ cài thêm nếu bạn muốn thử DrawerExample.js)</span>
npx expo install @react-navigation/drawer react-native-gesture-handler react-native-reanimated

<span class="tok-comment"># 3. Khởi động Metro và quét mã QR bằng ứng dụng Expo Go trên điện thoại</span>
npx expo start</code></pre>

<div class="callout warn"><p><strong>Kiểm tra <code>package.json</code> ngay sau khi cài (phiên bản Expo SDK &amp; React Navigation):</strong> Luôn dùng <code>npx expo install</code> (đừng dùng <code>npm install</code> trần) để các gói native khớp đúng phiên bản Expo SDK. Hãy mở <code>package.json</code> và xem hai chỗ: (1) nếu lệnh <code>create-expo-app@latest</code> tạo dự án ở bản Expo SDK lệch với ứng dụng <strong>Expo Go</strong> đang cài trên điện thoại, Expo Go sẽ báo lỗi lệch SDK — cách xử lý là cập nhật Expo Go trên App Store / Play Store, hoặc tạo lại dự án khớp đúng bản SDK (ví dụ <code>--template blank-sdk-52</code>) rồi chạy <code>npx expo install --fix</code>; (2) xem phiên bản <code>@react-navigation/native</code> là <strong>v7</strong> (<code>^7.x</code>) hay <strong>v6</strong> (<code>^6.x</code>): trên v7 dùng <code>navigation.popTo(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })</code> (như trong <code>App.js</code> bên dưới), còn nếu đang ở v6 thì dùng <code>navigation.navigate(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })</code>.</p></div>

<p>Tiếp theo, chép tệp <code>chay/mma301-d2-3-stack-tab-drawer/navigationLogic.mjs</code> vào thư mục gốc dự án Expo của bạn rồi đổi tên thành <strong><code>navigationLogic.js</code></strong> (để lệnh <code>import ... from &#39;./navigationLogic&#39;</code> không đuôi phân giải gọn trong Metro), sau đó dán toàn bộ mã màn hình dưới đây vào <code>App.js</code> (khớp hoàn toàn với <code>chay/mma301-d2-3-stack-tab-drawer/app/App.js</code> — chỉ in minh hoạ, máy soạn không có Expo để chạy trực tiếp):</p>
<pre><code class="language-jsx"><span class="tok-comment">// App.js — Khung PE 3 tab lồng trong Root NativeStack hoàn chỉnh</span>
import React, { useCallback, useLayoutEffect, useState } from &#39;react&#39;;
import { FlatList, Pressable, StyleSheet, Text, View } from &#39;react-native&#39;;
import { NavigationContainer, useFocusEffect } from &#39;@react-navigation/native&#39;;
import { createNativeStackNavigator } from &#39;@react-navigation/native-stack&#39;;
import { createBottomTabNavigator } from &#39;@react-navigation/bottom-tabs&#39;;
import { Ionicons } from &#39;@expo/vector-icons&#39;;
import {
  parseDetailParams,
  resolveTabIconName,
  toggleFavoriteId,
} from &#39;./navigationLogic&#39;;

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const CATALOG = [
  { id: 101, name: &#39;Keychron K2 Mechanical&#39;, category: &#39;Keyboard&#39;, price: 89 },
  { id: 102, name: &#39;MX Master 3S Mouse&#39;, category: &#39;Mouse&#39;, price: 99 },
  { id: 103, name: &#39;Anker 7-in-1 USB-C Hub&#39;, category: &#39;Hub&#39;, price: 45 },
];

<span class="tok-comment">// Biến lưu tạm trong RAM cho Chương 2 (sang Bài 4.3 sẽ thay bằng AsyncStorage thật)</span>
let savedFavoriteIds = [101];

function HomeScreen({ navigation }) {
  const [favoriteIds, setFavoriteIds] = useState(savedFavoriteIds);

  useFocusEffect(
    useCallback(() =&gt; {
      setFavoriteIds([...savedFavoriteIds]);
    }, [])
  );

  const handleToggle = (id) =&gt; {
    savedFavoriteIds = toggleFavoriteId(savedFavoriteIds, id);
    setFavoriteIds(savedFavoriteIds);
  };

  return (
    &lt;View style&#61;{styles.container}&gt;
      &lt;FlatList
        data={CATALOG}
        keyExtractor={(item) =&gt; String(item.id)}
        renderItem={({ item }) =&gt; {
          const isFav = favoriteIds.includes(item.id);
          return (
            &lt;View style&#61;{styles.card}&gt;
              &lt;Pressable
                style&#61;{styles.cardBody}
                onPress={() =&gt;
                  navigation.navigate(&#39;Detail&#39;, { itemId: item.id, title: item.name })
                }
              &gt;
                &lt;Text style&#61;{styles.itemTitle}&gt;{item.name}&lt;/Text&gt;
                &lt;Text style&#61;{styles.itemSub}&gt;{item.category} · &#36;{item.price}&lt;/Text&gt;
              &lt;/Pressable&gt;
              &lt;Pressable onPress={() =&gt; handleToggle(item.id)} hitSlop={8}&gt;
                &lt;Ionicons
                  name={isFav ? &#39;heart&#39; : &#39;heart-outline&#39;}
                  size={24}
                  color={isFav ? &#39;#e11d48&#39; : &#39;#64748b&#39;}
                /&gt;
              &lt;/Pressable&gt;
            &lt;/View&gt;
          );
        }}
      /&gt;
    &lt;/View&gt;
  );
}

function FavoriteScreen({ navigation }) {
  const [favoriteIds, setFavoriteIds] = useState([]);

  useFocusEffect(
    useCallback(() =&gt; {
      setFavoriteIds([...savedFavoriteIds]);
    }, [])
  );

  const favItems = CATALOG.filter((item) =&gt; favoriteIds.includes(item.id));
  return (
    &lt;View style&#61;{styles.container}&gt;
      {favItems.length === 0 ? (
        &lt;Text style&#61;{styles.empty}&gt;No favorites yet. Tap a heart on Home.&lt;/Text&gt;
      ) : (
        &lt;FlatList
          data={favItems}
          keyExtractor={(item) =&gt; String(item.id)}
          renderItem={({ item }) =&gt; (
            &lt;Pressable
              style&#61;{styles.card}
              onPress={() =&gt;
                navigation.navigate(&#39;Detail&#39;, { itemId: item.id, title: item.name })
              }
            &gt;
              &lt;Text style&#61;{styles.itemTitle}&gt;{item.name}&lt;/Text&gt;
              &lt;Ionicons name=&quot;chevron-forward&quot; size={20} color=&quot;#64748b&quot; /&gt;
            &lt;/Pressable&gt;
          )}
        /&gt;
      )}
    &lt;/View&gt;
  );
}

function ExploreScreen({ navigation }) {
  const budgetItems = CATALOG.filter((item) =&gt; item.price &lt; 95);
  return (
    &lt;View style&#61;{styles.container}&gt;
      &lt;Text style&#61;{styles.sectionHint}&gt;Under $95 picks&lt;/Text&gt;
      {budgetItems.map((item) =&gt; (
        &lt;Pressable
          key={item.id}
          style&#61;{styles.card}
          onPress={() =&gt;
            navigation.navigate(&#39;Detail&#39;, { itemId: item.id, title: item.name })
          }
        &gt;
          &lt;Text style&#61;{styles.itemTitle}&gt;{item.name}&lt;/Text&gt;
          &lt;Text style&#61;{styles.itemSub}&gt;&#36;{item.price}&lt;/Text&gt;
        &lt;/Pressable&gt;
      ))}
    &lt;/View&gt;
  );
}

function DetailScreen({ route, navigation }) {
  const parsed = parseDetailParams(route.params);
  const item = parsed.ok ? CATALOG.find((e) =&gt; e.id === parsed.itemId) : null;
  const [isFav, setIsFav] = useState(item ? savedFavoriteIds.includes(item.id) : false);

  useLayoutEffect(() =&gt; {
    navigation.setOptions({
      title: item ? item.name : &#39;Not Found&#39;,
      headerRight: () =&gt;
        item ? (
          &lt;Pressable
            onPress={() =&gt; {
              savedFavoriteIds = toggleFavoriteId(savedFavoriteIds, item.id);
              setIsFav(savedFavoriteIds.includes(item.id));
            }}
            hitSlop={8}
          &gt;
            &lt;Ionicons
              name={isFav ? &#39;heart&#39; : &#39;heart-outline&#39;}
              size={22}
              color={isFav ? &#39;#e11d48&#39; : &#39;#0f172a&#39;}
            /&gt;
          &lt;/Pressable&gt;
        ) : null,
    });
  }, [navigation, item, isFav]);

  if (!parsed.ok || !item) {
    return (
      &lt;View style&#61;{styles.container}&gt;
        &lt;Text style&#61;{styles.empty}&gt;Invalid item parameter: {parsed.error}&lt;/Text&gt;
      &lt;/View&gt;
    );
  }

  return (
    &lt;View style&#61;{styles.container}&gt;
      &lt;Text style&#61;{styles.detailTitle}&gt;{item.name}&lt;/Text&gt;
      &lt;Text style&#61;{styles.itemSub}&gt;Category: {item.category} · Price: &#36;{item.price}&lt;/Text&gt;
      &lt;Pressable
        style&#61;{styles.primaryBtn}
        onPress={() =&gt;
          <span class="tok-comment">// v7: popTo() đóng gọn Detail (depth=1). Nếu package.json dùng v6, đổi thành navigate(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; }).</span>
          navigation.popTo(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })
        }
      &gt;
        &lt;Text style&#61;{styles.primaryBtnText}&gt;Jump to Favorite tab&lt;/Text&gt;
      &lt;/Pressable&gt;
    &lt;/View&gt;
  );
}

function MainTabs() {
  return (
    &lt;Tab.Navigator
      screenOptions={({ route }) =&gt; ({
        tabBarActiveTintColor: &#39;#2563eb&#39;,
        tabBarInactiveTintColor: &#39;#64748b&#39;,
        tabBarIcon: ({ focused, color, size }) =&gt; (
          &lt;Ionicons name={resolveTabIconName(route.name, focused)} size={size} color={color} /&gt;
        ),
      })}
    &gt;
      &lt;Tab.Screen name=&quot;Home&quot; component={HomeScreen} /&gt;
      &lt;Tab.Screen name=&quot;Favorite&quot; component={FavoriteScreen} /&gt;
      &lt;Tab.Screen name=&quot;Explore&quot; component={ExploreScreen} /&gt;
    &lt;/Tab.Navigator&gt;
  );
}

export default function App() {
  return (
    &lt;NavigationContainer&gt;
      &lt;RootStack.Navigator&gt;
        &lt;RootStack.Screen name=&quot;MainTabs&quot; component={MainTabs} options={{ headerShown: false }} /&gt;
        &lt;RootStack.Screen name=&quot;Detail&quot; component={DetailScreen} /&gt;
      &lt;/RootStack.Navigator&gt;
    &lt;/NavigationContainer&gt;
  );
}</code></pre>

<p>Khi Expo Go nạp xong, đây là 4 vùng bạn sẽ nhìn thấy và chạm thử được ngay trên điện thoại của mình:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Một thanh tiêu đề gọn sạch (không bị nhân đôi header)</div><div class="lz-nsub">Nhờ đặt <code>headerShown: false</code> trên <code>MainTabs</code>, mỗi tab chỉ hiện duy nhất thanh tiêu đề native của riêng mình (<code>Home</code>, <code>Favorite</code>, <code>Explore</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ba thẻ sản phẩm trắng + nút trái tim đỏ/xám</div><div class="lz-nsub">Bấm tim để đổi màu ngay lập tức; chuyển sang tab <code>Favorite</code> là thấy danh sách mới tinh nhờ <code>useFocusEffect</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Màn hình Detail trượt đè kín thanh tab dưới đáy</div><div class="lz-nsub">Chạm vào thẻ bất kỳ sẽ đẩy <code>Detail</code> lên RootStack: thanh 3 tab biến mất gọn gàng, tiêu đề header đổi sang tên sản phẩm qua <code>setOptions</code>, và góc phải hiện nút tim trong <code>headerRight</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nút Back quay đúng tab cũ &amp; nhảy xuyên navigator</div><div class="lz-nsub">Bấm Back trả bạn về đúng tab vừa xuất phát (từ <code>Explore</code> vào thì về lại <code>Explore</code>); bấm nút "Jump to Favorite tab" gọi <code>popTo(&#39;MainTabs&#39;, { screen: &#39;Favorite&#39; })</code> (v7) để đóng gọn <code>Detail</code> và đáp thẳng xuống tab <code>Favorite</code> (nếu <code>package.json</code> dùng v6 thì gọi <code>navigate</code>).</div></div></div>
</div>

<div class="callout ok"><p><strong>Chạy thử thêm <code>DrawerExample.js</code> trên Expo Go:</strong> (1) Cài đủ gói Drawer bằng <code>npx expo install @react-navigation/drawer react-native-gesture-handler react-native-reanimated</code>. (2) Giữ dòng <code>import &#39;react-native-gesture-handler&#39;;</code> ở dòng đầu tiên của tệp gốc. Với <code>react-native-reanimated</code>, các bản Expo SDK mới dùng <code>babel-preset-expo</code> thường tự cấu hình Babel plugin sẵn, <strong>nhưng</strong> nếu Metro báo lỗi Reanimated/worklets (hoặc bạn có tệp <code>babel.config.js</code> tuỳ chỉnh), hãy làm theo đúng tài liệu chính thức của React Navigation Drawer / Reanimated: thêm <code>&#39;react-native-reanimated/plugin&#39;</code> (hoặc <code>&#39;react-native-worklets/plugin&#39;</code> nếu cài Reanimated v4+) vào vị trí <strong>cuối cùng</strong> trong mảng <code>plugins</code> của <code>babel.config.js</code> rồi khởi động lại Metro kèm xoá cache (<code>npx expo start -c</code>). (3) Chép <code>chay/mma301-d2-3-stack-tab-drawer/app/DrawerExample.js</code> vào thư mục dự án và tạm thay nội dung <code>App.js</code> bằng <code>export { default } from &#39;./DrawerExample&#39;;</code> để tự vuốt cạnh mở ngăn kéo, bấm nút ba gạch <code>Toggle Drawer</code>, chuyển giữa <code>MainTabs</code> lồng bên trong và <code>Settings</code>, cũng như thử đổi <code>drawerPosition: &#39;right&#39;</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>navigate(&#39;Home&#39;)</code> thay vì <code>replace(&#39;Home&#39;)</code> sau đăng nhập, và quên đổi đuôi <code>.mjs</code> thành <code>.js</code>.</strong> Nếu ở <code>LoginScreen</code> bạn gọi <code>navigation.navigate(&#39;Home&#39;)</code>, màn <code>Login</code> vẫn nằm ở đáy ngăn xếp — người dùng bấm nút Back cứng trên Android sẽ bị đá ngược về trang Đăng nhập dù đã vào app rồi! Hãy luôn dùng <code>replace(&#39;Home&#39;)</code> (hoặc chuẩn hơn là render có điều kiện giữa Auth Stack và App Stack theo <code>userToken</code>). Ngoài ra, khi chép <code>navigationLogic.mjs</code> sang dự án Expo trắng, nhớ đổi tên thành <code>navigationLogic.js</code> để dòng <code>import ... from &#39;./navigationLogic&#39;</code> không bị Metro báo không tìm thấy tệp.</p></div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Các hook của React Navigation, vòng đời focus và loại navigator xuất hiện đều đặn trong Progress Test 1 lẫn Final Exam (50 câu, cổng điểm ≥ 4), còn khuôn lồng 3 Tab trong Stack là xương sống bắt buộc của đề Practical Exam (85 phút). Thử sức với 5 câu trắc nghiệm tình huống mới tinh theo đúng phong cách đề thi:</p>

<ol>
<li><strong>Đọc mã (<code>useIsFocused</code> + <code>useEffect</code>):</strong> Màn hình <code>CatalogScreen</code> gọi <code>const isFocused = useIsFocused();</code> và trong <code>useEffect</code> in ra <code>&#39;Catalog active&#39;</code> khi <code>isFocused</code> đúng, ngược lại in <code>&#39;Catalog paused&#39;</code>, với mảng phụ thuộc <code>[isFocused]</code>. Người dùng mở <code>CatalogScreen</code> đầu tiên rồi chạm sang tab <code>Cart</code>. Console in ra gì theo đúng thứ tự?<br>
<strong>Đáp án:</strong> In <code>&#39;Catalog active&#39;</code> trước, sau đó in <code>&#39;Catalog paused&#39;</code>. <em>Vì sao:</em> Lúc mới mount và đang hiển thị, <code>isFocused</code> là <code>true</code>. Khi đổi tab, <code>CatalogScreen</code> bị blur (nhưng chưa unmount), <code>isFocused</code> đổi sang <code>false</code> khiến <code>useEffect</code> chạy lại nhánh <code>else</code>.</li>
<li><strong>Chọn hook lấy tên route và tham số:</strong> Ở một component con nằm sâu dưới <code>DetailScreen</code> (không được truyền prop <code>route</code>), bạn gọi hook nào để đọc được cả <code>route.name</code> lẫn <code>route.params</code>?<br>
<strong>Đáp án:</strong> <code>useRoute()</code> từ <code>@react-navigation/native</code> (không phải <code>useNavigation()</code> — cái đó dùng để gọi <code>navigate</code>/<code>goBack</code>; cũng không phải <code>useIsFocused()</code> vì nó chỉ trả về <code>true</code>/<code>false</code>).</li>
<li><strong>Hành vi của <code>useFocusEffect</code>:</strong> Nếu một màn hình viết <code>useFocusEffect(useCallback(() =&gt; { loadItems(); }, []))</code>, hàm <code>loadItems()</code> chạy vào lúc nào?<br>
<strong>Đáp án:</strong> Chạy <em>mỗi lần</em> màn hình nhận focus (cả lúc mới mở lần đầu lẫn mọi lần quay lại từ tab khác hoặc từ màn stack phía trên) — KHÔNG chỉ chạy một lần duy nhất lúc mount (đó là <code>useEffect(..., [])</code>) và KHÔNG chạy lúc mất focus (lúc mất focus chỉ chạy hàm dọn dẹp cleanup nếu có).</li>
<li><strong>Lần dấu back stack (<code>navigate</code> vs <code>push</code> vs <code>replace</code>):</strong> Ngăn xếp hiện tại đang là <code>[Home, ProductDetail(id=5)]</code>. Đứng ở <code>ProductDetail(id=5)</code>, bạn gọi <code>navigation.push(&#39;ProductDetail&#39;, { id: 9 })</code>, sau đó gọi <code>navigation.goBack()</code>. Màn hình nào đang hiển thị?<br>
<strong>Đáp án:</strong> <code>ProductDetail(id=5)</code>. <em>Vì sao:</em> <code>push</code> đã chồng thêm bản <code>ProductDetail</code> thứ hai lên đỉnh (<code>[Home, ProductDetail(5), ProductDetail(9)]</code>), nên một lần <code>goBack()</code> chỉ gỡ mỗi <code>id=9</code>. Nếu trước đó gọi <code>navigate</code> thay vì <code>push</code> khi đang đứng sẵn trên <code>ProductDetail</code>, ngăn xếp vẫn chỉ sâu 2 (đúng ở cả v6 lẫn v7) và <code>goBack()</code> sẽ về thẳng <code>Home</code>.</li>
<li><strong>Bẫy các navigator chính &amp; component Android:</strong> Trong bốn cái tên Stack Navigator, Tab Navigator, Drawer Navigator và Switch Navigator, cái nào <em>không</em> còn được đóng gói sẵn làm navigator chính trong React Navigation hiện đại (v5+)? Và trên component lõi <code>DrawerLayoutAndroid</code> của React Native, prop nào nhận hàm vẽ nội dung ngăn kéo?<br>
<strong>Đáp án:</strong> <code>SwitchNavigator</code> không còn có sẵn (luồng đăng nhập chuyển sang render có điều kiện). Với <code>DrawerLayoutAndroid</code>, prop vẽ ngăn kéo là <code>renderNavigationView</code> (còn <code>drawerPosition</code> chỉnh mở từ trái hay phải).</li>
</ol>

<div class="callout ok"><p><strong>Mẹo ăn trọn điểm Practical Exam (PE) 85 phút:</strong> Xem qua các đề PE thật trong <a href="/exam?course=MMA301">Phòng thi MMA301</a> và lộ trình giải chi tiết ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-3-giai-de-pe">Bài 6.3</a>, bạn sẽ thấy mẫu số chung cực rõ: <strong>Task 1</strong> bắt buộc có 3 bottom tab chuyển qua lại chỉ với 1 lần chạm (<code>Home</code>, <code>Favorite</code>, <code>Explore</code>); <strong>Task 2, 4, 5</strong> yêu cầu chạm vào ảnh hoặc tiêu đề để mở <code>Detail</code>; và <strong>Task 4</strong> yêu cầu màn <code>Favorite</code> cập nhật ngay sau khi thêm/xoá. Hãy dựng ngay khung <code>RootStack &gt; MainTabs + Detail</code> trong 5 phút đầu, nhớ tắt header trùng bằng <code>headerShown: false</code> trên <code>MainTabs</code>, và đặt <code>useFocusEffect</code> ở <code>Favorite</code> (cùng <code>Home</code>/<code>Explore</code> nếu có hiện icon tim) để không bao giờ mất điểm oan vì dữ liệu cũ!</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Render có điều kiện Auth Stack vs App Stack thay vì dùng <code>replace</code>:</strong> Ở dự án công ty, sau khi đăng nhập đội ngũ ít khi gọi <code>navigation.replace(&#39;Home&#39;)</code>. Thay vào đó, họ đọc <code>isAuthenticated</code> từ Auth Context hoặc Redux và render nhánh <code>AuthStack</code> (<code>Login</code>, <code>Register</code>) hoặc nhánh <code>AppStack</code> (<code>MainTabs</code>, <code>Detail</code>) ngay trong <code>&lt;NavigationContainer&gt;</code>. Khi người dùng đăng xuất hoặc phiên hết hạn, React Navigation tự xoá sạch toàn bộ các màn hình nội bộ chỉ bằng một lần đổi state.</li>
<li><strong>Định kiểu tham số route bằng TypeScript:</strong> Các nhóm khai báo một kiểu trung tâm <code>RootStackParamList</code> để nếu ai đó truyền nhầm <code>{ id: 12 }</code> trong khi màn <code>Detail</code> đòi <code>{ itemId: number }</code>, VS Code báo gạch đỏ ngay lúc gõ thay vì sập app trên máy khách hàng.</li>
<li><strong>Dùng <code>createNavigationContainerRef</code> cho thông báo đẩy (Push Notification):</strong> Khi người dùng bấm vào một thông báo từ ngoài app (Chương 4), đoạn mã xử lý nằm ngoài mọi component màn hình — đội ngũ gắn <code>ref={navigationRef}</code> vào <code>&lt;NavigationContainer&gt;</code> và kiểm tra <code>navigationRef.isReady()</code> trước khi điều hướng.</li>
<li><strong>Đo lượt xem màn hình tập trung tại một chỗ:</strong> Thay vì dán mã thống kê vào 40 màn hình, các công ty lắng nghe sự kiện <code>onStateChange</code> trên <code>&lt;NavigationContainer&gt;</code> để ghi log màn hình hiện tại ở đúng một nơi duy nhất.</li>
</ul>

<div class="note-ct"><p><strong>Liên hệ thực tế (cuongthai.com vs app iOS CT Language):</strong> Trên nền tảng web <code>cuongthai.com</code> (Next.js), mỗi bài học gắn với một đường dẫn URL chia sẻ được và trình duyệt thay trang khi đổi đường dẫn. Ở mảng di động (như app iOS CT Language), người học kỳ vọng chuyển tab tức thì ở đáy màn hình và vuốt cạnh trái để quay lại đúng dòng từ vựng hay bài học đang đọc dở — chính khác biệt về kỳ vọng đó là lý do React Navigation giữ cả ngăn xếp màn hình sống trong bộ nhớ thay vì tải lại như trình duyệt.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"<code>navigation.navigate()</code>, <code>navigation.push()</code> và <code>navigation.popTo()</code> khác nhau thế nào trong React Navigation?"</strong><br>
<em>Cách trả lời gọn:</em> <code>push()</code> luôn đẩy thêm một bản thể hiện mới lên đỉnh ngăn xếp (dùng cho luồng đi sâu đệ quy như hồ sơ người A → hồ sơ người B). Với <code>navigate()</code>, hành vi phụ thuộc phiên bản: nếu đang <em>đứng sẵn</em> trên màn cùng tên thì cả v6 và v7 đều cập nhật tham số tại chỗ; còn nếu màn đích nằm sâu bên dưới trong stack, <strong>v6</strong> sẽ lùi về màn cũ đó, nhưng từ <strong>v7</strong> trở đi <code>navigate()</code> sẽ đẩy màn mới lên đỉnh — muốn lùi về màn đã có trong v7 phải dùng <code>navigation.popTo(name, params)</code> (hoặc <code>navigate(name, params, { pop: true })</code>).</li>
<li><strong>"Vì sao dùng <code>useEffect(..., [])</code> trên tab Favorite lại không tự cập nhật khi quay lại tab, và sửa thế nào?"</strong><br>
<em>Cách trả lời gọn:</em> Các màn hình trong Bottom Tabs vẫn giữ trạng thái mounted khi bạn chuyển sang tab khác, nên <code>useEffect</code> mảng phụ thuộc rỗng chỉ chạy đúng 1 lần đầu. Cách sửa là dùng <code>useFocusEffect(useCallback(() =&gt; { ... }, []))</code> của <code>@react-navigation/native</code> để chạy lại mỗi lần màn hình được focus và dọn dẹp khi blur.</li>
<li><strong>"Làm sao ẩn thanh Bottom Tabs khi mở màn hình Detail cho sạch, không cần mẹo CSS?"</strong><br>
<em>Cách trả lời gọn:</em> Lồng Bottom Tabs Navigator vào <em>bên trong</em> một Root Native Stack Navigator, và đặt <code>Detail</code> ngang hàng với <code>MainTabs</code> trong Root Stack (đồng thời đặt <code>headerShown: false</code> cho <code>MainTabs</code>). Khi đẩy <code>Detail</code> lên, nó tự động che kín thanh tab.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy cả bốn tệp mô phỏng Node ngay từ thư mục làm việc: <code>node chay/mma301-d2-3-stack-tab-drawer/01-navigation-stack-simulator.mjs</code>, <code>02-nested-tab-stack-router.mjs</code>, <code>03-focus-lifecycle-simulator.mjs</code> và <code>04-drawer-state-simulator.mjs</code>, rồi đối chiếu độ sâu back stack, đóng/mở Drawer và trạng thái focus từng bước.</li>
<li>Tạo dự án Expo trắng (<code>npx create-expo-app@latest nav-pe-demo --template blank</code>), cài các gói React Navigation bằng <code>npx expo install</code>, kiểm tra <code>package.json</code> (Expo SDK &amp; React Navigation v6/v7), chép <code>navigationLogic.mjs</code> đổi tên thành <code>navigationLogic.js</code> cùng <code>app/App.js</code>, rồi mở bằng Expo Go trên điện thoại (thử đổi sang <code>app/DrawerExample.js</code> để kiểm chứng Drawer lồng Tab).</li>
<li>Thêm món thứ 4 vào mảng <code>CATALOG</code>, thử bấm thả tim cả trên màn <code>Home</code> lẫn nút tim góc phải <code>headerRight</code> của màn <code>Detail</code>, rồi kiểm tra tab <code>Favorite</code> tự cập nhật ngay mà không cần tải lại Expo.</li>
<li>Áp ngay khuôn <code>RootStack &gt; MainTabs (Home / Favorite / Explore) + Detail</code> vào dự án xuyên suốt bạn đã dựng khung giao diện ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-9-lab">Lab 1</a> để sẵn sàng nối form nhập liệu ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Bài 2.4</a> và <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-6-lab">Lab 2</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 script Node chạy xong sạch lỗi với <code>depth=1</code> sau <code>popToTop()</code>, <code>tabBarVisible=false</code> khi ở <code>Detail</code>, <code>useFocusEffect</code> in ra <code>[101,102]</code> rồi <code>[102]</code> và Drawer bật/tắt <code>open=true/false</code> kèm <code>side=right</code>; trên Expo Go, bấm thẻ bất kỳ mở <code>Detail</code> che kín thanh tab và trạng thái yêu thích đồng bộ tức thì khi quay về tab <code>Favorite</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">NavigationContainer (vùng bọc điều hướng gốc)</span><span class="v">Component gốc duy nhất quản lý toàn bộ trạng thái điều hướng, deep link và nút Back Android của cả ứng dụng.</span></div>
<div class="kv"><span class="k">Back stack (ngăn xếp lịch sử màn hình)</span><span class="v">Chồng các màn hình đang mở theo nguyên tắc vào sau ra trước (LIFO), quyết định nút <code>goBack()</code> quay về đâu.</span></div>
<div class="kv"><span class="k">Native Stack Navigator (ngăn xếp native)</span><span class="v">Bộ điều hướng dạng chồng màn hình dùng trực tiếp thành phần điều hướng native của iOS và Android.</span></div>
<div class="kv"><span class="k">Bottom Tabs Navigator (thanh tab dưới đáy)</span><span class="v">Thanh điều hướng dưới màn hình cho phép chuyển 1 chạm giữa các mục ngang hàng mà vẫn giữ chúng mounted.</span></div>
<div class="kv"><span class="k">Drawer Navigator (ngăn kéo trượt cạnh bên)</span><span class="v">Menu trượt ra từ cạnh trái hoặc phải (<code>drawerPosition</code>) khi vuốt mép hoặc gọi <code>openDrawer()</code>, <code>closeDrawer()</code>, <code>toggleDrawer()</code>.</span></div>
<div class="kv"><span class="k">route.params (tham số tuyến đường)</span><span class="v">Đối tượng JSON nhẹ truyền từ màn hình này sang màn hình khác và đọc qua <code>route.params</code> hoặc <code>useRoute()</code>.</span></div>
<div class="kv"><span class="k">useFocusEffect (hook hiệu ứng theo tiêu điểm)</span><span class="v">Hook của React Navigation (luôn đi kèm <code>useCallback</code>) chạy hiệu ứng mỗi khi màn hình được focus trở lại.</span></div>
<div class="kv"><span class="k">Nested navigators (bộ điều hướng lồng nhau)</span><span class="v">Đặt một navigator bên trong navigator khác (như lồng Bottom Tabs vào trong Root Stack để màn Detail che thanh tab).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn bọc toàn bộ app trong duy nhất một <code>&lt;NavigationContainer&gt;</code>, và chọn đúng loại trong bộ ba: Native Stack (đi sâu phân cấp), Bottom Tabs (3–5 mục ngang hàng) và Drawer (menu phụ trượt bên).</li>
<li>Thuộc lòng hành vi back stack theo phiên bản: <code>navigate</code> cập nhật tham số tại chỗ khi đang đứng sẵn trên màn đó (cả v6 &amp; v7), chỉ lùi về màn cũ ở v6 còn v7 sẽ đẩy màn mới; dùng <code>popTo</code> (hoặc <code>navigate(..., { pop: true })</code>) để lùi về màn cũ ở v7, <code>push</code> luôn chồng bản mới, <code>replace</code> thay thế màn trên cùng (dùng sau đăng nhập), <code>goBack</code> lùi một bước và <code>popToTop</code> quay thẳng về gốc.</li>
<li>Với khuôn 3 tab của đề PE MMA301, hãy lồng <code>MainTabs</code> (đặt <code>headerShown: false</code>) vào trong Root <code>NativeStack</code> cạnh <code>Detail</code> để màn chi tiết tự động che phủ thanh tab mà không bị lỗi hai thanh header.</li>
<li>Chỉ truyền dữ liệu nhẹ, tuần tự hoá JSON được qua <code>route.params</code>, luôn kiểm tra hợp lệ tham số đầu vào chống deep link xấu, và cập nhật header động bằng <code>navigation.setOptions</code> trong <code>useLayoutEffect</code>.</li>
<li>Vì màn hình trong Tab và Stack vẫn giữ trạng thái mounted trong bộ nhớ, hãy dùng <code>useFocusEffect(useCallback(..., []))</code> (không dùng <code>useEffect([])</code>) để tải lại danh sách yêu thích mỗi khi quay về tab <code>Favorite</code>.</li>
<li>Expo Router là định tuyến theo tệp được xây ngay trên nền React Navigation — nắm vững React Navigation cho kỳ thi MMA301 trước, rồi mở rộng sang Expo Router ở khoá <code>/courses/react-native</code>.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://www.youtube.com/watch?v=0-S5a0eXPoc" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Video: React Native Tutorial for Beginners (Programming with Mosh — phụ đề tiếng Anh)</span><span class="lc-sub">Hướng dẫn trực quan từng bước làm app Expo, component cốt lõi và tổ chức nhiều màn hình.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/getting-started" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Getting Started</span><span class="lc-sub">Hướng dẫn cài đặt chính thức cho Expo, các gói phụ thuộc và thiết lập NavigationContainer.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/native-stack-navigator" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Native Stack Navigator</span><span class="lc-sub">Tài liệu đầy đủ về createNativeStackNavigator, cấu hình header, push, replace và popToTop.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/bottom-tab-navigator" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Bottom Tabs Navigator</span><span class="lc-sub">Hướng dẫn chính thức cấu hình tabBarIcon, tabBarActiveTintColor, tabBarBadge và screenOptions.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/drawer-navigator" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Drawer Navigator</span><span class="lc-sub">Cách cài @react-navigation/drawer, gesture handler và tuỳ biến nội dung ngăn kéo trượt.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/nesting-navigators" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Nesting Navigators</span><span class="lc-sub">Tài liệu chuyên sâu cách lồng Tab + Stack, tránh lỗi hai thanh header và điều hướng xuyên navigator.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/use-focus-effect" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — useFocusEffect</span><span class="lc-sub">Quy tắc ghép useFocusEffect với useCallback và dọn dẹp tác vụ bất đồng bộ khi màn hình mất tiêu điểm.</span></span>
</a>
<a class="link-card" href="https://docs.expo.dev/guides/icons/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Expo Docs — Icons (@expo/vector-icons)</span><span class="lc-sub">Cách tra cứu và hiển thị Ionicons cùng các bộ icon vector tích hợp sẵn trong Expo.</span></span>
</a>
<a class="link-card" href="https://docs.expo.dev/router/introduction/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Expo Docs — Introduction to Expo Router</span><span class="lc-sub">Tổng quan định tuyến theo tệp (file-based routing) xây trên nền React Navigation cho dự án Expo hiện đại.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — TextInput, keyboards and forms that feel right on a phone|||2.4 — TextInput, bàn phím và form dùng sướng trên điện thoại",
      slug: "mma301-d2-4-textinput-form",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Làm chủ TextInput kiểm soát, bàn phím di động, chuyển ô bằng ref.focus(), KeyboardAvoidingView, Pressable và form Thêm/Sửa khuôn PE Land Manager kèm validate thuần chạy Node.",
      content: `
<div class="ml-en">
<span class="eyebrow">MMA301 · Chapter 2 · Lesson 2.4 · Session 16 (FLM) · CLO4</span>
<h2>TextInput, keyboards and forms that feel right on a phone</h2>
<p class="lead">On a laptop browser, filling out a form is forgiving: you have a physical keyboard, a Tab key, a mouse pointer, and a huge viewport. On a smartphone, the virtual keyboard steals half the screen, thumbs miss tiny buttons, and a wrong keyboard layout forces users to hunt for the <code>@</code> sign or decimal point. This lesson maps to <strong>Session 16 of the FLM syllabus (CLO4)</strong> and goes far deeper than <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-2-input-touch">Lesson 2.2</a> and <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-6-component-cot-loi-sau">Lesson 1.6</a>: you will master controlled <code>TextInput</code> props, chain fields with <code>returnKeyType</code> and <code>ref.focus()</code>, tame the soft keyboard with <code>KeyboardAvoidingView</code> and <code>Keyboard.dismiss()</code>, eliminate silent JavaScript number/trim bugs, craft crisp touch feedback with <code>Pressable</code>, and build a reusable Add/Edit form modeled after the FPTU Practical Exam <strong>Land Manager</strong> pattern backed by pure Node-tested validation logic.</p>

<h3>1. Controlled TextInput on mobile: how it differs from web &lt;input&gt; and key keyboard props</h3>
<p>If you built forms in <a href="/academy/courses/front-end-web-development-with-react">FER202</a> (or studied <a href="/courses/react/learn?lessonSlug=rx-3-1-controlled">React Lesson 3.1</a>), you already know the core idea of a <strong>controlled input</strong>. Picture two ways a hotel receptionist takes a guest's phone number:</p>
<ul>
<li><strong>Uncontrolled input (sticky note on the counter):</strong> the native text box keeps its own internal text. React does not know what is inside unless you reach in with a ref at the last second. You cannot easily disable the Save button while the box is empty, format live, or reset the form cleanly in one line.</li>
<li><strong>Controlled input (the receptionist writes every digit into the ledger immediately):</strong> React <code>state</code> is the single source of truth. Every keystroke calls <code>onChangeText</code>, updates state, and passes the new string right back into <code>value</code>. Because React owns the string on every keystroke, resetting a form is just <code>setDraft(createInitialLandDraft(null))</code>, and validating live or on submit becomes effortless.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">User taps a key</span><span class="lz-d">The native soft keyboard (iOS UITextField / Android EditText) receives a character or backspace.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">onChangeText(text) fires</span><span class="lz-d">Unlike web <code>onChange(e)</code> with <code>e.target.value</code>, React Native passes the new plain <code>string</code> directly.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">State updates</span><span class="lz-d">Your handler calls <code>setValue(text)</code> (or updates a field in a form object) and clears any stale error message for that field.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">UI re-renders cleanly</span><span class="lz-d"><code>TextInput</code> displays <code>value={state}</code>, character counters update, and buttons enable or highlight errors deterministically.</span></div>
</div>

<p>Notice three crucial differences when moving from web React to React Native forms:</p>
<ol>
<li><strong>No <code>&lt;form&gt;</code> element and no <code>type="number"</code>:</strong> React Native has no HTML <code>&lt;form&gt;</code> tag and no native browser submit event. You trigger submission from a <code>Pressable</code>'s <code>onPress</code> or the last input's <code>onSubmitEditing</code>.</li>
<li><strong><code>onChangeText</code> gives you the string directly:</strong> You write <code>onChangeText={(text) =&gt; setEmail(text)}</code> (or shorthand <code>onChangeText={setEmail}</code>) instead of <code>onChange={(e) =&gt; setEmail(e.target.value)}</code>. (React Native does have an <code>onChange</code> prop, which receives a native event object <code>{ nativeEvent: { text } }</code>, but <code>onChangeText</code> is what you want 99% of the time.)</li>
<li><strong><code>TextInput</code> does NOT perform automatic data validation:</strong> Setting <code>keyboardType="email-address"</code> or <code>keyboardType="decimal-pad"</code> only changes which keys appear on the soft keyboard — a user can still paste <code>"hello@@@"</code> or <code>"120m2"</code> from the clipboard! Validation is always your code's job (a favorite MMA301 Final Exam question).</li>
</ol>

<table>
<thead>
<tr><th><code>TextInput</code> prop</th><th>Common values</th><th>What it changes on a real phone</th></tr>
</thead>
<tbody>
<tr><td><code>value</code> &amp; <code>onChangeText</code></td><td><code>string</code> &amp; <code>(text) =&gt; void</code></td><td>Turns <code>TextInput</code> into a controlled input. Initialize state with <code>useState(&#39;&#39;)</code>; always pass a <code>string</code>, never a <code>number</code>.</td></tr>
<tr><td><code>keyboardType</code></td><td><code>default</code>, <code>email-address</code>, <code>numeric</code>, <code>decimal-pad</code>, <code>number-pad</code>, <code>phone-pad</code>, <code>url</code></td><td>Picks the right soft keyboard: <code>@</code> and <code>.</code> for emails, big digit pad for phones, digits plus decimal separator for prices/areas.</td></tr>
<tr><td><code>autoCapitalize</code></td><td><code>none</code>, <code>sentences</code> (default), <code>words</code>, <code>characters</code></td><td>Set <code>none</code> on emails, usernames, URLs, and passwords so the phone does not silently turn <code>an@example.com</code> into <code>An@example.com</code>. Use <code>words</code> for titles or names.</td></tr>
<tr><td><code>autoCorrect</code></td><td><code>true</code> (default) / <code>false</code></td><td>Disable (<code>false</code>) on emails, passwords, codes, and Vietnamese street names so OS autocorrect does not rewrite valid input behind the user's back.</td></tr>
<tr><td><code>secureTextEntry</code></td><td><code>true</code> / <code>false</code></td><td>Masks characters with dots for passwords and PINs. Cannot be combined with <code>multiline={true}</code>.</td></tr>
<tr><td><code>multiline</code> &amp; <code>numberOfLines</code></td><td><code>boolean</code> &amp; integer</td><td>Allows multi-line notes or descriptions. On Android, also add <code>textAlignVertical="top"</code> so text starts at the top-left instead of vertically centered!</td></tr>
<tr><td><code>placeholder</code> &amp; <code>placeholderTextColor</code></td><td><code>string</code> &amp; color</td><td>Hint text when empty. Always set <code>placeholderTextColor</code> explicitly so it stays readable in both Light and Dark mode.</td></tr>
<tr><td><code>maxLength</code> &amp; <code>editable</code></td><td>integer &amp; <code>boolean</code></td><td>Caps typed characters (e.g., 200-char note) and locks an input while submitting or in read-only mode (<code>editable={false}</code>).</td></tr>
<tr><td><code>textContentType</code> / <code>autoComplete</code></td><td><code>emailAddress</code> / <code>email</code>, <code>password</code>, <code>oneTimeCode</code></td><td>Helps iOS Keychain and Android Autofill suggest saved credentials or SMS OTP codes in one tap.</td></tr>
</tbody>
</table>

<p>Here is a clean login form snippet combining all of those keyboard props with a Show/Hide password toggle (saved in <code>chay/mma301-d2-4-textinput-form/app/LoginInputsDemo.js</code> — React Native illustration code):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d2-4-textinput-form/app/LoginInputsDemo.js</span>
import React, { useRef, useState } from &#39;react&#39;;
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from &#39;react-native&#39;;

export default function LoginInputsDemo({ onSignIn }) {
  const [email, setEmail] = useState(&#39;&#39;);
  const [password, setPassword] = useState(&#39;&#39;);
  const [hidePassword, setHidePassword] = useState(true);
  const passwordRef = useRef(null);

  function handleSignIn() {
    Keyboard.dismiss();
    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail || !password) return;
    onSignIn?.({ email: cleanedEmail, password });
  }

  return (
    &lt;View style&#61;{styles.card}&gt;
      &lt;Text style&#61;{styles.label}&gt;Email&lt;/Text&gt;
      &lt;TextInput
        value={email}
        onChangeText={setEmail}
        placeholder=&quot;an.nv@example.com&quot;
        placeholderTextColor=&quot;#94a3b8&quot;
        keyboardType=&quot;email-address&quot;
        autoCapitalize=&quot;none&quot;
        autoCorrect={false}
        textContentType=&quot;emailAddress&quot;
        autoComplete=&quot;email&quot;
        returnKeyType=&quot;next&quot;
        submitBehavior=&quot;submit&quot;
        onSubmitEditing={() =&gt; passwordRef.current?.focus()}
        style&#61;{styles.input}
      /&gt;

      &lt;Text style&#61;{styles.label}&gt;Password&lt;/Text&gt;
      &lt;View style&#61;{styles.passwordRow}&gt;
        &lt;TextInput
          ref={passwordRef}
          value={password}
          onChangeText={setPassword}
          placeholder=&quot;Enter password&quot;
          placeholderTextColor=&quot;#94a3b8&quot;
          secureTextEntry={hidePassword}
          autoCapitalize=&quot;none&quot;
          autoCorrect={false}
          textContentType=&quot;password&quot;
          autoComplete=&quot;password&quot;
          returnKeyType=&quot;done&quot;
          onSubmitEditing={handleSignIn}
          style&#61;{[styles.input, styles.passwordInput]}
        /&gt;
        &lt;Pressable
          onPress={() =&gt; setHidePassword((prev) =&gt; !prev)}
          hitSlop={8}
          style&#61;{({ pressed }) =&gt; [styles.eyeBtn, pressed &amp;&amp; styles.eyeBtnPressed]}
        &gt;
          &lt;Text style&#61;{styles.eyeText}&gt;{hidePassword ? &#39;Show&#39; : &#39;Hide&#39;}&lt;/Text&gt;
        &lt;/Pressable&gt;
      &lt;/View&gt;

      &lt;Pressable
        onPress={handleSignIn}
        style&#61;{({ pressed }) =&gt; [styles.submitBtn, pressed &amp;&amp; styles.submitBtnPressed]}
      &gt;
        &lt;Text style&#61;{styles.submitText}&gt;Sign in&lt;/Text&gt;
      &lt;/Pressable&gt;
    &lt;/View&gt;
  );
}</code></pre>

<div class="callout ok"><p><strong>Cross-course note:</strong> Controlled vs. uncontrolled fundamentals and Vietnamese IME composition traps on the web are covered in depth in <a href="/courses/react/learn?lessonSlug=rx-3-1-controlled">React Lesson 3.1</a> and <a href="/courses/react/learn?lessonSlug=rx-3-4-tieng-viet">React Lesson 3.4</a>. For an Expo Router &amp; TypeScript production take on mobile forms, continue in <a href="/courses/react-native/learn?lessonSlug=rn-4-4-form-mobile">React Native &amp; Expo Lesson 4.4</a>.</p></div>

<h3>2. Chaining inputs smoothly with returnKeyType and ref.focus()</h3>
<p>Watch someone fill a 6-field form on a phone when the developer did not wire focus chaining: type field 1 → close keyboard → scroll → hunt with thumb for field 2 → keyboard pops back up → repeat 6 times. Now watch a polished app: type field 1 → tap <strong>Next</strong> at the bottom-right of the keyboard → cursor jumps immediately to field 2 while the keyboard stays open → tap <strong>Done</strong> on the last field → keyboard dismisses and the form submits.</p>

<p>That smooth handoff takes three pieces working together:</p>
<ol>
<li><strong>Create a ref for each target input:</strong> <code>const districtRef = useRef(null);</code> and attach <code>ref={districtRef}</code> to the next <code>&lt;TextInput&gt;</code>.</li>
<li><strong>Label the bottom-right keyboard button with <code>returnKeyType</code>:</strong> use <code>"next"</code> for intermediate fields, <code>"done"</code> for the last field, <code>"search"</code> for search bars, or <code>"send"</code> for chat boxes.</li>
<li><strong>Keep the keyboard open and jump on submit:</strong> set <code>submitBehavior="submit"</code> (in older React Native codebases you will see <code>blurOnSubmit={false}</code>, which modern RN deprecated in favor of <code>submitBehavior</code>: <code>"submit"</code> keeps focus/keyboard alive while firing <code>onSubmitEditing</code>, <code>"blurAndSubmit"</code> closes the keyboard, and <code>"newline"</code> inserts a line break for multiline inputs) and pass <code>onSubmitEditing={() =&gt; districtRef.current?.focus()}</code>.</li>
</ol>

<div class="callout warn"><p><strong>iOS vs. Android quirk with numeric pads:</strong> On Android, <code>decimal-pad</code> and <code>phone-pad</code> keyboards normally display a Next/Done button so <code>onSubmitEditing</code> fires cleanly. On <strong>iOS</strong>, <code>numeric</code>, <code>decimal-pad</code>, <code>number-pad</code>, and <code>phone-pad</code> keyboards do <em>not</em> include a Return/Next key at all! On iOS, users either tap the next input directly, tap outside to dismiss, or tap a custom toolbar rendered right above the keyboard using React Native's iOS-only <code>InputAccessoryView</code> component (remember that name — it shows up in MMA301 Final Exam questions about iOS-specific components!).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — keyboard flicker between fields and crashing on unmounted refs.</strong> If you forget <code>submitBehavior="submit"</code> (or <code>blurOnSubmit={false}</code> on older RN versions) on an intermediate field, tapping <strong>Next</strong> blurs field 1 (starting the keyboard slide-down animation) and a millisecond later focuses field 2 (bouncing the keyboard back up), making your form jitter awkwardly. Worse, calling <code>nextRef.current.focus()</code> without optional chaining (<code>?.</code>) crashes the app with <code>Cannot read properties of null</code> if the next input is conditionally hidden or unmounted. Always write <code>nextRef.current?.focus()</code>.</p></div>

<h3>3. Taming the on-screen keyboard: KeyboardAvoidingView, ScrollView, and Keyboard.dismiss</h3>
<p>Think of the phone's virtual keyboard like a <strong>pop-up tray table on an airplane</strong>. When you open it, it instantly occupies the lower third to half of the screen. If your form is sitting in a plain <code>&lt;View&gt;</code>, the keyboard slides right on top of your lower inputs and Save button — your user literally types blind without seeing what they entered or any red validation errors underneath.</p>

<p><img src="https://media.cuongthai.com/images/academy/MMA301/mma301-d2-4-textinput-form-a1.webp" alt="Side-by-side comparison of two smartphones: on the left, the virtual keyboard covers the bottom form input and submit button; on the right, KeyboardAvoidingView lifts the form and submit button cleanly above the keyboard"></p>

<p>To make any form feel native and rock-solid on both iOS and Android, stack these four layers in exact order from outside to inside:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · SafeAreaView</span><span class="lz-v">Imported from <code>react-native-safe-area-context</code> (inside <code>SafeAreaProvider</code>) to keep the form away from the iOS notch / Dynamic Island, home indicator, and Android system bars cleanly.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · KeyboardAvoidingView</span><span class="lz-v">Listens for keyboard height events and shifts/resizes its child container upward using <code>behavior</code> and <code>keyboardVerticalOffset</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · TouchableWithoutFeedback (optional)</span><span class="lz-v">Calls <code>Keyboard.dismiss</code> when tapping empty space (with <code>accessible={false}</code>). For long scrolling forms, many apps skip this wrapper and use <code>keyboardDismissMode="on-drag"</code> directly on <code>ScrollView</code> instead so scrolling is never obstructed.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · ScrollView</span><span class="lz-v">Lets long forms scroll smoothly above the keyboard, with <code>keyboardShouldPersistTaps="handled"</code> (1-tap Save) and <code>keyboardDismissMode="on-drag"</code> (dismiss on scroll).</span></div>
</div>

<p>Here is the exact wrapper skeleton you can drop into any MMA301 screen or PE form:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Keyboard-safe form wrapper for both iOS and Android</span>
<span class="tok-comment">// import { SafeAreaProvider, SafeAreaView } from &#39;react-native-safe-area-context&#39;;</span>
&lt;SafeAreaProvider&gt;
  &lt;SafeAreaView style&#61;{{ flex: 1 }}&gt;
    &lt;KeyboardAvoidingView
      style&#61;{{ flex: 1 }}
      behavior={Platform.OS === &#39;ios&#39; ? &#39;padding&#39; : &#39;height&#39;}
      keyboardVerticalOffset={Platform.OS === &#39;ios&#39; ? 88 : 0}
    &gt;
      &lt;TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}&gt;
        &lt;ScrollView
          contentContainerStyle&#61;{{ padding: 16, gap: 12 }}
          keyboardShouldPersistTaps=&quot;handled&quot;
          keyboardDismissMode=&quot;on-drag&quot;
        &gt;
          <span class="tok-comment">{/* Form fields + Pressable submit button */}</span>
        &lt;/ScrollView&gt;
      &lt;/TouchableWithoutFeedback&gt;
    &lt;/KeyboardAvoidingView&gt;
  &lt;/SafeAreaView&gt;
&lt;/SafeAreaProvider&gt;</code></pre>

<div class="callout warn"><p><strong>Avoid the <code>SafeAreaView</code> deprecation warning on newer React Native versions (~0.81+):</strong> Core <code>SafeAreaView</code> imported from <code>&#39;react-native&#39;</code> is deprecated in recent React Native releases (and only handled iOS insets reliably), so modern <code>create-expo-app@latest</code> templates print a deprecation warning if you import it from <code>&#39;react-native&#39;</code>. Use <code>SafeAreaProvider</code> + <code>SafeAreaView</code> from <code>&#39;react-native-safe-area-context&#39;</code> instead — check your project's <code>package.json</code> to verify your <code>react-native</code> version and whether <code>react-native-safe-area-context</code> is already installed (if not, run <code>npx expo install react-native-safe-area-context</code>). If you ever see a <code>SafeAreaView</code> deprecation warning in older starter code, swap the import to <code>&#39;react-native-safe-area-context&#39;</code>.</p></div>

<p>Why does every single prop in that snippet matter?</p>
<ul>
<li><strong><code>behavior={Platform.OS === &#39;ios&#39; ? &#39;padding&#39; : &#39;height&#39;}</code>:</strong> iOS does not shrink the window automatically when the keyboard opens, so <code>&#39;padding&#39;</code> adds matching bottom padding smoothly. On Android, the OS often already resizes the window via <code>android:windowSoftInputMode="adjustResize"</code> (in Expo's <code>app.json</code>, <code>android.softwareKeyboardLayoutMode</code> controls <code>"resize"</code> vs <code>"pan"</code>); pairing Android with <code>&#39;padding&#39;</code> can double-pad and leave a giant white gap, whereas <code>&#39;height&#39;</code> (or testing on a real Android device with your project's <code>softwareKeyboardLayoutMode</code>) behaves much more predictably. See <a href="/courses/react-native/learn?lessonSlug=rn-1-4-platform-khac-biet">React Native &amp; Expo Lesson 1.4</a> for more platform-specific habits.</li>
<li><strong><code>keyboardVerticalOffset</code>:</strong> When your form sits inside a React Navigation Native Stack screen with a visible top header (like we built in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">Lesson 2.3</a>), the header takes vertical space above the view. Without <code>keyboardVerticalOffset</code> on iOS (typically the header height plus status bar, or read dynamically via <code>useHeaderHeight()</code> from <code>@react-navigation/elements</code>), the bottom input can still sit partly hidden behind the keyboard.</li>
<li><strong><code>keyboardShouldPersistTaps="handled"</code> on <code>ScrollView</code>:</strong> By default (<code>"never"</code>), if the keyboard is open and the user taps your <strong>Save</strong> button, the first tap ONLY dismisses the keyboard and swallows the button's <code>onPress</code>! Users think your button is broken and have to tap a second time. Setting <code>"handled"</code> tells <code>ScrollView</code>: if the tap hits an interactive child like <code>Pressable</code>, fire <code>onPress</code> immediately; if it hits empty background space, dismiss the keyboard.</li>
<li><strong><code>TouchableWithoutFeedback</code> vs. <code>keyboardDismissMode="on-drag"</code>:</strong> Wrapping <code>ScrollView</code> with <code>TouchableWithoutFeedback</code> lets users dismiss the keyboard by tapping empty space, but in practice this outer wrapper can occasionally interfere with scroll or touch gestures on nested views. <strong>Alternative:</strong> set <code>keyboardDismissMode="on-drag"</code> (or <code>"interactive"</code> on iOS, which lets users swipe the keyboard down smoothly with their finger) directly on <code>ScrollView</code> — many production apps prefer this directly on <code>ScrollView</code> instead of wrapping it with <code>TouchableWithoutFeedback</code> (reserving <code>TouchableWithoutFeedback</code> mostly for short, non-scrolling screens like a 2-field login card).</li>
<li><strong><code>Keyboard.dismiss()</code> and <code>Keyboard.addListener</code>:</strong> Besides tap/drag dismissal, call <code>Keyboard.dismiss()</code> at the start of <code>handleSave()</code> so the keyboard closes neatly when showing results or alerts. If you ever need to react to keyboard opening/closing (for example hiding a floating footer), subscribe with <code>const sub = Keyboard.addListener(&#39;keyboardDidShow&#39;, ...)</code> inside <code>useEffect</code> and call <code>sub.remove()</code> in the cleanup function.</li>
</ul>

<h3>4. Strings, numbers, trim and empty values: the silent form bugs</h3>
<p>Here is a rule that prevents half of all beginner mobile form crashes: <strong>keep every <code>TextInput</code> state as a <code>string</code> while the user is typing — even for numeric fields like land area, price, or quantity.</strong></p>
<p>What happens if you try to store <code>areaSqm</code> as a JavaScript <code>number</code> inside state and do <code>setArea(Number(text))</code> on every keystroke? First, if the user wants to type <code>12.5</code>, the instant they type <code>12.</code>, <code>Number("12.")</code> turns into <code>12</code> and erases their decimal point! Second, if they backspace the last digit to clear the box, <code>Number("")</code> snaps back to <code>0</code> so they can never empty the field! Third, <code>TextInput</code>'s <code>value</code> prop expects a <code>string</code> — passing a raw number in Edit mode (<code>value={land.areaSqm}</code>) triggers warnings or renders an empty box depending on the platform.</p>

<p>Instead, store strings in the draft state, and convert to numbers <strong>strictly during validation/submission</strong>. Even then, naive JavaScript conversion is packed with silent traps! Let us run <code>chay/mma301-d2-4-textinput-form/01-number-and-trim-traps.mjs</code> in Node.js to see <code>Number()</code> and <code>parseFloat()</code> fail right next to our safe pure functions <code>parseDecimalInput()</code> and <code>trimCollapse()</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d2-4-textinput-form/01-number-and-trim-traps.mjs</span>
import { parseDecimalInput, trimCollapse } from &#39;./landFormLogic.mjs&#39;;

const rawNumberSamples = [
  &#39;&#39;, &#39;   &#39;, &#39;120&#39;, &#39;125.5&#39;, &#39;125,5&#39;, &#39;120m2&#39;, &#39;1,200.5&#39;, &#39;-45&#39;, &#39;1e500&#39;, &#39;  88.25  &#39;,
];

console.log(&#39;=== 1. Naive JS coercion vs parseDecimalInput() ===&#39;);
for (const sample of rawNumberSamples) {
  const naiveNumber = Number(sample);
  const naiveFloat = parseFloat(sample);
  const safe = parseDecimalInput(sample);
  const safeStr = safe.ok ? &#96;OK(&#36;{safe.value})&#96; : &#96;ERR(&#36;{safe.reason})&#96;;
  console.log(
    &#96;input=&#36;{JSON.stringify(sample).padEnd(12)} | Number()=&#36;{String(naiveNumber).padEnd(9)} | parseFloat()=&#36;{String(naiveFloat).padEnd(9)} | safe=&#36;{safeStr}&#96;
  );
}</code></pre>
<div class="out">=== 1. Naive JS coercion vs parseDecimalInput() ===
input=""           | Number()=0         | parseFloat()=NaN       | safe=ERR(empty)
input="   "        | Number()=0         | parseFloat()=NaN       | safe=ERR(empty)
input="120"        | Number()=120       | parseFloat()=120       | safe=OK(120)
input="125.5"      | Number()=125.5     | parseFloat()=125.5     | safe=OK(125.5)
input="125,5"      | Number()=NaN       | parseFloat()=125       | safe=OK(125.5)
input="120m2"      | Number()=NaN       | parseFloat()=120       | safe=ERR(invalid-format)
input="1,200.5"    | Number()=NaN       | parseFloat()=1         | safe=ERR(mixed-separators)
input="-45"        | Number()=-45       | parseFloat()=-45       | safe=OK(-45)
input="1e500"      | Number()=Infinity  | parseFloat()=Infinity  | safe=ERR(invalid-format)
input="  88.25  "  | Number()=88.25     | parseFloat()=88.25     | safe=OK(88.25)

=== 2. String cleanup with trimCollapse() ===
"   Lo dat goc   Hoa Lac   " -&gt; "Lo dat goc Hoa Lac"
"&#92;t  " -&gt; ""
"Nha pho   2 mat tien" -&gt; "Nha pho 2 mat tien"</div>

<p>Study every single line of that real Node output — each row corresponds to a real production bug:</p>
<ul>
<li><strong>Empty &amp; whitespace strings (<code>""</code>, <code>"   "</code>):</strong> <code>Number("   ")</code> returns <code>0</code>! If you only check <code>isNaN(Number(raw))</code>, a user who types three spaces slips right past validation and saves <code>0</code> to your database.</li>
<li><strong>Vietnamese/European decimal comma (<code>"125,5"</code>):</strong> Many phones set to Vietnamese locale show a comma <code>,</code> on <code>decimal-pad</code> instead of a dot <code>.</code>! <code>Number("125,5")</code> produces <code>NaN</code>, and even worse, <code>parseFloat("125,5")</code> silently drops the <code>,5</code> and saves <code>125</code>! Our <code>parseDecimalInput()</code> converts a single unambiguous comma into a dot and returns <code>OK(125.5)</code>, while rejecting ambiguous mixed separators like <code>"1,200.5"</code>.</li>
<li><strong>Trailing garbage (<code>"120m2"</code>):</strong> <code>parseFloat("120m2")</code> happily stops at <code>m</code> and returns <code>120</code>, hiding user mistakes. Checking against a strict regex <code>/^-?&#92;d+(&#92;.&#92;d+)?&#36;/</code> catches it immediately.</li>
<li><strong>Overflow to <code>Infinity</code> (<code>"1e500"</code>):</strong> <code>typeof Infinity === &#39;number&#39;</code> is <code>true</code> and <code>isNaN(Infinity)</code> is <code>false</code>! Always verify <code>Number.isFinite(num)</code>.</li>
<li><strong><code>trimCollapse()</code> for text fields:</strong> Calling <code>.trim()</code> removes leading/trailing spaces (so <code>"   "</code> becomes <code>""</code> and gets caught as empty), and collapsing repeated internal spaces keeps titles clean before sending to MockAPI or a database.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>String(...)</code> when pre-filling Edit mode, and testing truthiness on numbers.</strong> When you open an existing land parcel to edit it (<code>{ areaSqm: 120, priceBillion: 3.6 }</code>), passing <code>areaSqm</code> directly to <code>&lt;TextInput value={land.areaSqm} /&gt;</code> breaks because <code>120</code> is a number, not a string. Always initialize drafts through a helper like <code>createInitialLandDraft(existingLand)</code> that wraps numeric fields with <code>String(...)</code>. Likewise, never validate an optional numeric field with <code>if (!value)</code> if <code>0</code> could ever be valid — check <code>trimmed === &#39;&#39;</code> explicitly before parsing!</p></div>

<h3>5. Building an Add/Edit form (PE Land Manager pattern) with pure manual validation</h3>
<p>In real mobile apps — and in FPTU Practical Exam CRUD patterns like <strong>Land Manager</strong> (where users manage land parcels with title, district, area, price, phone, coordinates/notes, and later view them on a map in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d5-7-map-image-picker">Lesson 5.7</a>) — you should <strong>never duplicate code</strong> into two separate <code>AddLandScreen</code> and <code>EditLandScreen</code> components. One reusable form screen handles both modes cleanly:</p>
<ul>
<li><strong>Add mode (<code>existingLand === null</code>):</strong> <code>createInitialLandDraft(null)</code> returns empty strings; on submit, <code>applyLandFormSubmit</code> appends a new record with a fresh ID.</li>
<li><strong>Edit mode (<code>existingLand !== null</code>):</strong> <code>createInitialLandDraft(existingLand)</code> converts every existing field to a string to pre-fill the inputs; on submit, <code>applyLandFormSubmit</code> returns a new array replacing only the matching <code>editingId</code> immutably (never mutating the array in place!).</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Init draft (Add vs Edit)</span><span class="lz-d"><code>createInitialLandDraft(land)</code> guarantees every input starts as a safe <code>string</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Sanitize &amp; parse</span><span class="lz-d"><code>trimCollapse()</code> cleans text; <code>parseDecimalInput()</code> parses area and price safely.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Validate all fields</span><span class="lz-d"><code>validateLandForm(draft)</code> collects an <code>errors</code> map for every invalid field in one pass.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Branch on isValid</span><span class="lz-d">Invalid: render red inline messages under each field. Valid: call <code>applyLandFormSubmit()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Immutable update</span><span class="lz-d">Returns a fresh <code>records</code> array (appended or updated) ready for React state, AsyncStorage, or REST API.</span></div>
</div>

<p>Because our validation and CRUD update live as <strong>pure functions</strong> in <code>chay/mma301-d2-4-textinput-form/landFormLogic.mjs</code> with zero React Native imports, we can test every edge case in milliseconds using Node.js (<code>02-land-form-validate-crud.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Core pure validator &amp; Add/Edit applier (chay/mma301-d2-4-textinput-form/landFormLogic.mjs)</span>
export function validateLandForm(draft) {
  const errors = {};

  const title = trimCollapse(draft?.title);
  if (!title) errors.title = &#39;Please enter a parcel title.&#39;;
  else if (title.length &lt; 3 || title.length &gt; 80) {
    errors.title = &#39;Title must be between 3 and 80 characters.&#39;;
  }

  const district = trimCollapse(draft?.district);
  if (!district) errors.district = &#39;Please enter a district or ward.&#39;;
  else if (district.length &lt; 2 || district.length &gt; 50) {
    errors.district = &#39;District must be between 2 and 50 characters.&#39;;
  }

  const areaParsed = parseDecimalInput(draft?.areaSqm ?? &#39;&#39;);
  if (!areaParsed.ok) {
    errors.areaSqm = areaParsed.reason === &#39;empty&#39;
      ? &#39;Please enter the land area (m2).&#39;
      : &#39;Area must be a valid number (e.g. 120 or 125.5).&#39;;
  } else if (areaParsed.value &lt;= 0 || areaParsed.value &gt; 100000) {
    errors.areaSqm = &#39;Area must be greater than 0 and at most 100,000 m2.&#39;;
  }

  const priceParsed = parseDecimalInput(draft?.priceBillion ?? &#39;&#39;);
  if (!priceParsed.ok) {
    errors.priceBillion = priceParsed.reason === &#39;empty&#39;
      ? &#39;Please enter the asking price (billion VND).&#39;
      : &#39;Price must be a valid number (e.g. 3.5).&#39;;
  } else if (priceParsed.value &lt;= 0 || priceParsed.value &gt; 5000) {
    errors.priceBillion = &#39;Price must be greater than 0 and at most 5,000 billion VND.&#39;;
  }

  const compactPhone = String(draft?.ownerPhone ?? &#39;&#39;).trim().replace(/[&#92;s.-]/g, &#39;&#39;);
  if (!compactPhone) errors.ownerPhone = &#39;Please enter the owner phone number.&#39;;
  else if (!/^0&#92;d{9}&#36;/.test(compactPhone)) {
    errors.ownerPhone = &#39;Phone number must have 10 digits starting with 0.&#39;;
  }

  const note = trimCollapse(draft?.note);
  if (note.length &gt; 200) errors.note = &#39;Note cannot exceed 200 characters.&#39;;

  const isValid = Object.keys(errors).length === 0;
  return {
    isValid,
    errors,
    cleaned: isValid
      ? { title, district, areaSqm: areaParsed.value, priceBillion: priceParsed.value, ownerPhone: compactPhone, note }
      : null,
  };
}</code></pre>
<div class="out">=== Scenario 1: Blank / whitespace-only submit ===
isValid: false
  error.title: Please enter a parcel title.
  error.district: Please enter a district or ward.
  error.areaSqm: Please enter the land area (m2).
  error.priceBillion: Please enter the asking price (billion VND).
  error.ownerPhone: Please enter the owner phone number.

=== Scenario 2: Dirty values (bad unit, negative price, short phone) ===
isValid: false
  error.title: Title must be between 3 and 80 characters.
  error.areaSqm: Area must be a valid number (e.g. 120 or 125.5).
  error.priceBillion: Price must be greater than 0 and at most 5,000 billion VND.
  error.ownerPhone: Phone number must have 10 digits starting with 0.

=== Scenario 3: Add mode (valid with extra spaces &amp; comma decimal) ===
ok: true | mode: add | total: 2
created: {"id":"land-2","title":"Lo B2 Ven Ho Tan Xa","district":"Thach That","areaSqm":145.5,"priceBillion":4.25,"ownerPhone":"0988111222","note":"So do chinh chu"}

=== Scenario 4: Edit mode (pre-fill string draft -&gt; update price &amp; area) ===
draft types -&gt; areaSqm: string | priceBillion: string
ok: true | mode: edit | total: 2
updated: {"id":"land-1","title":"Lo A1 Khu Cong Nghe Cao","district":"Thach That","areaSqm":125,"priceBillion":3.95,"ownerPhone":"0912345678","note":"Da cap nhat gia moi"}</div>

<p>Look at Scenario 3 and Scenario 4: extra spaces around <code>"  Lo B2   Ven Ho Tan Xa  "</code> collapsed cleanly, Vietnamese decimals <code>" 145,5 "</code> and <code>"4,25"</code> parsed into real JS numbers <code>145.5</code> and <code>4.25</code>, phone spaces <code>"0988 111 222"</code> compacted to <code>"0988111222"</code>, and Edit mode proved that <code>draft.areaSqm</code> and <code>draft.priceBillion</code> were initialized as <code>string</code> before updating <code>land-1</code> in place without creating a duplicate!</p>

<div class="callout danger"><p><strong>Attacker's perspective — why client-side validation NEVER replaces backend validation:</strong> Everything inside your React Native app runs on a device the attacker controls. An attacker does not even need to touch your <code>TextInput</code>: they can inspect network traffic or read your API endpoint URL and send a direct HTTP <code>POST</code> using <code>curl</code> with <code>priceBillion: -1000</code>, <code>title: ""</code>, or a multi-megabyte string, completely bypassing <code>maxLength</code> and <code>validateLandForm()</code>! Therefore: (1) use client-side validation for fast, friendly UX; (2) <strong>always</strong> re-validate every field on your Node.js/Express backend (<a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a>) before touching the database. Also, on password screens: always combine <code>secureTextEntry</code> with <code>autoCorrect={false}</code> and <code>autoCapitalize="none"</code>, never leave <code>console.log(password)</code> in production code, and never store raw passwords or auth tokens in unencrypted <code>AsyncStorage</code> (covered in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d4-3-asyncstorage">Lesson 4.3</a>).</p></div>

<div class="callout warn"><p><strong>When manual validation starts hurting (preview of Lesson 2.5):</strong> For a 2–6 field form, a single state object plus a pure validator like <code>validateLandForm</code> is super fast, zero-dependency, and ideal for an 85-minute Practical Exam. Once a screen grows to 10–15 fields with per-field <code>touched</code> tracking (showing errors only after blur), cross-field rules like "confirm password matches password", and async submission states, wiring it all by hand becomes verbose — that is exactly why <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">Lesson 2.5 (Session 17)</a> introduces <strong>Formik + Yup</strong>.</p></div>

<h3>6. Touch events in depth: onPress, onLongPress and Pressable with pressed state</h3>
<p>On a phone, there is no mouse hover state. When a user taps a button and nothing visually reacts within a fraction of a second, they assume the app froze and tap it three more times (triggering three duplicate POST requests!). React Native gives you <code>Pressable</code> — the modern, future-proof touch primitive introduced to supersede the older <code>Touchable*</code> family:</p>

<table>
<thead>
<tr><th>Component</th><th>Visual feedback</th><th>Platform</th><th>When to use / Exam note</th></tr>
</thead>
<tbody>
<tr><td><code>Pressable</code></td><td>Full control via <code>style={({ pressed }) =&gt; ...}</code> and children <code>({ pressed }) =&gt; ...</code></td><td>iOS &amp; Android</td><td><strong>Default choice for all new code.</strong> Supports <code>onPress</code>, <code>onLongPress</code>, <code>onPressIn</code>, <code>onPressOut</code>, <code>hitSlop</code>, <code>delayLongPress</code>, <code>android_ripple</code>.</td></tr>
<tr><td><code>Button</code></td><td>Fixed OS native button (<code>title</code>, <code>onPress</code>, <code>color</code>)</td><td>iOS &amp; Android</td><td>Quick prototype only; cannot style border radius, icons, or custom children. (FE tests <code>title</code> &amp; <code>onPress</code> props.)</td></tr>
<tr><td><code>TouchableOpacity</code></td><td>Dims opacity on press</td><td>iOS &amp; Android</td><td>Still seen in older tutorials and PE starter code; easily replaced by <code>Pressable</code> with <code>pressed &amp;&amp; { opacity: 0.7 }</code>.</td></tr>
<tr><td><code>TouchableHighlight</code></td><td>Shows an <code>underlayColor</code> behind the view</td><td>iOS &amp; Android</td><td>Requires a single child view; frequently appears in MMA301 FE ("handles touch interactions with visual feedback").</td></tr>
<tr><td><code>TouchableNativeFeedback</code></td><td>Native Android Material ripple effect</td><td><strong>Android only</strong></td><td><strong>Classic FE question!</strong> Crashes on iOS if rendered without a platform check; modern apps use <code>Pressable</code>'s <code>android_ripple</code> prop instead.</td></tr>
<tr><td><code>TouchableWithoutFeedback</code></td><td>None (no visual feedback)</td><td>iOS &amp; Android</td><td>Only for invisible wrappers like tapping outside a form to call <code>Keyboard.dismiss</code>; never use for real buttons.</td></tr>
</tbody>
</table>

<p>Four details separate a clumsy touch button from one that feels like a top App Store app:</p>
<ul>
<li><strong>Dynamic <code>pressed</code> state:</strong> <code>Pressable</code> accepts a <em>function</em> for both <code>style</code> and its child content: <code>style={({ pressed }) =&gt; [styles.btn, pressed &amp;&amp; styles.btnPressed]}</code>. You can darken the background, slightly scale down (<code>transform: [{ scale: 0.98 }]</code>), or even change the label while held.</li>
<li><strong><code>onLongPress</code> + <code>delayLongPress</code>:</strong> Great for destructive or secondary actions like "Hold to reset form" or "Long-press a card to copy/delete". Crucially, when a user holds long enough to trigger <code>onLongPress</code> (default 500ms, customizable via <code>delayLongPress={600}</code>), React Native does <strong>not</strong> also fire <code>onPress</code> when they lift their finger!</li>
<li><strong><code>hitSlop</code> for thumb ergonomics:</strong> Small icon buttons (like a 22px heart or Show/Hide eye icon) are frustrating to tap on a moving bus. Adding <code>hitSlop={8}</code> (or <code>{ top: 10, bottom: 10, left: 10, right: 10 }</code>) invisibly expands the tappable area without changing the visual layout — keeping touch targets near the 44–48dp ergonomic sweet spot.</li>
<li><strong><code>disabled={isSubmitting}</code> against double-submit:</strong> Always disable the Save button while an <strong>asynchronous</strong> request (such as <code>await fetch(...)</code> to MockAPI or your backend) is in flight, and reset <code>setIsSubmitting(false)</code> inside a <code>finally</code> block so impatient double-taps cannot create two identical land parcels or charge a card twice (see also <a href="/courses/react/learn?lessonSlug=rx-3-3-loi">React Lesson 3.3</a>). Note: calling <code>setIsSubmitting(true)</code> and <code>setIsSubmitting(false)</code> synchronously in the same function does nothing visually because React batches both updates before painting — in Section 7's <code>LandFormScreen</code>, <code>handleSave</code> is <code>async</code> and awaits a short simulated network delay inside <code>try ... finally</code> so you can actually see <code>Saving...</code> and test the lock on Expo Go.</li>
</ul>

<p>Let us run a pure JavaScript <strong>state-machine simulation</strong> of both the focus chain and the <code>Pressable</code> touch lifecycle in Node.js (<code>chay/mma301-d2-4-textinput-form/03-focus-chain-and-pressable.mjs</code>). Note that Part A is a state-machine model (not the real React Native runtime): it traces the <strong>Android</strong> keypad flow (on <strong>iOS</strong>, <code>decimal-pad</code> and <code>phone-pad</code> have no Next key), and shows that pressing Return inside the <code>multiline</code> <code>note</code> box inserts a newline instead of submitting, so the final step submits by tapping the <strong>Add parcel</strong> button:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d2-4-textinput-form/03-focus-chain-and-pressable.mjs</span>
<span class="tok-comment">// Part A: Pure JS state-machine simulation (Android flow; iOS numeric/phone pads lack Next)</span>
import { createFocusChain, simulatePressableInteraction } from &#39;./landFormLogic.mjs&#39;;

const landFields = [
  { name: &#39;title&#39;, keyboardType: &#39;default&#39;, returnKeyType: &#39;next&#39; },
  { name: &#39;district&#39;, keyboardType: &#39;default&#39;, returnKeyType: &#39;next&#39; },
  { name: &#39;areaSqm&#39;, keyboardType: &#39;decimal-pad&#39;, returnKeyType: &#39;next&#39; },
  { name: &#39;priceBillion&#39;, keyboardType: &#39;decimal-pad&#39;, returnKeyType: &#39;next&#39; },
  { name: &#39;ownerPhone&#39;, keyboardType: &#39;phone-pad&#39;, returnKeyType: &#39;next&#39; },
  { name: &#39;note&#39;, keyboardType: &#39;default&#39;, multiline: true },
];

const chain = createFocusChain(landFields);
<span class="tok-comment">// Step through focus -&gt; Next (Android) -&gt; tap outside -&gt; multiline newline -&gt; tap Add parcel button</span>
const touchCases = [
  { label: &#39;Short tap (120ms)&#39;, cfg: { holdMs: 120, delayLongPressMs: 500, releasedInside: true } },
  { label: &#39;Long press (650ms)&#39;, cfg: { holdMs: 650, delayLongPressMs: 500, releasedInside: true } },
  { label: &#39;Finger dragged out&#39;, cfg: { holdMs: 180, delayLongPressMs: 500, releasedInside: false } },
  { label: &#39;Double-tap while disabled&#39;, cfg: { disabled: true, holdMs: 90 } },
];
for (const tc of touchCases) {
  const out = simulatePressableInteraction(tc.cfg);
  console.log(&#96;&#36;{tc.label.padEnd(26)} | events=[&#36;{out.events.join(&#39; -&gt; &#39;)}] | action=&#36;{out.triggeredAction}&#96;);
}</code></pre>
<div class="out">=== Part A: Focus chain state-machine simulation (not real RN runtime) ===
Note: Android flow; on iOS, decimal-pad and phone-pad have no Next key.
1. Tap title: {"event":"focus","field":"title","keyboardType":"default","returnKeyType":"next","multiline":false,"keyboardVisible":true}
2. Press Next (title -&gt; district): {"event":"ref.focus()","from":"title","to":"district","nextKeyboardType":"default","nextReturnKeyType":"next","nextMultiline":false,"keyboardVisible":true}
3. Press Next (district -&gt; areaSqm): {"event":"ref.focus()","from":"district","to":"areaSqm","nextKeyboardType":"decimal-pad","nextReturnKeyType":"next","nextMultiline":false,"keyboardVisible":true}
4. Tap outside form: {"event":"Keyboard.dismiss()","blurred":"areaSqm","keyboardVisible":false}
5. Tap ownerPhone: {"event":"focus","field":"ownerPhone","keyboardType":"phone-pad","returnKeyType":"next","multiline":false,"keyboardVisible":true}
6. Press Next on Android (ownerPhone -&gt; note): {"event":"ref.focus()","from":"ownerPhone","to":"note","nextKeyboardType":"default","nextReturnKeyType":null,"nextMultiline":true,"keyboardVisible":true}
7. Press Return on multiline note: {"event":"insert-newline","field":"note","keyboardVisible":true}
8. Tap Add parcel button: {"event":"submit-and-dismiss","trigger":"Add parcel","blurred":"note","keyboardVisible":false}

=== Part B: Pressable touch lifecycle ===
Short tap (120ms)          | events=[onPressIn -&gt; onPressOut -&gt; onPress] | action=press
Long press (650ms)         | events=[onPressIn -&gt; onLongPress(650ms &gt;= 500ms) -&gt; onPressOut] | action=longPress
Finger dragged out         | events=[onPressIn -&gt; onPressOut -&gt; cancelled(finger-moved-out)] | action=null
Double-tap while disabled  | events=[blocked(disabled)] | action=null</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — invoking the handler during render (<code>onPress={handleSave()}</code>) instead of passing the function.</strong> Writing <code>onPress={handleSave()}</code> calls <code>handleSave</code> immediately every time the component renders (not when tapped), often causing an infinite re-render loop or firing alerts before the user touches anything! Always pass the function reference <code>onPress={handleSave}</code>, or wrap arguments in an arrow function: <code>onPress={() =&gt; handleSwitchToEdit(item)}</code>.</p></div>

<h3>7. Step-by-step on your phone (Expo Go): full Land Manager Add/Edit form</h3>
<p>Because our authoring environment does not install React Native or an emulator, the pure form logic ran in Node above while the complete mobile UI lives in <code>chay/mma301-d2-4-textinput-form/app/LandFormScreen.js</code>. Follow these steps on your own computer and phone to feel the real keyboard and touch behavior:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Create a blank Expo project and ensure react-native-safe-area-context is installed</span>
<span class="tok-comment">#    (check package.json — some Expo templates already include it; expo install matches your SDK)</span>
npx create-expo-app@latest land-form-demo --template blank
cd land-form-demo
npx expo install react-native-safe-area-context

<span class="tok-comment"># 2. Copy our Node-tested pure module as landFormLogic.js and LandFormScreen.js as App.js</span>
<span class="tok-comment">#    chay/mma301-d2-4-textinput-form/landFormLogic.mjs   -&gt; ./landFormLogic.js</span>
<span class="tok-comment">#    chay/mma301-d2-4-textinput-form/app/LandFormScreen.js -&gt; ./App.js</span>

<span class="tok-comment"># 3. Launch Metro and scan the QR code with Expo Go (or press a / i for emulator)</span>
npx expo start</code></pre>

<p>Here is the complete <code>chay/mma301-d2-4-textinput-form/app/LandFormScreen.js</code> calling the exact pure functions (<code>createInitialLandDraft</code>, <code>validateLandForm</code>, <code>applyLandFormSubmit</code>) from <code>./landFormLogic</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d2-4-textinput-form/app/LandFormScreen.js (illustration — run in Expo Go)</span>
import React, { useRef, useState } from &#39;react&#39;;
import {
  Alert, Keyboard, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput,
  TouchableWithoutFeedback, View,
} from &#39;react-native&#39;;
import { SafeAreaProvider, SafeAreaView } from &#39;react-native-safe-area-context&#39;;
import {
  applyLandFormSubmit, createInitialLandDraft, validateLandForm,
} from &#39;./landFormLogic&#39;;

const INITIAL_PARCELS = [
  {
    id: &#39;land-1&#39;, title: &#39;Lo A1 Khu Cong Nghe Cao&#39;, district: &#39;Thach That&#39;,
    areaSqm: 120, priceBillion: 3.6, ownerPhone: &#39;0912345678&#39;, note: &#39;Duong rong 12m&#39;,
  },
];

export default function LandFormScreen({ route }) {
  const existingLand = route?.params?.land ?? null;
  const [parcels, setParcels] = useState(INITIAL_PARCELS);
  const [editingId, setEditingId] = useState(existingLand?.id ?? null);
  const [draft, setDraft] = useState(() =&gt; createInitialLandDraft(existingLand));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  <span class="tok-comment">// Refs for focus chaining (Area -&gt; Price -&gt; Owner Phone Next key works on Android;</span>
  <span class="tok-comment">// on iOS, numeric/phone keypads have no Next key — tap directly or add InputAccessoryView)</span>
  const districtRef = useRef(null);
  const areaRef = useRef(null);
  const priceRef = useRef(null);
  const phoneRef = useRef(null);
  const noteRef = useRef(null);

  function updateField(field, value) {
    setDraft((prev) =&gt; ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) =&gt; { const next = { ...prev }; delete next[field]; return next; });
    }
  }

  async function handleSave() {
    if (isSubmitting) return;
    Keyboard.dismiss();
    const check = validateLandForm(draft);
    if (!check.isValid) { setErrors(check.errors); return; }

    setIsSubmitting(true);
    try {
      <span class="tok-comment">// Simulated network delay so disabled={isSubmitting} and &quot;Saving...&quot; render visibly;</span>
      <span class="tok-comment">// replace this line with a real fetch() POST/PUT to MockAPI or your backend in Chapter 4.</span>
      await new Promise((resolve) =&gt; setTimeout(resolve, 600));

      const result = applyLandFormSubmit(parcels, draft, editingId);
      if (!result.ok) { setErrors(result.errors); return; }

      setParcels(result.records);
      setErrors({});
      Alert.alert(
        result.mode === &#39;edit&#39; ? &#39;Updated&#39; : &#39;Created&#39;,
        &#96;&#36;{result.record.title} — &#36;{result.record.areaSqm} m2 (&#36;{result.record.priceBillion} ty)&#96;
      );
      if (result.mode === &#39;add&#39;) setDraft(createInitialLandDraft(null));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSwitchToEdit(item) {
    setEditingId(item.id);
    setDraft(createInitialLandDraft(item));
    setErrors({});
  }

  function handleLongPressReset() {
    Keyboard.dismiss();
    Alert.alert(&#39;Reset form?&#39;, &#39;Clear all typed values and switch back to Add mode?&#39;, [
      { text: &#39;Cancel&#39;, style: &#39;cancel&#39; },
      {
        text: &#39;Reset&#39;, style: &#39;destructive&#39;,
        onPress: () =&gt; { setEditingId(null); setDraft(createInitialLandDraft(null)); setErrors({}); },
      },
    ]);
  }

  return (
    &lt;SafeAreaProvider&gt;
      &lt;SafeAreaView style&#61;{styles.safe}&gt;
        &lt;KeyboardAvoidingView
          style&#61;{styles.flex}
          behavior={Platform.OS === &#39;ios&#39; ? &#39;padding&#39; : &#39;height&#39;}
          keyboardVerticalOffset={Platform.OS === &#39;ios&#39; ? 88 : 0}
        &gt;
          &lt;TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}&gt;
            &lt;ScrollView
              contentContainerStyle&#61;{styles.content}
              keyboardShouldPersistTaps=&quot;handled&quot;
              keyboardDismissMode=&quot;on-drag&quot;
            &gt;
              &lt;Text style&#61;{styles.heading}&gt;
                {editingId ? &#96;Edit Parcel (&#36;{editingId})&#96; : &#39;Add New Land Parcel&#39;}
              &lt;/Text&gt;

              &lt;View style&#61;{styles.fieldGroup}&gt;
                &lt;Text style&#61;{styles.label}&gt;Parcel Title *&lt;/Text&gt;
                &lt;TextInput
                  value={draft.title}
                  onChangeText={(text) =&gt; updateField(&#39;title&#39;, text)}
                  placeholder=&quot;e.g. Lo B2 Ven Ho Tan Xa&quot;
                  placeholderTextColor=&quot;#94a3b8&quot;
                  autoCapitalize=&quot;words&quot;
                  returnKeyType=&quot;next&quot;
                  submitBehavior=&quot;submit&quot;
                  onSubmitEditing={() =&gt; districtRef.current?.focus()}
                  style&#61;{[styles.input, errors.title &amp;&amp; styles.inputError]}
                /&gt;
                {errors.title ? &lt;Text style&#61;{styles.errText}&gt;{errors.title}&lt;/Text&gt; : null}
              &lt;/View&gt;

              &lt;View style&#61;{styles.fieldGroup}&gt;
                &lt;Text style&#61;{styles.label}&gt;District / Ward *&lt;/Text&gt;
                &lt;TextInput
                  ref={districtRef}
                  value={draft.district}
                  onChangeText={(text) =&gt; updateField(&#39;district&#39;, text)}
                  placeholder=&quot;e.g. Thach That&quot;
                  placeholderTextColor=&quot;#94a3b8&quot;
                  autoCapitalize=&quot;words&quot;
                  returnKeyType=&quot;next&quot;
                  submitBehavior=&quot;submit&quot;
                  onSubmitEditing={() =&gt; areaRef.current?.focus()}
                  style&#61;{[styles.input, errors.district &amp;&amp; styles.inputError]}
                /&gt;
                {errors.district ? &lt;Text style&#61;{styles.errText}&gt;{errors.district}&lt;/Text&gt; : null}
              &lt;/View&gt;

              <span class="tok-comment">{/* Area -&gt; Price -&gt; Owner Phone Next chain runs on Android only; on iOS tap next input or add InputAccessoryView */}</span>
              &lt;View style&#61;{styles.row}&gt;
                &lt;View style&#61;{[styles.fieldGroup, styles.flex]}&gt;
                  &lt;Text style&#61;{styles.label}&gt;Area (m2) *&lt;/Text&gt;
                  &lt;TextInput
                    ref={areaRef}
                    value={draft.areaSqm}
                    onChangeText={(text) =&gt; updateField(&#39;areaSqm&#39;, text)}
                    placeholder=&quot;125.5&quot;
                    placeholderTextColor=&quot;#94a3b8&quot;
                    keyboardType=&quot;decimal-pad&quot;
                    returnKeyType=&quot;next&quot;
                    submitBehavior=&quot;submit&quot;
                    onSubmitEditing={() =&gt; priceRef.current?.focus()}
                    style&#61;{[styles.input, errors.areaSqm &amp;&amp; styles.inputError]}
                  /&gt;
                  {errors.areaSqm ? &lt;Text style&#61;{styles.errText}&gt;{errors.areaSqm}&lt;/Text&gt; : null}
                &lt;/View&gt;

                &lt;View style&#61;{[styles.fieldGroup, styles.flex]}&gt;
                  &lt;Text style&#61;{styles.label}&gt;Price (Billion VND) *&lt;/Text&gt;
                  &lt;TextInput
                    ref={priceRef}
                    value={draft.priceBillion}
                    onChangeText={(text) =&gt; updateField(&#39;priceBillion&#39;, text)}
                    placeholder=&quot;4.25&quot;
                    placeholderTextColor=&quot;#94a3b8&quot;
                    keyboardType=&quot;decimal-pad&quot;
                    returnKeyType=&quot;next&quot;
                    submitBehavior=&quot;submit&quot;
                    onSubmitEditing={() =&gt; phoneRef.current?.focus()}
                    style&#61;{[styles.input, errors.priceBillion &amp;&amp; styles.inputError]}
                  /&gt;
                  {errors.priceBillion ? &lt;Text style&#61;{styles.errText}&gt;{errors.priceBillion}&lt;/Text&gt; : null}
                &lt;/View&gt;
              &lt;/View&gt;

              &lt;View style&#61;{styles.fieldGroup}&gt;
                &lt;Text style&#61;{styles.label}&gt;Owner Phone *&lt;/Text&gt;
                &lt;TextInput
                  ref={phoneRef}
                  value={draft.ownerPhone}
                  onChangeText={(text) =&gt; updateField(&#39;ownerPhone&#39;, text)}
                  placeholder=&quot;0912 345 678&quot;
                  placeholderTextColor=&quot;#94a3b8&quot;
                  keyboardType=&quot;phone-pad&quot;
                  returnKeyType=&quot;next&quot;
                  submitBehavior=&quot;submit&quot;
                  onSubmitEditing={() =&gt; noteRef.current?.focus()}
                  style&#61;{[styles.input, errors.ownerPhone &amp;&amp; styles.inputError]}
                /&gt;
                {errors.ownerPhone ? &lt;Text style&#61;{styles.errText}&gt;{errors.ownerPhone}&lt;/Text&gt; : null}
              &lt;/View&gt;

              &lt;View style&#61;{styles.fieldGroup}&gt;
                &lt;Text style&#61;{styles.label}&gt;Note (optional)&lt;/Text&gt;
                &lt;TextInput
                  ref={noteRef}
                  value={draft.note}
                  onChangeText={(text) =&gt; updateField(&#39;note&#39;, text)}
                  placeholder=&quot;Road width, legal status...&quot;
                  placeholderTextColor=&quot;#94a3b8&quot;
                  multiline
                  numberOfLines={3}
                  maxLength={200}
                  textAlignVertical=&quot;top&quot;
                  style&#61;{[styles.input, styles.multiline, errors.note &amp;&amp; styles.inputError]}
                /&gt;
                {errors.note ? &lt;Text style&#61;{styles.errText}&gt;{errors.note}&lt;/Text&gt; : null}
              &lt;/View&gt;

              &lt;View style&#61;{styles.actions}&gt;
                &lt;Pressable
                  onPress={handleSave}
                  disabled={isSubmitting}
                  hitSlop={6}
                  style&#61;{({ pressed }) =&gt; [
                    styles.saveBtn,
                    pressed &amp;&amp; styles.saveBtnPressed,
                    isSubmitting &amp;&amp; styles.saveBtnDisabled,
                  ]}
                &gt;
                  {({ pressed }) =&gt; (
                    &lt;Text style&#61;{styles.saveBtnText}&gt;
                      {isSubmitting ? &#39;Saving...&#39; : pressed ? &#39;Release to save&#39; : editingId ? &#39;Save changes&#39; : &#39;Add parcel&#39;}
                    &lt;/Text&gt;
                  )}
                &lt;/Pressable&gt;

                &lt;Pressable
                  onPress={() =&gt; Alert.alert(&#39;Tip&#39;, &#39;Press and hold for 0.6s to reset the form safely.&#39;)}
                  onLongPress={handleLongPressReset}
                  delayLongPress={600}
                  style&#61;{({ pressed }) =&gt; [styles.resetBtn, pressed &amp;&amp; styles.resetBtnPressed]}
                &gt;
                  &lt;Text style&#61;{styles.resetBtnText}&gt;Hold to reset&lt;/Text&gt;
                &lt;/Pressable&gt;
              &lt;/View&gt;

              &lt;Text style&#61;{styles.listHeader}&gt;Saved Parcels ({parcels.length}) — tap to edit:&lt;/Text&gt;
              {parcels.map((item) =&gt; (
                &lt;Pressable
                  key={item.id}
                  onPress={() =&gt; handleSwitchToEdit(item)}
                  style&#61;{({ pressed }) =&gt; [styles.parcelCard, pressed &amp;&amp; styles.parcelCardPressed]}
                &gt;
                  &lt;Text style&#61;{styles.parcelTitle}&gt;{item.title}&lt;/Text&gt;
                  &lt;Text style&#61;{styles.parcelMeta}&gt;
                    {item.district} · {item.areaSqm} m2 · {item.priceBillion} ty · {item.ownerPhone}
                  &lt;/Text&gt;
                &lt;/Pressable&gt;
              ))}
            &lt;/ScrollView&gt;
          &lt;/TouchableWithoutFeedback&gt;
        &lt;/KeyboardAvoidingView&gt;
      &lt;/SafeAreaView&gt;
    &lt;/SafeAreaProvider&gt;
  );
}</code></pre>

<div class="callout warn"><p><strong>Platform note when testing on iPhone vs. Android:</strong> In the code above, the <code>Area -&gt; Price -&gt; Owner Phone</code> focus chain via the keyboard's <strong>Next</strong> key runs on <strong>Android only</strong>, because iOS <code>decimal-pad</code> and <code>phone-pad</code> keypads have no Return/Next key (as noted in Section 2). On iOS, either let users tap directly into the next input, or render an iOS-only <code>InputAccessoryView</code> toolbar with a <strong>Next</strong> button above the keypad. Also, in the <code>multiline</code> <strong>Note</strong> field, pressing Return inserts a line break rather than submitting — tap <strong>Add parcel</strong> / <strong>Save changes</strong> to save.</p></div>

<p>When Expo Go opens this screen on your phone, here are the 4 interactive zones to test right away:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Inline red borders &amp; error messages</div><div class="lz-nsub">Tap <strong>Add parcel</strong> immediately with empty inputs: every required field lights up with a red border and message underneath; start typing in any field and its error clears immediately.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Specialized keyboards &amp; ref focus chain (Android vs. iOS)</div><div class="lz-nsub">Type Title and tap <strong>Next</strong> — focus glides straight into District and then Area without closing the keyboard; Area &amp; Price pull up the decimal pad and Owner Phone pulls up the phone pad. The <code>Area -&gt; Price -&gt; Phone -&gt; Note</code> <strong>Next</strong>-key chain works on <strong>Android</strong>; on <strong>iOS</strong>, numeric/phone pads have no Next key, so tap the next field directly (or attach an <code>InputAccessoryView</code> Next toolbar).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Keyboard lift, single-tap Save &amp; tap/drag dismiss</div><div class="lz-nsub">Tap the bottom Note box: <code>KeyboardAvoidingView</code> lifts it above the keyboard; drag/scroll the form or tap empty gray space to dismiss the keyboard, or tap <strong>Add parcel</strong> directly while the keyboard is open and watch it submit on the first tap.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Pressable feedback, async double-tap guard, Hold-to-reset &amp; Edit mode</div><div class="lz-nsub">Press <strong>Add parcel</strong> to feel the color/scale feedback and see the button briefly lock on <code>Saving...</code> for ~0.6s (blocking rapid double-taps); short-tap <strong>Hold to reset</strong> for a hint vs hold 0.6s for the confirmation alert; tap any saved parcel card at the bottom to pre-fill the same form in Edit mode.</div></div></div>
</div>

<h3>🎯 What the exam asks</h3>
<p><code>TextInput</code> props, controlled state initialization, touch components (especially Android/iOS-specific ones), and input behavior show up regularly in MMA301 Progress Test 1 and Final Exam (50 questions, pass gate ≥ 4). Practice these 5 fresh exam-style questions:</p>

<ol>
<li><strong>Built-in features of <code>TextInput</code>:</strong> Which of the following is <em>not</em> a built-in feature of React Native's <code>TextInput</code> component — placeholder text, auto-capitalization, auto-correction, or automatic data validation?<br>
<strong>Answer:</strong> <em>Automatic data validation</em>. <em>Why:</em> <code>TextInput</code> provides <code>placeholder</code>, <code>autoCapitalize</code>, and <code>autoCorrect</code> out of the box, but it never validates formats (email, positive numbers, phone length) for you — you must write validation logic or use Formik + Yup (Lesson 2.5).</li>
<li><strong>Controlled state &amp; <code>onChangeText</code> syntax:</strong> You declared <code>const [city, setCity] = useState(&#39;&#39;);</code>. Which prop binding correctly updates <code>city</code> whenever the user types in a <code>TextInput</code> — (A) <code>onChangeText={text =&gt; setCity(text)}</code>, (B) <code>onChangeText=text =&gt; setCity(text)</code>, (C) <code>onChange={text =&gt; setCity(text)}</code>, or (D) <code>onChangeText={setCity()}</code>?<br>
<strong>Answer:</strong> <strong>(A)</strong> (or shorthand <code>onChangeText={setCity}</code>). <em>Why:</em> (B) is missing JSX curly braces; (C) passes a native event object instead of a string to <code>setCity</code>; (D) invokes <code>setCity()</code> immediately during render with <code>undefined</code>.</li>
<li><strong>Platform-specific touch &amp; keyboard components:</strong> Among <code>TouchableNativeFeedback</code>, <code>TouchableHighlight</code>, <code>InputAccessoryView</code>, and <code>Pressable</code>, which one is <strong>Android-only</strong> and which one is <strong>iOS-only</strong>?<br>
<strong>Answer:</strong> <code>TouchableNativeFeedback</code> is <strong>Android-only</strong> (Material ripple); <code>InputAccessoryView</code> is <strong>iOS-only</strong> (custom toolbar attached above the iOS keyboard). <code>TouchableHighlight</code> and <code>Pressable</code> work on both platforms.</li>
<li><strong>Double-tap bug inside a <code>ScrollView</code>:</strong> A student puts a form and a Submit <code>Pressable</code> inside a <code>ScrollView</code>. When the keyboard is open, tapping Submit the first time only closes the keyboard without saving; tapping a second time finally saves. Which prop on <code>ScrollView</code> fixes this?<br>
<strong>Answer:</strong> <code>keyboardShouldPersistTaps="handled"</code>. <em>Why:</em> The default value (<code>"never"</code>) intercepts the first tap outside a focused <code>TextInput</code> solely to dismiss the keyboard.</li>
<li><strong>Silent numeric parsing trap:</strong> A user leaves the <code>price</code> <code>TextInput</code> as three spaces (<code>"   "</code>) and taps Save. Your code runs <code>const n = Number(price); if (isNaN(n)) return;</code>. What happens?<br>
<strong>Answer:</strong> Validation <strong>wrongly passes</strong> and saves <code>0</code>! <em>Why:</em> In JavaScript, <code>Number("   ")</code> coerces to <code>0</code>, and <code>isNaN(0)</code> is <code>false</code>. Always <code>.trim()</code> and reject empty strings before converting to a number.</li>
</ol>

<div class="callout ok"><p><strong>How this helps you score on Practical Exam (PE) &amp; Project:</strong> Check the real exam bank in the <a href="/exam?course=MMA301">MMA301 Exam Room</a> and the 85-minute strategy in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-3-giai-de-pe">Lesson 6.3</a>. While catalog-style PE papers focus on filtering/sorting/favorites, CRUD-style PE papers like <strong>Land Manager</strong> and almost every <strong>Final Project (20% of your grade)</strong> require Add/Edit forms, search bars, and clean touch interactions. Separating validation into a pure file lets you verify every boundary case in seconds with Node before plugging it into your UI, avoiding silly point losses on blank titles, negative prices, or keyboard-covered Save buttons.</p></div>

<h3>How companies do this</h3>
<ul>
<li><strong>Keyboard-aware scroll libraries on complex screens:</strong> Built-in <code>KeyboardAvoidingView</code> works well for standard forms, but when teams build long multi-section checkout or chat screens across dozens of Android OEM skins, they often adopt dedicated libraries like <code>react-native-keyboard-controller</code> for frame-synced 60fps animations on both iOS and Android.</li>
<li><strong>Shared validation contracts between Mobile and Backend:</strong> Production teams avoid writing two conflicting sets of rules. When the backend is Node.js/TypeScript, teams share the exact same validation rules (often via Zod or Yup schemas in a shared package) so the phone and the server agree on every min/max length and regex.</li>
<li><strong>Accessibility &amp; hit-target standards:</strong> Every icon button gets <code>accessibilityRole="button"</code>, a descriptive <code>accessibilityLabel</code> (e.g., <code>"Toggle password visibility"</code>), and enough padding or <code>hitSlop</code> to meet mobile touch-target guidelines so both regular users and screen-reader users can operate forms smoothly.</li>
<li><strong>Unsaved-changes guard:</strong> On Edit forms, production apps track a <code>isDirty</code> boolean (draft differs from initial data) and prompt with an <code>Alert</code> if the user accidentally swipes back without saving.</li>
</ul>

<div class="note-ct"><p><strong>Real-world note (cuongthai.com vs. mobile apps like CT Language):</strong> On the <code>cuongthai.com</code> web platform (Next.js frontend + Node.js/Express/TypeScript backend), forms benefit from a full desktop keyboard and browser HTML5 inputs, yet the Express backend still validates every payload strictly before Prisma writes to PostgreSQL. On mobile (such as the CT Language iOS app), the exact same "never trust client input" rule applies — plus extra care for soft keyboard overlays, one-handed tap targets, and instant touch feedback on every button.</p></div>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"Why should numeric <code>TextInput</code> fields stay as strings in React state, and what traps happen when converting them?"</strong><br>
<em>Short answer:</em> <code>TextInput</code>'s <code>value</code> prop expects a string; coercing to a number on every keystroke breaks intermediate input like <code>"12."</code> or clearing the field (<code>"" -&gt; 0</code>). Keep state as a string during editing, then on validate/submit trim whitespace, reject empty strings (avoiding <code>Number("   ") === 0</code>), normalize decimal commas if supporting Vietnamese/European locales, reject trailing junk (avoiding <code>parseFloat("120m2") === 120</code>), and verify <code>Number.isFinite()</code>.</li>
<li><strong>"Why does a Submit button inside a <code>ScrollView</code> sometimes require two taps when the keyboard is open, and how do you keep forms visible above the keyboard?"</strong><br>
<em>Short answer:</em> Set <code>keyboardShouldPersistTaps="handled"</code> on the <code>ScrollView</code> so the first tap triggers the button's <code>onPress</code> instead of only dismissing the keyboard. To avoid keyboard overlap, wrap the form in <code>KeyboardAvoidingView</code> with platform-appropriate <code>behavior</code> (<code>&#39;padding&#39;</code> on iOS, <code>&#39;height&#39;</code> on Android paired with proper <code>windowSoftInputMode</code>) and set <code>keyboardVerticalOffset</code> to account for navigation headers.</li>
<li><strong>"Why does React Native prefer <code>Pressable</code> over <code>TouchableOpacity</code>, and what happens if a <code>Pressable</code> defines both <code>onPress</code> and <code>onLongPress</code>?"</strong><br>
<em>Short answer:</em> <code>Pressable</code> is the unified modern API offering function-based <code>style={({ pressed }) =&gt; ...}</code>, children render functions, <code>hitSlop</code>, <code>pressRetentionOffset</code>, and <code>android_ripple</code> in one component. If both <code>onPress</code> and <code>onLongPress</code> are set and the user holds past <code>delayLongPress</code> (default 500ms), only <code>onLongPress</code> fires — <code>onPress</code> is suppressed on release.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all three pure Node demos from your workspace folder: <code>node chay/mma301-d2-4-textinput-form/01-number-and-trim-traps.mjs</code>, <code>02-land-form-validate-crud.mjs</code>, and <code>03-focus-chain-and-pressable.mjs</code>. Inspect how <code>parseDecimalInput()</code> catches every coercion trap and how <code>applyLandFormSubmit()</code> switches cleanly between Add and Edit modes.</li>
<li>Create a blank Expo app (<code>npx create-expo-app@latest land-form-demo --template blank</code>), check <code>package.json</code> and run <code>npx expo install react-native-safe-area-context</code> if needed, copy <code>landFormLogic.mjs</code> as <code>landFormLogic.js</code> and <code>app/LandFormScreen.js</code> as <code>App.js</code>, and launch it on Expo Go on your phone.</li>
<li>Test four real interactions on your phone: (a) submit empty to see inline errors; (b) enter area <code>135,5</code> (with a comma) and price <code>4.8</code>; (c) tap <strong>Add parcel</strong> directly while the keyboard is still open (confirm 1-tap submit works and <code>Saving...</code> briefly disables double-taps); (d) tap the newly created parcel card to load Edit mode, change the price, and save without creating a duplicate.</li>
<li>Add one new optional numeric field — <code>frontageMeters</code> (road frontage in meters, e.g., <code>&gt; 0</code> and <code>&lt;= 500</code>) — to both <code>landFormLogic.mjs</code> and <code>LandFormScreen.js</code>, wire it into the <code>ref.focus()</code> chain (remembering numeric Next keys apply on Android while iOS users tap directly or use <code>InputAccessoryView</code>), and verify it in your ongoing project from <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-9-lab">Lab 1</a> so you are ready for <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">Lesson 2.5 (Formik &amp; Yup)</a> and <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-6-lab">Lab 2</a>.</li>
</ol>
<p><strong>Done when:</strong> All 3 Node demos run cleanly with <code>isValid: false</code> on blank/dirty drafts and <code>ok: true | total: 2</code> after both Add and Edit; on Expo Go, your form stays visible above the keyboard, submits on the first tap, converts comma decimals cleanly, and lets you edit an existing parcel without duplication.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Controlled input</span><span class="v">A <code>TextInput</code> whose displayed text comes strictly from React state (<code>value</code>) and updates via <code>onChangeText</code>.</span></div>
<div class="kv"><span class="k">onChangeText</span><span class="v">A <code>TextInput</code> callback that receives the updated text as a plain JavaScript <code>string</code> on every edit.</span></div>
<div class="kv"><span class="k">keyboardType</span><span class="v">Prop that selects the OS virtual keyboard layout (such as <code>email-address</code>, <code>decimal-pad</code>, or <code>phone-pad</code>).</span></div>
<div class="kv"><span class="k">returnKeyType &amp; ref.focus()</span><span class="v">Configuring the keyboard action key (<code>next</code>/<code>done</code>) and jumping focus to the next input via <code>useRef</code> inside <code>onSubmitEditing</code>.</span></div>
<div class="kv"><span class="k">KeyboardAvoidingView</span><span class="v">A core container that automatically adjusts height or bottom padding so the soft keyboard does not cover inputs.</span></div>
<div class="kv"><span class="k">keyboardShouldPersistTaps</span><span class="v">A <code>ScrollView</code> prop (set to <code>"handled"</code>) allowing buttons to fire on the first tap even while the keyboard is open.</span></div>
<div class="kv"><span class="k">Keyboard.dismiss()</span><span class="v">Imperative API call that hides the active soft keyboard and blurs the focused <code>TextInput</code>.</span></div>
<div class="kv"><span class="k">Pressable</span><span class="v">React Native's modern touch wrapper exposing live <code>pressed</code> state, <code>onPress</code>, <code>onLongPress</code>, and <code>hitSlop</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Use controlled <code>TextInput</code>s (<code>value</code> + <code>onChangeText</code>) and configure <code>keyboardType</code>, <code>autoCapitalize</code>, <code>autoCorrect</code>, and <code>secureTextEntry</code> per field — remembering that <code>TextInput</code> never performs automatic data validation.</li>
<li>Wire <code>returnKeyType="next"</code>, <code>submitBehavior="submit"</code>, and <code>nextRef.current?.focus()</code> inside <code>onSubmitEditing</code> so users glide through text fields without keyboard flicker — remembering that iOS numeric/phone keypads have no Next key (use direct tap or <code>InputAccessoryView</code>) and <code>multiline</code> inputs insert a newline on Return.</li>
<li>Protect forms from keyboard overlap using <code>SafeAreaProvider &gt; SafeAreaView</code> (from <code>react-native-safe-area-context</code>) <code>&gt; KeyboardAvoidingView &gt; ScrollView(keyboardShouldPersistTaps="handled", keyboardDismissMode="on-drag")</code> — or add <code>TouchableWithoutFeedback(Keyboard.dismiss, accessible={false})</code> on short non-scrolling screens.</li>
<li>Always store numeric input drafts as <code>string</code> in React state (including Edit mode via <code>String(...)</code>), then trim, handle decimal commas, and verify strict format + <code>Number.isFinite()</code> during validation to defeat <code>Number("   ") === 0</code> and <code>parseFloat("120m2") === 120</code> traps.</li>
<li>Reuse one Add/Edit form backed by pure Node-testable validation functions, and always repeat validation on your backend because attackers can bypass any mobile UI.</li>
<li>Use <code>Pressable</code> with function-based <code>pressed</code> styling, <code>hitSlop</code>, <code>async</code>/<code>try...finally</code> <code>disabled={isSubmitting}</code> double-submit guards, and <code>onLongPress</code> for safe destructive/reset actions — and head to Lesson 2.5 when larger forms need Formik + Yup.</li>
</ul>

<h3>📚 Further reading &amp; video</h3>
<a class="link-card" href="https://www.youtube.com/watch?v=0-S5a0eXPoc" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Video: React Native Tutorial for Beginners (Programming with Mosh — English captions)</span><span class="lc-sub">Hands-on walkthrough covering TextInput, touchables, layout, and responsive mobile UI patterns.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/textinput" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — TextInput</span><span class="lc-sub">Complete reference for value, onChangeText, keyboardType, autoCapitalize, secureTextEntry, returnKeyType, and submitBehavior.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/handling-text-input" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — Handling Text Input</span><span class="lc-sub">Official guide on controlled TextInput state and reacting to text changes and submission events.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/keyboardavoidingview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — KeyboardAvoidingView</span><span class="lc-sub">Official API for behavior (padding, height, position) and keyboardVerticalOffset across iOS and Android.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/keyboard" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — Keyboard API</span><span class="lc-sub">How to call Keyboard.dismiss() and listen to keyboardDidShow / keyboardDidHide lifecycle events.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/pressable" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — Pressable</span><span class="lc-sub">Full API for pressed state styling, onPress, onLongPress, delayLongPress, hitSlop, and android_ripple.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/handling-touches" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — Handling Touches</span><span class="lc-sub">Official guide comparing Button, Pressable, and the legacy Touchable* components.</span></span>
</a>
<a class="link-card" href="https://react.dev/reference/react/useRef" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Docs — useRef</span><span class="lc-sub">How refs hold mutable references to input instances so you can call inputRef.current?.focus() safely.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MMA301 · Chương 2 · Bài 2.4 · Buổi 16 (FLM) · CLO4</span>
<h2>TextInput, bàn phím và form dùng sướng trên điện thoại</h2>
<p class="lead">Trên trình duyệt máy tính, điền một biểu mẫu (form) khá dễ thở: bạn có bàn phím cứng, phím Tab nhảy ô, con trỏ chuột và màn hình rộng thênh thang. Trên điện thoại, bàn phím ảo (virtual keyboard) bật lên chiếm ngay nửa màn hình, ngón cái dễ bấm trượt nút nhỏ, còn bàn phím mở sai loại khiến người dùng phải mò mẫm tìm ký tự <code>@</code> hay dấu chấm thập phân. Bài này ứng với <strong>Buổi 16 của giáo trình FLM (CLO4)</strong> và đi sâu hơn hẳn phần mở đầu ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-2-input-touch">Bài 2.2</a> cùng <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-6-component-cot-loi-sau">Bài 1.6</a>: bạn sẽ làm chủ <code>TextInput</code> được kiểm soát (controlled input), nối ô nhập mượt mà bằng <code>returnKeyType</code> và <code>ref.focus()</code>, thuần hoá bàn phím ảo với <code>KeyboardAvoidingView</code> và <code>Keyboard.dismiss()</code>, triệt tiêu các bẫy ép kiểu số/<code>trim</code> chết lặng của JavaScript, xử lý cảm ứng mượt với <code>Pressable</code>, và dựng trọn một form Thêm/Sửa theo khuôn đề Practical Exam <strong>Land Manager</strong> với hàm kiểm tra thuần (pure validation) chạy thật trên Node.js.</p>

<h3>1. TextInput được kiểm soát trên di động: khác gì thẻ &lt;input&gt; web và các prop bàn phím cốt lõi</h3>
<p>Nếu bạn đã làm form ở <a href="/academy/courses/front-end-web-development-with-react">FER202</a> (hoặc học <a href="/courses/react/learn?lessonSlug=rx-3-1-controlled">khoá React Bài 3.1</a>), bạn đã gặp khái niệm <strong>controlled input</strong> (ô nhập liệu được kiểm soát bởi state). Hãy hình dung hai cách một lễ tân khách sạn ghi số điện thoại của khách:</p>
<ul>
<li><strong>Uncontrolled input (ô không kiểm soát — như tờ giấy nháp tự giữ riêng):</strong> bản thân ô nhập native tự giữ chữ bên trong. React không hề biết người dùng đang gõ gì trừ khi bạn dùng ref thò tay vào đọc ở phút chót. Bạn khó tắt nút Lưu khi ô đang trống, khó đếm ký tự trực tiếp hay xoá sạch form chỉ bằng một dòng code.</li>
<li><strong>Controlled input (ô được kiểm soát — lễ tân chép từng chữ số vào sổ cái ngay lập tức):</strong> <code>state</code> của React là nguồn sự thật duy nhất (single source of truth). Mỗi phím người dùng bấm sẽ gọi <code>onChangeText</code>, cập nhật state, rồi đẩy chuỗi mới ngược lại vào prop <code>value</code>. Nhờ React nắm chuỗi ở từng nhịp gõ, xoá sạch form chỉ là <code>setDraft(createInitialLandDraft(null))</code>, còn kiểm tra hợp lệ và báo lỗi theo từng ô trở nên cực kỳ rõ ràng.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Người dùng gõ phím</span><span class="lz-d">Bàn phím ảo native (UITextField trên iOS / EditText trên Android) nhận ký tự mới hoặc phím xoá.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">onChangeText(text) chạy</span><span class="lz-d">Khác với web dùng <code>onChange(e)</code> rồi đọc <code>e.target.value</code>, React Native đưa thẳng chuỗi <code>string</code> mới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cập nhật state</span><span class="lz-d">Hàm xử lý gọi <code>setValue(text)</code> (hoặc cập nhật đúng trường trong object nháp) và xoá lỗi cũ của riêng ô đó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giao diện vẽ lại khớp state</span><span class="lz-d"><code>TextInput</code> hiện đúng <code>value={state}</code>, bộ đếm ký tự nhảy theo và nút bấm hoặc viền đỏ cập nhật tức thì.</span></div>
</div>

<p>Có ba khác biệt sống còn khi chuyển từ React web sang form React Native:</p>
<ol>
<li><strong>Không có thẻ <code>&lt;form&gt;</code> và không có <code>type="number"</code>:</strong> React Native không có thẻ HTML <code>&lt;form&gt;</code> hay sự kiện submit của trình duyệt. Bạn kích hoạt gửi form từ <code>onPress</code> của nút <code>Pressable</code> hoặc <code>onSubmitEditing</code> ở ô cuối cùng.</li>
<li><strong><code>onChangeText</code> trả thẳng chuỗi văn bản:</strong> Bạn viết <code>onChangeText={(text) =&gt; setEmail(text)}</code> (hoặc viết gọn <code>onChangeText={setEmail}</code>) thay vì <code>onChange={(e) =&gt; setEmail(e.target.value)}</code>. (React Native cũng có prop <code>onChange</code> nhận đối tượng sự kiện native <code>{ nativeEvent: { text } }</code>, nhưng gần như mọi lúc bạn nên dùng <code>onChangeText</code>.)</li>
<li><strong><code>TextInput</code> KHÔNG tự động kiểm tra hợp lệ dữ liệu (automatic data validation):</strong> Đặt <code>keyboardType="email-address"</code> hay <code>keyboardType="decimal-pad"</code> chỉ đổi bố cục phím hiện lên màn hình — người dùng vẫn dán (paste) được <code>"hello@@@"</code> hay <code>"120m2"</code> từ bộ nhớ tạm! Kiểm tra dữ liệu luôn là việc code của bạn phải làm (đây là câu cực hay ra trong Final Exam MMA301).</li>
</ol>

<table>
<thead>
<tr><th>Prop của <code>TextInput</code></th><th>Giá trị hay dùng</th><th>Tác dụng thật trên điện thoại</th></tr>
</thead>
<tbody>
<tr><td><code>value</code> &amp; <code>onChangeText</code></td><td><code>string</code> &amp; <code>(text) =&gt; void</code></td><td>Biến <code>TextInput</code> thành ô kiểm soát. Khởi tạo bằng <code>useState(&#39;&#39;)</code>; luôn truyền <code>string</code>, tuyệt đối không truyền <code>number</code>.</td></tr>
<tr><td><code>keyboardType</code> (loại bàn phím)</td><td><code>default</code>, <code>email-address</code>, <code>numeric</code>, <code>decimal-pad</code>, <code>number-pad</code>, <code>phone-pad</code>, <code>url</code></td><td>Mở đúng bàn phím phù hợp: có sẵn <code>@</code> và <code>.</code> cho email, phím số lớn cho điện thoại, phím số kèm dấu thập phân cho diện tích/giá tiền.</td></tr>
<tr><td><code>autoCapitalize</code> (tự viết hoa)</td><td><code>none</code>, <code>sentences</code> (mặc định), <code>words</code>, <code>characters</code></td><td>Luôn đặt <code>none</code> cho email, tên đăng nhập, URL và mật khẩu để máy không tự biến <code>an@example.com</code> thành <code>An@example.com</code>. Dùng <code>words</code> cho tên lô đất/họ tên.</td></tr>
<tr><td><code>autoCorrect</code> (tự sửa lỗi chính tả)</td><td><code>true</code> (mặc định) / <code>false</code></td><td>Tắt (<code>false</code>) ở email, mật khẩu, mã số và tên đường Việt Nam kẻo hệ điều hành tự sửa sai chữ người dùng đang gõ.</td></tr>
<tr><td><code>secureTextEntry</code> (che ký tự bí mật)</td><td><code>true</code> / <code>false</code></td><td>Che chữ thành dấu chấm tròn cho mật khẩu và mã PIN. Không dùng chung được với <code>multiline={true}</code>.</td></tr>
<tr><td><code>multiline</code> &amp; <code>numberOfLines</code></td><td><code>boolean</code> &amp; số nguyên</td><td>Cho phép nhập ghi chú nhiều dòng. Trên Android, nhớ thêm <code>textAlignVertical="top"</code> để con trỏ nằm góc trên trái thay vì bị căn giữa dọc!</td></tr>
<tr><td><code>placeholder</code> &amp; <code>placeholderTextColor</code></td><td><code>string</code> &amp; mã màu</td><td>Chữ gợi ý khi ô đang trống. Nên chỉ định rõ <code>placeholderTextColor</code> để dễ đọc trên cả chế độ sáng lẫn chế độ tối.</td></tr>
<tr><td><code>maxLength</code> &amp; <code>editable</code></td><td>số nguyên &amp; <code>boolean</code></td><td>Giới hạn số ký tự tối đa (ví dụ ghi chú 200 ký tự) và khoá ô không cho sửa khi đang gửi hoặc ở chế độ chỉ đọc (<code>editable={false}</code>).</td></tr>
<tr><td><code>textContentType</code> / <code>autoComplete</code></td><td><code>emailAddress</code> / <code>email</code>, <code>password</code>, <code>oneTimeCode</code></td><td>Giúp iOS Keychain và Android Autofill gợi ý tự điền tài khoản đã lưu hoặc mã OTP từ SMS chỉ bằng một chạm.</td></tr>
</tbody>
</table>

<p>Dưới đây là đoạn form đăng nhập gọn gàng kết hợp trọn bộ các prop bàn phím trên cùng nút bấm Ẩn/Hiện mật khẩu (lưu tại <code>chay/mma301-d2-4-textinput-form/app/LoginInputsDemo.js</code> — mã giao diện RN minh hoạ):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d2-4-textinput-form/app/LoginInputsDemo.js</span>
import React, { useRef, useState } from &#39;react&#39;;
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from &#39;react-native&#39;;

export default function LoginInputsDemo({ onSignIn }) {
  const [email, setEmail] = useState(&#39;&#39;);
  const [password, setPassword] = useState(&#39;&#39;);
  const [hidePassword, setHidePassword] = useState(true);
  const passwordRef = useRef(null);

  function handleSignIn() {
    Keyboard.dismiss();
    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail || !password) return;
    onSignIn?.({ email: cleanedEmail, password });
  }

  return (
    &lt;View style&#61;{styles.card}&gt;
      &lt;Text style&#61;{styles.label}&gt;Email&lt;/Text&gt;
      &lt;TextInput
        value={email}
        onChangeText={setEmail}
        placeholder=&quot;an.nv@example.com&quot;
        placeholderTextColor=&quot;#94a3b8&quot;
        keyboardType=&quot;email-address&quot;
        autoCapitalize=&quot;none&quot;
        autoCorrect={false}
        textContentType=&quot;emailAddress&quot;
        autoComplete=&quot;email&quot;
        returnKeyType=&quot;next&quot;
        submitBehavior=&quot;submit&quot;
        onSubmitEditing={() =&gt; passwordRef.current?.focus()}
        style&#61;{styles.input}
      /&gt;

      &lt;Text style&#61;{styles.label}&gt;Password&lt;/Text&gt;
      &lt;View style&#61;{styles.passwordRow}&gt;
        &lt;TextInput
          ref={passwordRef}
          value={password}
          onChangeText={setPassword}
          placeholder=&quot;Enter password&quot;
          placeholderTextColor=&quot;#94a3b8&quot;
          secureTextEntry={hidePassword}
          autoCapitalize=&quot;none&quot;
          autoCorrect={false}
          textContentType=&quot;password&quot;
          autoComplete=&quot;password&quot;
          returnKeyType=&quot;done&quot;
          onSubmitEditing={handleSignIn}
          style&#61;{[styles.input, styles.passwordInput]}
        /&gt;
        &lt;Pressable
          onPress={() =&gt; setHidePassword((prev) =&gt; !prev)}
          hitSlop={8}
          style&#61;{({ pressed }) =&gt; [styles.eyeBtn, pressed &amp;&amp; styles.eyeBtnPressed]}
        &gt;
          &lt;Text style&#61;{styles.eyeText}&gt;{hidePassword ? &#39;Show&#39; : &#39;Hide&#39;}&lt;/Text&gt;
        &lt;/Pressable&gt;
      &lt;/View&gt;

      &lt;Pressable
        onPress={handleSignIn}
        style&#61;{({ pressed }) =&gt; [styles.submitBtn, pressed &amp;&amp; styles.submitBtnPressed]}
      &gt;
        &lt;Text style&#61;{styles.submitText}&gt;Sign in&lt;/Text&gt;
      &lt;/Pressable&gt;
    &lt;/View&gt;
  );
}</code></pre>

<div class="callout ok"><p><strong>Liên kết chéo:</strong> Phần nền controlled vs uncontrolled và các bẫy bộ gõ tiếng Việt (IME) trên web có ở <a href="/courses/react/learn?lessonSlug=rx-3-1-controlled">khoá React Bài 3.1</a> và <a href="/courses/react/learn?lessonSlug=rx-3-4-tieng-viet">khoá React Bài 3.4</a>. Sau này đi làm muốn học sâu form di động với Expo Router và TypeScript, bạn xem tiếp <a href="/courses/react-native/learn?lessonSlug=rn-4-4-form-mobile">khoá React Native &amp; Expo Bài 4.4</a>.</p></div>

<h3>2. Chuyển ô nhập mượt mà bằng returnKeyType và ref.focus()</h3>
<p>Thử quan sát một người điền form 6 ô trên điện thoại khi lập trình viên không nối tiêu điểm (focus chaining): gõ xong ô 1 → đóng bàn phím → cuộn màn hình → lấy ngón cái chấm vào ô 2 → bàn phím lại trồi lên → lặp lại 6 lần. Còn với một app làm có tâm: gõ xong ô 1 → bấm phím <strong>Next</strong> (Tiếp theo) ngay góc dưới phải bàn phím → con trỏ nhảy vèo sang ô 2 trong khi bàn phím vẫn mở nguyên → tới ô cuối bấm <strong>Done</strong> (Xong) → bàn phím hạ xuống và lưu luôn.</p>

<p>Cảm giác "dùng sướng" đó chỉ cần ghép đúng ba mảnh ghép:</p>
<ol>
<li><strong>Tạo ref (tham chiếu trực tiếp) tới từng ô tiếp theo:</strong> khai báo <code>const districtRef = useRef(null);</code> rồi gắn <code>ref={districtRef}</code> lên thẻ <code>&lt;TextInput&gt;</code> kế tiếp.</li>
<li><strong>Đổi nhãn phím góc dưới phải bằng <code>returnKeyType</code>:</strong> đặt <code>"next"</code> cho các ô ở giữa, <code>"done"</code> cho ô cuối cùng, <code>"search"</code> cho thanh tìm kiếm, hoặc <code>"send"</code> cho ô nhắn tin.</li>
<li><strong>Giữ bàn phím mở và nhảy focus khi bấm phím Enter/Next:</strong> đặt <code>submitBehavior="submit"</code> (ở các dự án React Native cũ hơn bạn sẽ thấy prop <code>blurOnSubmit={false}</code>, nay React Native khuyên chuyển sang <code>submitBehavior</code>: <code>"submit"</code> giữ tiêu điểm và gọi <code>onSubmitEditing</code> mà không đóng bàn phím, <code>"blurAndSubmit"</code> vừa gửi vừa đóng bàn phím, còn <code>"newline"</code> xuống dòng cho ô nhiều dòng) và gắn <code>onSubmitEditing={() =&gt; districtRef.current?.focus()}</code>.</li>
</ol>

<div class="callout warn"><p><strong>Khác biệt thực tế giữa iOS và Android với bàn phím số:</strong> Trên Android, bàn phím <code>decimal-pad</code> và <code>phone-pad</code> thường có sẵn nút Next/Done để kích hoạt <code>onSubmitEditing</code>. Ngược lại, trên <strong>iOS</strong>, các bàn phím <code>numeric</code>, <code>decimal-pad</code>, <code>number-pad</code> và <code>phone-pad</code> mặc định <em>không có</em> phím Return/Next nào cả! Khi dùng iPhone, người dùng sẽ chạm trực tiếp vào ô tiếp theo, chạm ra ngoài để hạ bàn phím, hoặc bấm thanh nút phụ gắn phía trên bàn phím bằng component riêng của iOS tên là <code>InputAccessoryView</code> (nhớ kỹ cái tên này — nó xuất hiện trong đề Final Exam MMA301 ở câu hỏi component dành riêng cho iOS!).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bàn phím giật nảy lên xuống giữa các ô và lỗi sập app vì gọi <code>ref.current.focus()</code> thiếu dấu <code>?.</code>.</strong> Nếu bạn quên đặt <code>submitBehavior="submit"</code> (hoặc <code>blurOnSubmit={false}</code> trên bản RN cũ) cho các ô ở giữa, bấm <strong>Next</strong> sẽ làm ô 1 mất focus (bàn phím tụt xuống) rồi một tích tắc sau ô 2 nhận focus (bàn phím lại bật lên), gây giật màn hình cực khó chịu. Tệ hơn, nếu gọi thẳng <code>nextRef.current.focus()</code> mà không dùng optional chaining (<code>?.</code>), app sẽ sập ngay với lỗi <code>Cannot read properties of null</code> khi ô kế tiếp đang bị ẩn theo điều kiện. Luôn viết <code>nextRef.current?.focus()</code>.</p></div>

<h3>3. Thuần hoá bàn phím ảo: KeyboardAvoidingView, ScrollView và Keyboard.dismiss</h3>
<p>Hãy tưởng tượng bàn phím ảo trên điện thoại giống như <strong>chiếc bàn ăn gập bật ra trên máy bay</strong>. Khi nó bật lên, nó lập tức che mất từ một phần ba tới một nửa phía dưới màn hình. Nếu form của bạn chỉ nằm trong một <code>&lt;View&gt;</code> bình thường, bàn phím sẽ đè thẳng lên các ô nhập bên dưới và nút Lưu — người dùng phải gõ mù, chẳng nhìn thấy mình đang gõ gì lẫn dòng báo lỗi đỏ bên dưới.</p>

<p><img src="https://media.cuongthai.com/images/academy/MMA301/mma301-d2-4-textinput-form-a1.webp" alt="So sánh hai chiếc điện thoại đặt cạnh nhau: bên trái bàn phím ảo che khuất ô nhập liệu dưới cùng và nút gửi; bên phải KeyboardAvoidingView đẩy gọn các ô nhập liệu và nút gửi lên phía trên bàn phím"></p>

<p>Để form chạy mượt trên cả iOS lẫn Android, hãy xếp đúng bốn tầng bọc từ ngoài vào trong như sau:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · SafeAreaView</span><span class="lz-v">Nhập từ <code>react-native-safe-area-context</code> (đặt trong <code>SafeAreaProvider</code>) để đẩy nội dung tránh tai thỏ / Dynamic Island, thanh vuốt home trên iOS và thanh hệ thống trên Android một cách gọn gàng.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · KeyboardAvoidingView</span><span class="lz-v">Lắng nghe chiều cao bàn phím ảo rồi tự cộng đệm hoặc co chiều cao vùng chứa lên trên qua <code>behavior</code> và <code>keyboardVerticalOffset</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · TouchableWithoutFeedback (tuỳ chọn)</span><span class="lz-v">Bắt cú chạm khoảng trống để gọi <code>Keyboard.dismiss</code> (kèm <code>accessible={false}</code>). Với form dài cần cuộn, nhiều app bỏ vỏ bọc này và dùng thẳng <code>keyboardDismissMode="on-drag"</code> trên <code>ScrollView</code> để không cản thao tác cuộn.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · ScrollView</span><span class="lz-v">Cho phép cuộn mượt những form dài phía trên bàn phím, bật <code>keyboardShouldPersistTaps="handled"</code> (Lưu 1 chạm) và <code>keyboardDismissMode="on-drag"</code> (hạ phím khi kéo cuộn).</span></div>
</div>

<p>Đây là bộ khung chuẩn bạn có thể bê thẳng vào bất kỳ màn hình form nào trong bài tập hay đề thi PE:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Khung bọc form chống bàn phím che cho cả iOS và Android</span>
<span class="tok-comment">// import { SafeAreaProvider, SafeAreaView } from &#39;react-native-safe-area-context&#39;;</span>
&lt;SafeAreaProvider&gt;
  &lt;SafeAreaView style&#61;{{ flex: 1 }}&gt;
    &lt;KeyboardAvoidingView
      style&#61;{{ flex: 1 }}
      behavior={Platform.OS === &#39;ios&#39; ? &#39;padding&#39; : &#39;height&#39;}
      keyboardVerticalOffset={Platform.OS === &#39;ios&#39; ? 88 : 0}
    &gt;
      &lt;TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}&gt;
        &lt;ScrollView
          contentContainerStyle&#61;{{ padding: 16, gap: 12 }}
          keyboardShouldPersistTaps=&quot;handled&quot;
          keyboardDismissMode=&quot;on-drag&quot;
        &gt;
          <span class="tok-comment">{/* Các ô nhập liệu + nút Pressable Lưu */}</span>
        &lt;/ScrollView&gt;
      &lt;/TouchableWithoutFeedback&gt;
    &lt;/KeyboardAvoidingView&gt;
  &lt;/SafeAreaView&gt;
&lt;/SafeAreaProvider&gt;</code></pre>

<div class="callout warn"><p><strong>Tránh cảnh báo deprecated của <code>SafeAreaView</code> trên các bản React Native mới (khoảng 0.81+):</strong> Component <code>SafeAreaView</code> nhập từ lõi <code>&#39;react-native&#39;</code> đã bị đánh dấu deprecated ở các bản RN gần đây (và vốn chỉ hỗ trợ iOS), nên template <code>create-expo-app@latest</code> sẽ in cảnh báo nếu bạn nhập từ <code>&#39;react-native&#39;</code>. Hãy dùng <code>SafeAreaProvider</code> + <code>SafeAreaView</code> từ <code>&#39;react-native-safe-area-context&#39;</code> — hãy mở <code>package.json</code> trong dự án của bạn để kiểm phiên bản <code>react-native</code> và xem <code>react-native-safe-area-context</code> đã có sẵn chưa (nếu chưa, chạy <code>npx expo install react-native-safe-area-context</code>). Nếu gặp cảnh báo deprecated ở code mẫu cũ, chỉ cần đổi import sang <code>&#39;react-native-safe-area-context&#39;</code> là hết.</p></div>

<p>Vì sao từng dòng trong khung trên đều có lý do riêng?</p>
<ul>
<li><strong><code>behavior={Platform.OS === &#39;ios&#39; ? &#39;padding&#39; : &#39;height&#39;}</code>:</strong> iOS không tự co cửa sổ ứng dụng khi bàn phím bật lên, nên <code>&#39;padding&#39;</code> sẽ chèn đúng khoảng đệm đáy mượt mà. Trên Android, bản thân hệ điều hành thường đã co cửa sổ theo <code>android:windowSoftInputMode="adjustResize"</code> (trong <code>app.json</code> của Expo, mục <code>android.softwareKeyboardLayoutMode</code> chọn <code>"resize"</code> hoặc <code>"pan"</code>); nếu lại dùng <code>&#39;padding&#39;</code> trên Android rất dễ bị đệm hai lần tạo ra khoảng trắng thừa to tướng, nên dùng <code>&#39;height&#39;</code> (và luôn kiểm trên máy Android thật khớp cấu hình dự án). Muốn xem thêm cách xử lý khác biệt iOS/Android, xem <a href="/courses/react-native/learn?lessonSlug=rn-1-4-platform-khac-biet">khoá React Native &amp; Expo Bài 1.4</a>.</li>
<li><strong><code>keyboardVerticalOffset</code> (độ lệch dọc cho thanh tiêu đề):</strong> Khi form nằm trong màn hình Native Stack có thanh Header phía trên (như <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">Bài 2.3</a>), thanh Header chiếm một khoảng chiều cao ở đỉnh màn hình. Nếu thiếu <code>keyboardVerticalOffset</code> trên iOS (thường bằng chiều cao Header + thanh trạng thái, hoặc lấy động bằng hook <code>useHeaderHeight()</code> của <code>@react-navigation/elements</code>), ô nhập dưới cùng vẫn bị bàn phím che mất một nửa.</li>
<li><strong><code>keyboardShouldPersistTaps="handled"</code> trên <code>ScrollView</code>:</strong> Ở chế độ mặc định (<code>"never"</code>), khi bàn phím đang mở mà người dùng bấm nút <strong>Lưu</strong>, cú chạm đầu tiên CHỈ hạ bàn phím xuống và nuốt luôn <code>onPress</code>! Người dùng tưởng app bị đơ và phải bấm lần hai. Đặt <code>"handled"</code> báo cho <code>ScrollView</code>: nếu cú chạm trúng nút tương tác như <code>Pressable</code> thì chạy <code>onPress</code> ngay; còn nếu chạm khoảng trống thì hạ bàn phím.</li>
<li><strong><code>TouchableWithoutFeedback</code> vs. <code>keyboardDismissMode="on-drag"</code>:</strong> Bọc <code>TouchableWithoutFeedback</code> ngoài <code>ScrollView</code> giúp chạm nền trống để hạ bàn phím, nhưng trong thực tế lớp bọc ngoài này đôi khi cản thao tác cuộn hoặc chạm ở các bố cục lồng nhau. <strong>Cách thay thế:</strong> đặt <code>keyboardDismissMode="on-drag"</code> (hoặc <code>"interactive"</code> trên iOS, cho phép kéo bàn phím tụt xuống mượt theo ngón tay) ngay trên <code>ScrollView</code> — và đây là cách nhiều app thực tế dùng thay vì bọc <code>TouchableWithoutFeedback</code> ngoài <code>ScrollView</code> (chỉ giữ <code>TouchableWithoutFeedback</code> cho các màn hình ngắn không cuộn như thẻ đăng nhập 2 ô).</li>
<li><strong><code>Keyboard.dismiss()</code> và <code>Keyboard.addListener</code>:</strong> Ngoài thao tác chạm/kéo để hạ bàn phím, hãy gọi <code>Keyboard.dismiss()</code> ngay đầu hàm <code>handleSave()</code> để bàn phím hạ xuống gọn gàng trước khi hiện thông báo. Khi cần lắng nghe sự kiện bàn phím mở/đóng (ví dụ ẩn một thanh công cụ nổi), bạn đăng ký <code>const sub = Keyboard.addListener(&#39;keyboardDidShow&#39;, ...)</code> trong <code>useEffect</code> và nhớ gọi <code>sub.remove()</code> trong hàm dọn dẹp (cleanup).</li>
</ul>

<h3>4. Chuỗi, số, trim và giá trị rỗng: những lỗi form chết lặng</h3>
<p>Đây là quy tắc vàng giúp bạn tránh phân nửa lỗi form của người mới học mobile: <strong>luôn giữ giá trị của mọi ô <code>TextInput</code> ở kiểu <code>string</code> trong state khi người dùng đang gõ — kể cả ô nhập diện tích, giá tiền hay số lượng.</strong></p>
<p>Điều gì xảy ra nếu bạn cố lưu <code>areaSqm</code> bằng kiểu <code>number</code> trong state và ép <code>setArea(Number(text))</code> ở mỗi phím bấm? Thứ nhất, người dùng muốn gõ <code>12.5</code>, vừa gõ tới <code>12.</code> thì <code>Number("12.")</code> biến ngay thành <code>12</code> làm bay mất dấu chấm! Thứ hai, họ bấm xoá sạch ô để gõ lại, <code>Number("")</code> lập tức nhảy thành <code>0</code> khiến ô dính cứng số 0 không xoá nổi! Thứ ba, prop <code>value</code> của <code>TextInput</code> yêu cầu kiểu <code>string</code> — truyền thẳng kiểu <code>number</code> ở chế độ Sửa (<code>value={land.areaSqm}</code>) sẽ báo cảnh báo hoặc hiện ô trống tuỳ nền tảng.</p>

<p>Cách làm đúng: giữ dạng chuỗi trong bản nháp (draft), và chỉ ép sang số <strong>ở bước validate/submit</strong>. Nhưng ngay cả ở bước này, ép kiểu cẩu thả bằng <code>Number()</code> hay <code>parseFloat()</code> trong JavaScript vẫn đầy bẫy chết lặng! Hãy chạy thật <code>chay/mma301-d2-4-textinput-form/01-number-and-trim-traps.mjs</code> bằng Node.js để nhìn tận mắt <code>Number()</code> và <code>parseFloat()</code> sập bẫy ngay cạnh hàm thuần an toàn <code>parseDecimalInput()</code> và <code>trimCollapse()</code> của chúng ta:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d2-4-textinput-form/01-number-and-trim-traps.mjs</span>
import { parseDecimalInput, trimCollapse } from &#39;./landFormLogic.mjs&#39;;

const rawNumberSamples = [
  &#39;&#39;, &#39;   &#39;, &#39;120&#39;, &#39;125.5&#39;, &#39;125,5&#39;, &#39;120m2&#39;, &#39;1,200.5&#39;, &#39;-45&#39;, &#39;1e500&#39;, &#39;  88.25  &#39;,
];

console.log(&#39;=== 1. Naive JS coercion vs parseDecimalInput() ===&#39;);
for (const sample of rawNumberSamples) {
  const naiveNumber = Number(sample);
  const naiveFloat = parseFloat(sample);
  const safe = parseDecimalInput(sample);
  const safeStr = safe.ok ? &#96;OK(&#36;{safe.value})&#96; : &#96;ERR(&#36;{safe.reason})&#96;;
  console.log(
    &#96;input=&#36;{JSON.stringify(sample).padEnd(12)} | Number()=&#36;{String(naiveNumber).padEnd(9)} | parseFloat()=&#36;{String(naiveFloat).padEnd(9)} | safe=&#36;{safeStr}&#96;
  );
}</code></pre>
<div class="out">=== 1. Naive JS coercion vs parseDecimalInput() ===
input=""           | Number()=0         | parseFloat()=NaN       | safe=ERR(empty)
input="   "        | Number()=0         | parseFloat()=NaN       | safe=ERR(empty)
input="120"        | Number()=120       | parseFloat()=120       | safe=OK(120)
input="125.5"      | Number()=125.5     | parseFloat()=125.5     | safe=OK(125.5)
input="125,5"      | Number()=NaN       | parseFloat()=125       | safe=OK(125.5)
input="120m2"      | Number()=NaN       | parseFloat()=120       | safe=ERR(invalid-format)
input="1,200.5"    | Number()=NaN       | parseFloat()=1         | safe=ERR(mixed-separators)
input="-45"        | Number()=-45       | parseFloat()=-45       | safe=OK(-45)
input="1e500"      | Number()=Infinity  | parseFloat()=Infinity  | safe=ERR(invalid-format)
input="  88.25  "  | Number()=88.25     | parseFloat()=88.25     | safe=OK(88.25)

=== 2. String cleanup with trimCollapse() ===
"   Lo dat goc   Hoa Lac   " -&gt; "Lo dat goc Hoa Lac"
"&#92;t  " -&gt; ""
"Nha pho   2 mat tien" -&gt; "Nha pho 2 mat tien"</div>

<p>Đọc kỹ từng dòng kết quả chạy thật trên — mỗi dòng đều là một lỗi kinh điển ngoài đời thật:</p>
<ul>
<li><strong>Chuỗi rỗng và toàn dấu cách (<code>""</code>, <code>"   "</code>):</strong> <code>Number("   ")</code> trả về <code>0</code>! Nếu bạn chỉ kiểm <code>isNaN(Number(raw))</code>, người dùng gõ ba dấu cách sẽ lọt qua vòng kiểm tra và lưu thẳng số <code>0</code> vào cơ sở dữ liệu.</li>
<li><strong>Dấu phẩy thập phân trên điện thoại tiếng Việt (<code>"125,5"</code>):</strong> Rất nhiều điện thoại đặt ngôn ngữ tiếng Việt hiện phím dấu phẩy <code>,</code> thay vì dấu chấm <code>.</code> trên <code>decimal-pad</code>! <code>Number("125,5")</code> ra <code>NaN</code>, còn tệ hơn là <code>parseFloat("125,5")</code> lặng lẽ cắt cụt phần <code>,5</code> và lưu thành <code>125</code>! Hàm <code>parseDecimalInput()</code> của chúng ta đổi duy nhất một dấu phẩy không nhập nhằng thành dấu chấm để trả về <code>OK(125.5)</code>, đồng thời từ chối chuỗi lẫn cả phẩy lẫn chấm như <code>"1,200.5"</code>.</li>
<li><strong>Ký tự rác ở đuôi (<code>"120m2"</code>):</strong> <code>parseFloat("120m2")</code> dừng lại ở chữ <code>m</code> rồi vui vẻ trả về <code>120</code>, che giấu việc người dùng gõ sai. Khớp biểu thức chính quy chặt <code>/^-?&#92;d+(&#92;.&#92;d+)?&#36;/</code> sẽ chặn đứng ngay lập tức.</li>
<li><strong>Tràn số thành <code>Infinity</code> (<code>"1e500"</code>):</strong> <code>typeof Infinity === &#39;number&#39;</code> là <code>true</code> và <code>isNaN(Infinity)</code> là <code>false</code>! Luôn kiểm tra bằng <code>Number.isFinite(num)</code>.</li>
<li><strong>Làm sạch chuỗi bằng <code>trimCollapse()</code>:</strong> Gọi <code>.trim()</code> cắt bỏ khoảng trắng đầu/cuối (để <code>"   "</code> biến thành <code>""</code> và bị bắt là rỗng), đồng thời gộp nhiều dấu cách liên tiếp thành một dấu cách gọn gàng trước khi gửi lên MockAPI hay cơ sở dữ liệu.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên bọc <code>String(...)</code> khi đổ dữ liệu vào form Sửa (Edit), và kiểm rỗng bằng <code>if (!price)</code>.</strong> Khi mở một lô đất có sẵn để chỉnh sửa (<code>{ areaSqm: 120, priceBillion: 3.6 }</code>), truyền thẳng <code>areaSqm</code> vào <code>&lt;TextInput value={land.areaSqm} /&gt;</code> sẽ lỗi vì <code>120</code> là kiểu số chứ không phải chuỗi. Luôn đi qua một hàm khởi tạo như <code>createInitialLandDraft(existingLand)</code> để ép các trường số sang <code>String(...)</code>. Tương tự, không dùng <code>if (!value)</code> để kiểm ô số tuỳ chọn nếu số <code>0</code> có thể hợp lệ — hãy kiểm tường minh <code>trimmed === &#39;&#39;</code> trước khi ép kiểu!</p></div>

<h3>5. Dựng form Thêm/Sửa (khuôn đề PE Land Manager) và validate thủ công bằng hàm thuần</h3>
<p>Trong app di động thực tế — và đặc biệt là khuôn bài CRUD của đề PE <strong>Land Manager</strong> (quản lý danh sách lô đất gồm tiêu đề, quận/huyện, diện tích, giá tiền, số điện thoại chủ đất, ghi chú, rồi sau này gắn lên bản đồ ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d5-7-map-image-picker">Bài 5.7</a>) — bạn <strong>không bao giờ nhân đôi code</strong> thành hai màn hình <code>AddLandScreen</code> và <code>EditLandScreen</code> riêng biệt. Một màn hình form duy nhất đảm nhiệm gọn cả hai chế độ:</p>
<ul>
<li><strong>Chế độ Thêm (Add — khi <code>existingLand === null</code>):</strong> <code>createInitialLandDraft(null)</code> trả về các chuỗi rỗng; khi bấm Lưu, <code>applyLandFormSubmit</code> tạo bản ghi mới có ID mới và nối vào cuối mảng.</li>
<li><strong>Chế độ Sửa (Edit — khi <code>existingLand !== null</code>):</strong> <code>createInitialLandDraft(existingLand)</code> ép mọi trường số thành chuỗi để đổ sẵn lên các ô; khi bấm Lưu, <code>applyLandFormSubmit</code> trả về một mảng mới chỉ thay đúng phần tử có <code>editingId</code> theo cách bất biến (immutable — không sửa trực tiếp mảng cũ!).</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khởi tạo nháp (Add/Edit)</span><span class="lz-d"><code>createInitialLandDraft(land)</code> bảo đảm mọi ô <code>TextInput</code> khởi đầu là <code>string</code> an toàn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Làm sạch &amp; ép kiểu</span><span class="lz-d"><code>trimCollapse()</code> gọt khoảng trắng; <code>parseDecimalInput()</code> ép diện tích và giá sang số an toàn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm tra toàn form</span><span class="lz-d"><code>validateLandForm(draft)</code> gom hết lỗi vào đối tượng <code>errors</code> chỉ trong một lượt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Rẽ nhánh theo isValid</span><span class="lz-d">Sai: bật viền đỏ và câu báo lỗi dưới từng ô. Đúng: gọi <code>applyLandFormSubmit()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Cập nhật bất biến</span><span class="lz-d">Trả mảng <code>records</code> mới (thêm hoặc cập nhật tại chỗ) sẵn sàng lưu vào state, AsyncStorage hoặc API.</span></div>
</div>

<p>Vì toàn bộ logic kiểm tra và thêm/sửa được tách thành <strong>hàm thuần</strong> (pure function — không nhập thư viện React Native) trong <code>chay/mma301-d2-4-textinput-form/landFormLogic.mjs</code>, ta có thể kiểm thử mọi tình huống biên trong tích tắc bằng Node.js (<code>02-land-form-validate-crud.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Hàm thuần kiểm tra hợp lệ form Land Manager (chay/mma301-d2-4-textinput-form/landFormLogic.mjs)</span>
export function validateLandForm(draft) {
  const errors = {};

  const title = trimCollapse(draft?.title);
  if (!title) errors.title = &#39;Please enter a parcel title.&#39;;
  else if (title.length &lt; 3 || title.length &gt; 80) {
    errors.title = &#39;Title must be between 3 and 80 characters.&#39;;
  }

  const district = trimCollapse(draft?.district);
  if (!district) errors.district = &#39;Please enter a district or ward.&#39;;
  else if (district.length &lt; 2 || district.length &gt; 50) {
    errors.district = &#39;District must be between 2 and 50 characters.&#39;;
  }

  const areaParsed = parseDecimalInput(draft?.areaSqm ?? &#39;&#39;);
  if (!areaParsed.ok) {
    errors.areaSqm = areaParsed.reason === &#39;empty&#39;
      ? &#39;Please enter the land area (m2).&#39;
      : &#39;Area must be a valid number (e.g. 120 or 125.5).&#39;;
  } else if (areaParsed.value &lt;= 0 || areaParsed.value &gt; 100000) {
    errors.areaSqm = &#39;Area must be greater than 0 and at most 100,000 m2.&#39;;
  }

  const priceParsed = parseDecimalInput(draft?.priceBillion ?? &#39;&#39;);
  if (!priceParsed.ok) {
    errors.priceBillion = priceParsed.reason === &#39;empty&#39;
      ? &#39;Please enter the asking price (billion VND).&#39;
      : &#39;Price must be a valid number (e.g. 3.5).&#39;;
  } else if (priceParsed.value &lt;= 0 || priceParsed.value &gt; 5000) {
    errors.priceBillion = &#39;Price must be greater than 0 and at most 5,000 billion VND.&#39;;
  }

  const compactPhone = String(draft?.ownerPhone ?? &#39;&#39;).trim().replace(/[&#92;s.-]/g, &#39;&#39;);
  if (!compactPhone) errors.ownerPhone = &#39;Please enter the owner phone number.&#39;;
  else if (!/^0&#92;d{9}&#36;/.test(compactPhone)) {
    errors.ownerPhone = &#39;Phone number must have 10 digits starting with 0.&#39;;
  }

  const note = trimCollapse(draft?.note);
  if (note.length &gt; 200) errors.note = &#39;Note cannot exceed 200 characters.&#39;;

  const isValid = Object.keys(errors).length === 0;
  return {
    isValid,
    errors,
    cleaned: isValid
      ? { title, district, areaSqm: areaParsed.value, priceBillion: priceParsed.value, ownerPhone: compactPhone, note }
      : null,
  };
}</code></pre>
<div class="out">=== Scenario 1: Blank / whitespace-only submit ===
isValid: false
  error.title: Please enter a parcel title.
  error.district: Please enter a district or ward.
  error.areaSqm: Please enter the land area (m2).
  error.priceBillion: Please enter the asking price (billion VND).
  error.ownerPhone: Please enter the owner phone number.

=== Scenario 2: Dirty values (bad unit, negative price, short phone) ===
isValid: false
  error.title: Title must be between 3 and 80 characters.
  error.areaSqm: Area must be a valid number (e.g. 120 or 125.5).
  error.priceBillion: Price must be greater than 0 and at most 5,000 billion VND.
  error.ownerPhone: Phone number must have 10 digits starting with 0.

=== Scenario 3: Add mode (valid with extra spaces &amp; comma decimal) ===
ok: true | mode: add | total: 2
created: {"id":"land-2","title":"Lo B2 Ven Ho Tan Xa","district":"Thach That","areaSqm":145.5,"priceBillion":4.25,"ownerPhone":"0988111222","note":"So do chinh chu"}

=== Scenario 4: Edit mode (pre-fill string draft -&gt; update price &amp; area) ===
draft types -&gt; areaSqm: string | priceBillion: string
ok: true | mode: edit | total: 2
updated: {"id":"land-1","title":"Lo A1 Khu Cong Nghe Cao","district":"Thach That","areaSqm":125,"priceBillion":3.95,"ownerPhone":"0912345678","note":"Da cap nhat gia moi"}</div>

<p>Nhìn Scenario 3 và Scenario 4: khoảng trắng thừa quanh <code>"  Lo B2   Ven Ho Tan Xa  "</code> được gọt sạch, dấu phẩy thập phân kiểu Việt <code>" 145,5 "</code> và <code>"4,25"</code> đổi gọn thành số JS <code>145.5</code> và <code>4.25</code>, khoảng trắng trong số điện thoại <code>"0988 111 222"</code> gom gọn thành <code>"0988111222"</code>, và chế độ Edit chứng minh <code>draft.areaSqm</code> lẫn <code>draft.priceBillion</code> đều khởi tạo bằng kiểu <code>string</code> rồi cập nhật đúng <code>land-1</code> mà không sinh bản sao trùng!</p>

<div class="callout danger"><p><strong>Góc kẻ xấu — vì sao kiểm tra ở app di động KHÔNG BAO GIỜ thay thế được kiểm tra ở backend:</strong> Mọi dòng code React Native đều chạy trên điện thoại do người dùng (hoặc kẻ xấu) nắm quyền kiểm soát. Kẻ xấu chẳng cần đụng vào <code>TextInput</code> của bạn: họ chỉ cần bắt gói tin mạng hoặc đọc địa chỉ API rồi dùng <code>curl</code> gửi thẳng yêu cầu HTTP <code>POST</code> mang <code>priceBillion: -1000</code>, <code>title: ""</code>, hoặc chuỗi dài hàng chục megabyte — bỏ qua sạch <code>maxLength</code> lẫn <code>validateLandForm()</code>! Vì vậy: (1) validate ở client là để tạo trải nghiệm phản hồi nhanh, dễ dùng; (2) <strong>luôn luôn</strong> validate lại toàn bộ dữ liệu trên server Node.js/Express (<a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a>) trước khi ghi vào cơ sở dữ liệu. Ngoài ra, ở màn hình mật khẩu: luôn ghép <code>secureTextEntry</code> với <code>autoCorrect={false}</code> và <code>autoCapitalize="none"</code>, tuyệt đối không bỏ quên <code>console.log(password)</code> khi phát hành, và không lưu mật khẩu hay token đăng nhập vào <code>AsyncStorage</code> không mã hoá (sẽ học kỹ ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d4-3-asyncstorage">Bài 4.3</a>).</p></div>

<div class="callout warn"><p><strong>Khi nào validate thủ công bắt đầu cồng kềnh (mở đường sang Bài 2.5):</strong> Với form 2–6 ô, giữ một state nháp cùng hàm thuần như <code>validateLandForm</code> là siêu nhanh, không cần cài thêm gói và cực hợp cho đề thi PE 85 phút. Nhưng khi màn hình phình lên 10–15 ô, cần theo dõi trạng thái <code>touched</code> (chỉ báo lỗi sau khi người dùng rời khỏi ô), kiểm tra chéo kiểu "nhập lại mật khẩu khớp mật khẩu", và trạng thái gửi bất đồng bộ, việc tự viết tay sẽ rất dài dòng — đó chính là lý do <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">Bài 2.5 (Buổi 17)</a> giới thiệu <strong>Formik + Yup</strong>.</p></div>

<h3>6. Sự kiện cảm ứng (touch) đi sâu: onPress, onLongPress và Pressable với trạng thái pressed</h3>
<p>Trên điện thoại không có trạng thái rê chuột (hover). Khi người dùng chạm vào một nút mà giao diện đứng im không đổi màu hay nhún nhẹ, họ sẽ tưởng app bị treo và bấm tiếp ba lần nữa (gây ra ba yêu cầu POST trùng nhau!). React Native cung cấp <code>Pressable</code> — thành phần bắt chạm hiện đại được tạo ra để thay thế dần nhóm <code>Touchable*</code> cũ:</p>

<table>
<thead>
<tr><th>Component</th><th>Phản hồi hình ảnh khi chạm</th><th>Nền tảng</th><th>Khi nào dùng / Lưu ý đi thi</th></tr>
</thead>
<tbody>
<tr><td><code>Pressable</code></td><td>Toàn quyền tuỳ biến qua <code>style={({ pressed }) =&gt; ...}</code> và nội dung con <code>({ pressed }) =&gt; ...</code></td><td>iOS &amp; Android</td><td><strong>Lựa chọn mặc định cho mọi code mới.</strong> Hỗ trợ <code>onPress</code>, <code>onLongPress</code>, <code>onPressIn</code>, <code>onPressOut</code>, <code>hitSlop</code>, <code>delayLongPress</code>, <code>android_ripple</code>.</td></tr>
<tr><td><code>Button</code></td><td>Nút cố định của hệ điều hành (<code>title</code>, <code>onPress</code>, <code>color</code>)</td><td>iOS &amp; Android</td><td>Chỉ để thử nhanh; không chỉnh được bo góc, icon hay component con. (Đề FE hay hỏi prop <code>title</code> và <code>onPress</code>.)</td></tr>
<tr><td><code>TouchableOpacity</code></td><td>Làm mờ (giảm độ đục) khi nhấn giữ</td><td>iOS &amp; Android</td><td>Vẫn hay gặp ở tài liệu cũ và code mẫu PE; thay gọn bằng <code>Pressable</code> với <code>pressed &amp;&amp; { opacity: 0.7 }</code>.</td></tr>
<tr><td><code>TouchableHighlight</code></td><td>Hiện màu nền <code>underlayColor</code> phía dưới</td><td>iOS &amp; Android</td><td>Chỉ nhận đúng 1 phần tử con; hay xuất hiện trong đề FE MMA301 ("xử lý tương tác chạm có phản hồi trực quan").</td></tr>
<tr><td><code>TouchableNativeFeedback</code></td><td>Hiệu ứng gợn sóng Material của Android</td><td><strong>Chỉ Android</strong></td><td><strong>Câu tủ đề FE!</strong> Gây lỗi trên iOS nếu không kiểm tra nền tảng; app mới dùng prop <code>android_ripple</code> của <code>Pressable</code> thay thế.</td></tr>
<tr><td><code>TouchableWithoutFeedback</code></td><td>Không có phản hồi hình ảnh</td><td>iOS &amp; Android</td><td>Chỉ dùng cho vỏ bọc vô hình như chạm nền trống gọi <code>Keyboard.dismiss</code>; đừng bao giờ dùng làm nút bấm thật.</td></tr>
</tbody>
</table>

<p>Bốn chi tiết nhỏ tạo nên khác biệt giữa một nút bấm thô sơ với nút bấm mượt chuẩn app thương mại:</p>
<ul>
<li><strong>Trạng thái <code>pressed</code> (đang nhấn) động:</strong> <code>Pressable</code> cho phép truyền một <em>hàm</em> vào cả <code>style</code> lẫn phần tử con: <code>style={({ pressed }) =&gt; [styles.btn, pressed &amp;&amp; styles.btnPressed]}</code>. Bạn có thể làm đậm màu nền, thu nhỏ nhẹ (<code>transform: [{ scale: 0.98 }]</code>) hoặc đổi luôn chữ trên nút trong lúc ngón tay đang giữ.</li>
<li><strong><code>onLongPress</code> (nhấn giữ lâu) + <code>delayLongPress</code>:</strong> Rất hợp cho thao tác dễ bấm nhầm như "Nhấn giữ để xoá trắng form" hoặc "Nhấn giữ thẻ để xoá/sao chép". Điểm cực quan trọng: một khi người dùng giữ đủ lâu để kích hoạt <code>onLongPress</code> (mặc định 500ms, chỉnh được bằng <code>delayLongPress={600}</code>), React Native sẽ <strong>không</strong> chạy thêm <code>onPress</code> khi họ nhấc tay lên!</li>
<li><strong><code>hitSlop</code> (mở rộng vùng chạm vô hình) cho ngón cái:</strong> Các nút icon nhỏ (như trái tim 22px hay chữ Hiện/Ẩn mật khẩu) rất dễ bấm hụt khi đi xe. Thêm <code>hitSlop={8}</code> (hoặc <code>{ top: 10, bottom: 10, left: 10, right: 10 }</code>) mở rộng vùng nhận chạm xung quanh nút mà không làm vỡ bố cục, giúp vùng chạm đạt chuẩn thoải mái khoảng 44–48dp.</li>
<li><strong><code>disabled={isSubmitting}</code> chống gửi trùng (double-submit):</strong> Luôn khoá nút Lưu trong lúc đang gửi yêu cầu <strong>bất đồng bộ</strong> (như <code>await fetch(...)</code> tới MockAPI hay backend) và mở lại <code>setIsSubmitting(false)</code> trong khối <code>finally</code> để người dùng sốt ruột bấm hai cái liên tiếp không tạo ra hai lô đất y hệt nhau hay trừ tiền hai lần (xem thêm <a href="/courses/react/learn?lessonSlug=rx-3-3-loi">khoá React Bài 3.3</a>). Lưu ý: nếu gọi <code>setIsSubmitting(true)</code> rồi <code>setIsSubmitting(false)</code> đồng bộ trong cùng một hàm, React sẽ gộp (batch) hai cập nhật nên trạng thái <code>true</code> không bao giờ được vẽ ra màn hình — vì vậy ở <code>LandFormScreen</code> (Mục 7), <code>handleSave</code> được viết dạng <code>async</code> với một độ trễ giả <code>await</code> trong <code>try ... finally</code> để bạn thực sự thấy chữ <code>Saving...</code> và kiểm được cơ chế khoá bấm đúp trên Expo Go.</li>
</ul>

<p>Hãy chạy một <strong>mô phỏng state machine</strong> thuần JavaScript cho cả chuỗi chuyển tiêu điểm lẫn vòng đời sự kiện chạm <code>Pressable</code> bằng Node.js (<code>chay/mma301-d2-4-textinput-form/03-focus-chain-and-pressable.mjs</code>). Lưu ý Phần A là mô phỏng máy trạng thái (không phải hành vi runtime React Native thật): nó minh hoạ luồng <strong>Android; trên iOS không có phím Next ở bàn phím số</strong> (<code>decimal-pad</code>, <code>phone-pad</code>), đồng thời cho thấy ở ô <code>note</code> có <code>multiline</code> thì phím Return chèn xuống dòng thay vì gửi form, nên bước cuối gửi bằng cách <strong>bấm nút Add parcel</strong>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d2-4-textinput-form/03-focus-chain-and-pressable.mjs</span>
<span class="tok-comment">// Phần A: Mô phỏng state machine thuần JS (luồng Android; iOS không có phím Next ở bàn phím số)</span>
import { createFocusChain, simulatePressableInteraction } from &#39;./landFormLogic.mjs&#39;;

const landFields = [
  { name: &#39;title&#39;, keyboardType: &#39;default&#39;, returnKeyType: &#39;next&#39; },
  { name: &#39;district&#39;, keyboardType: &#39;default&#39;, returnKeyType: &#39;next&#39; },
  { name: &#39;areaSqm&#39;, keyboardType: &#39;decimal-pad&#39;, returnKeyType: &#39;next&#39; },
  { name: &#39;priceBillion&#39;, keyboardType: &#39;decimal-pad&#39;, returnKeyType: &#39;next&#39; },
  { name: &#39;ownerPhone&#39;, keyboardType: &#39;phone-pad&#39;, returnKeyType: &#39;next&#39; },
  { name: &#39;note&#39;, keyboardType: &#39;default&#39;, multiline: true },
];

const chain = createFocusChain(landFields);
<span class="tok-comment">// Lần lượt chạy: chạm ô đầu -&gt; Next (Android) -&gt; chạm ra ngoài -&gt; xuống dòng ô multiline -&gt; bấm nút Add parcel</span>
const touchCases = [
  { label: &#39;Short tap (120ms)&#39;, cfg: { holdMs: 120, delayLongPressMs: 500, releasedInside: true } },
  { label: &#39;Long press (650ms)&#39;, cfg: { holdMs: 650, delayLongPressMs: 500, releasedInside: true } },
  { label: &#39;Finger dragged out&#39;, cfg: { holdMs: 180, delayLongPressMs: 500, releasedInside: false } },
  { label: &#39;Double-tap while disabled&#39;, cfg: { disabled: true, holdMs: 90 } },
];
for (const tc of touchCases) {
  const out = simulatePressableInteraction(tc.cfg);
  console.log(&#96;&#36;{tc.label.padEnd(26)} | events=[&#36;{out.events.join(&#39; -&gt; &#39;)}] | action=&#36;{out.triggeredAction}&#96;);
}</code></pre>
<div class="out">=== Part A: Focus chain state-machine simulation (not real RN runtime) ===
Note: Android flow; on iOS, decimal-pad and phone-pad have no Next key.
1. Tap title: {"event":"focus","field":"title","keyboardType":"default","returnKeyType":"next","multiline":false,"keyboardVisible":true}
2. Press Next (title -&gt; district): {"event":"ref.focus()","from":"title","to":"district","nextKeyboardType":"default","nextReturnKeyType":"next","nextMultiline":false,"keyboardVisible":true}
3. Press Next (district -&gt; areaSqm): {"event":"ref.focus()","from":"district","to":"areaSqm","nextKeyboardType":"decimal-pad","nextReturnKeyType":"next","nextMultiline":false,"keyboardVisible":true}
4. Tap outside form: {"event":"Keyboard.dismiss()","blurred":"areaSqm","keyboardVisible":false}
5. Tap ownerPhone: {"event":"focus","field":"ownerPhone","keyboardType":"phone-pad","returnKeyType":"next","multiline":false,"keyboardVisible":true}
6. Press Next on Android (ownerPhone -&gt; note): {"event":"ref.focus()","from":"ownerPhone","to":"note","nextKeyboardType":"default","nextReturnKeyType":null,"nextMultiline":true,"keyboardVisible":true}
7. Press Return on multiline note: {"event":"insert-newline","field":"note","keyboardVisible":true}
8. Tap Add parcel button: {"event":"submit-and-dismiss","trigger":"Add parcel","blurred":"note","keyboardVisible":false}

=== Part B: Pressable touch lifecycle ===
Short tap (120ms)          | events=[onPressIn -&gt; onPressOut -&gt; onPress] | action=press
Long press (650ms)         | events=[onPressIn -&gt; onLongPress(650ms &gt;= 500ms) -&gt; onPressOut] | action=longPress
Finger dragged out         | events=[onPressIn -&gt; onPressOut -&gt; cancelled(finger-moved-out)] | action=null
Double-tap while disabled  | events=[blocked(disabled)] | action=null</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi thực thi hàm ngay lúc render (<code>onPress={handleSave()}</code>) thay vì truyền tên hàm.</strong> Viết thừa cặp ngoặc tròn <code>onPress={handleSave()}</code> khiến <code>handleSave</code> chạy NGAY mỗi lần component render (chưa ai bấm gì cả), rất dễ gây vòng lặp vô hạn hoặc hiện Alert tự bật lúc mới mở màn hình! Hãy luôn truyền tham chiếu hàm <code>onPress={handleSave}</code>, hoặc bọc bằng hàm mũi tên khi cần truyền tham số: <code>onPress={() =&gt; handleSwitchToEdit(item)}</code>.</p></div>

<h3>7. Chạy thử từng bước trên điện thoại (Expo Go): màn hình form Thêm/Sửa Land Manager hoàn chỉnh</h3>
<p>Vì máy soạn bài không cài React Native hay emulator, phần logic thuần đã chạy kiểm chứng bằng Node ở trên, còn màn hình giao diện di động đầy đủ được đặt tại <code>chay/mma301-d2-4-textinput-form/app/LandFormScreen.js</code>. Bạn hãy tự chạy trên máy tính và điện thoại của mình theo đúng 3 bước sau để tự tay cảm nhận bàn phím và thao tác chạm thật:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo dự án Expo trắng và bảo đảm đã cài react-native-safe-area-context</span>
<span class="tok-comment">#    (kiểm package.json — một số template Expo có sẵn; expo install chọn đúng bản khớp SDK)</span>
npx create-expo-app@latest land-form-demo --template blank
cd land-form-demo
npx expo install react-native-safe-area-context

<span class="tok-comment"># 2. Chép tệp hàm thuần đổi tên thành landFormLogic.js và LandFormScreen.js thành App.js</span>
<span class="tok-comment">#    chay/mma301-d2-4-textinput-form/landFormLogic.mjs     -&gt; ./landFormLogic.js</span>
<span class="tok-comment">#    chay/mma301-d2-4-textinput-form/app/LandFormScreen.js -&gt; ./App.js</span>

<span class="tok-comment"># 3. Khởi động Metro rồi quét mã QR bằng Expo Go trên điện thoại (hoặc bấm a / i cho emulator)</span>
npx expo start</code></pre>

<p>Dưới đây là trọn vẹn mã <code>chay/mma301-d2-4-textinput-form/app/LandFormScreen.js</code> gọi chính xác các hàm thuần (<code>createInitialLandDraft</code>, <code>validateLandForm</code>, <code>applyLandFormSubmit</code>) từ <code>./landFormLogic</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/mma301-d2-4-textinput-form/app/LandFormScreen.js (minh hoạ — chạy trên Expo Go)</span>
import React, { useRef, useState } from &#39;react&#39;;
import {
  Alert, Keyboard, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput,
  TouchableWithoutFeedback, View,
} from &#39;react-native&#39;;
import { SafeAreaProvider, SafeAreaView } from &#39;react-native-safe-area-context&#39;;
import {
  applyLandFormSubmit, createInitialLandDraft, validateLandForm,
} from &#39;./landFormLogic&#39;;

const INITIAL_PARCELS = [
  {
    id: &#39;land-1&#39;, title: &#39;Lo A1 Khu Cong Nghe Cao&#39;, district: &#39;Thach That&#39;,
    areaSqm: 120, priceBillion: 3.6, ownerPhone: &#39;0912345678&#39;, note: &#39;Duong rong 12m&#39;,
  },
];

export default function LandFormScreen({ route }) {
  const existingLand = route?.params?.land ?? null;
  const [parcels, setParcels] = useState(INITIAL_PARCELS);
  const [editingId, setEditingId] = useState(existingLand?.id ?? null);
  const [draft, setDraft] = useState(() =&gt; createInitialLandDraft(existingLand));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  <span class="tok-comment">// Ref nối ô (chuỗi phím Next Area -&gt; Price -&gt; Owner Phone chỉ chạy trên Android;</span>
  <span class="tok-comment">// trên iOS bàn phím số không có phím Next — chạm trực tiếp ô kế tiếp hoặc thêm InputAccessoryView)</span>
  const districtRef = useRef(null);
  const areaRef = useRef(null);
  const priceRef = useRef(null);
  const phoneRef = useRef(null);
  const noteRef = useRef(null);

  function updateField(field, value) {
    setDraft((prev) =&gt; ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) =&gt; { const next = { ...prev }; delete next[field]; return next; });
    }
  }

  async function handleSave() {
    if (isSubmitting) return;
    Keyboard.dismiss();
    const check = validateLandForm(draft);
    if (!check.isValid) { setErrors(check.errors); return; }

    setIsSubmitting(true);
    try {
      <span class="tok-comment">// Giả lập độ trễ mạng để trạng thái disabled={isSubmitting} và &quot;Saving...&quot; hiển thị thật;</span>
      <span class="tok-comment">// sang Chương 4, thay dòng này bằng fetch() POST/PUT thật tới MockAPI hoặc backend của bạn.</span>
      await new Promise((resolve) =&gt; setTimeout(resolve, 600));

      const result = applyLandFormSubmit(parcels, draft, editingId);
      if (!result.ok) { setErrors(result.errors); return; }

      setParcels(result.records);
      setErrors({});
      Alert.alert(
        result.mode === &#39;edit&#39; ? &#39;Updated&#39; : &#39;Created&#39;,
        &#96;&#36;{result.record.title} — &#36;{result.record.areaSqm} m2 (&#36;{result.record.priceBillion} ty)&#96;
      );
      if (result.mode === &#39;add&#39;) setDraft(createInitialLandDraft(null));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSwitchToEdit(item) {
    setEditingId(item.id);
    setDraft(createInitialLandDraft(item));
    setErrors({});
  }

  function handleLongPressReset() {
    Keyboard.dismiss();
    Alert.alert(&#39;Reset form?&#39;, &#39;Clear all typed values and switch back to Add mode?&#39;, [
      { text: &#39;Cancel&#39;, style: &#39;cancel&#39; },
      {
        text: &#39;Reset&#39;, style: &#39;destructive&#39;,
        onPress: () =&gt; { setEditingId(null); setDraft(createInitialLandDraft(null)); setErrors({}); },
      },
    ]);
  }

  return (
    &lt;SafeAreaProvider&gt;
      &lt;SafeAreaView style&#61;{styles.safe}&gt;
        &lt;KeyboardAvoidingView
          style&#61;{styles.flex}
          behavior={Platform.OS === &#39;ios&#39; ? &#39;padding&#39; : &#39;height&#39;}
          keyboardVerticalOffset={Platform.OS === &#39;ios&#39; ? 88 : 0}
        &gt;
          &lt;TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}&gt;
            &lt;ScrollView
              contentContainerStyle&#61;{styles.content}
              keyboardShouldPersistTaps=&quot;handled&quot;
              keyboardDismissMode=&quot;on-drag&quot;
            &gt;
              &lt;Text style&#61;{styles.heading}&gt;
                {editingId ? &#96;Edit Parcel (&#36;{editingId})&#96; : &#39;Add New Land Parcel&#39;}
              &lt;/Text&gt;

              &lt;View style&#61;{styles.fieldGroup}&gt;
                &lt;Text style&#61;{styles.label}&gt;Parcel Title *&lt;/Text&gt;
                &lt;TextInput
                  value={draft.title}
                  onChangeText={(text) =&gt; updateField(&#39;title&#39;, text)}
                  placeholder=&quot;e.g. Lo B2 Ven Ho Tan Xa&quot;
                  placeholderTextColor=&quot;#94a3b8&quot;
                  autoCapitalize=&quot;words&quot;
                  returnKeyType=&quot;next&quot;
                  submitBehavior=&quot;submit&quot;
                  onSubmitEditing={() =&gt; districtRef.current?.focus()}
                  style&#61;{[styles.input, errors.title &amp;&amp; styles.inputError]}
                /&gt;
                {errors.title ? &lt;Text style&#61;{styles.errText}&gt;{errors.title}&lt;/Text&gt; : null}
              &lt;/View&gt;

              &lt;View style&#61;{styles.fieldGroup}&gt;
                &lt;Text style&#61;{styles.label}&gt;District / Ward *&lt;/Text&gt;
                &lt;TextInput
                  ref={districtRef}
                  value={draft.district}
                  onChangeText={(text) =&gt; updateField(&#39;district&#39;, text)}
                  placeholder=&quot;e.g. Thach That&quot;
                  placeholderTextColor=&quot;#94a3b8&quot;
                  autoCapitalize=&quot;words&quot;
                  returnKeyType=&quot;next&quot;
                  submitBehavior=&quot;submit&quot;
                  onSubmitEditing={() =&gt; areaRef.current?.focus()}
                  style&#61;{[styles.input, errors.district &amp;&amp; styles.inputError]}
                /&gt;
                {errors.district ? &lt;Text style&#61;{styles.errText}&gt;{errors.district}&lt;/Text&gt; : null}
              &lt;/View&gt;

              <span class="tok-comment">{/* Chuỗi Next Area -&gt; Price -&gt; Owner Phone chỉ chạy trên Android; trên iOS chạm trực tiếp hoặc thêm InputAccessoryView */}</span>
              &lt;View style&#61;{styles.row}&gt;
                &lt;View style&#61;{[styles.fieldGroup, styles.flex]}&gt;
                  &lt;Text style&#61;{styles.label}&gt;Area (m2) *&lt;/Text&gt;
                  &lt;TextInput
                    ref={areaRef}
                    value={draft.areaSqm}
                    onChangeText={(text) =&gt; updateField(&#39;areaSqm&#39;, text)}
                    placeholder=&quot;125.5&quot;
                    placeholderTextColor=&quot;#94a3b8&quot;
                    keyboardType=&quot;decimal-pad&quot;
                    returnKeyType=&quot;next&quot;
                    submitBehavior=&quot;submit&quot;
                    onSubmitEditing={() =&gt; priceRef.current?.focus()}
                    style&#61;{[styles.input, errors.areaSqm &amp;&amp; styles.inputError]}
                  /&gt;
                  {errors.areaSqm ? &lt;Text style&#61;{styles.errText}&gt;{errors.areaSqm}&lt;/Text&gt; : null}
                &lt;/View&gt;

                &lt;View style&#61;{[styles.fieldGroup, styles.flex]}&gt;
                  &lt;Text style&#61;{styles.label}&gt;Price (Billion VND) *&lt;/Text&gt;
                  &lt;TextInput
                    ref={priceRef}
                    value={draft.priceBillion}
                    onChangeText={(text) =&gt; updateField(&#39;priceBillion&#39;, text)}
                    placeholder=&quot;4.25&quot;
                    placeholderTextColor=&quot;#94a3b8&quot;
                    keyboardType=&quot;decimal-pad&quot;
                    returnKeyType=&quot;next&quot;
                    submitBehavior=&quot;submit&quot;
                    onSubmitEditing={() =&gt; phoneRef.current?.focus()}
                    style&#61;{[styles.input, errors.priceBillion &amp;&amp; styles.inputError]}
                  /&gt;
                  {errors.priceBillion ? &lt;Text style&#61;{styles.errText}&gt;{errors.priceBillion}&lt;/Text&gt; : null}
                &lt;/View&gt;
              &lt;/View&gt;

              &lt;View style&#61;{styles.fieldGroup}&gt;
                &lt;Text style&#61;{styles.label}&gt;Owner Phone *&lt;/Text&gt;
                &lt;TextInput
                  ref={phoneRef}
                  value={draft.ownerPhone}
                  onChangeText={(text) =&gt; updateField(&#39;ownerPhone&#39;, text)}
                  placeholder=&quot;0912 345 678&quot;
                  placeholderTextColor=&quot;#94a3b8&quot;
                  keyboardType=&quot;phone-pad&quot;
                  returnKeyType=&quot;next&quot;
                  submitBehavior=&quot;submit&quot;
                  onSubmitEditing={() =&gt; noteRef.current?.focus()}
                  style&#61;{[styles.input, errors.ownerPhone &amp;&amp; styles.inputError]}
                /&gt;
                {errors.ownerPhone ? &lt;Text style&#61;{styles.errText}&gt;{errors.ownerPhone}&lt;/Text&gt; : null}
              &lt;/View&gt;

              &lt;View style&#61;{styles.fieldGroup}&gt;
                &lt;Text style&#61;{styles.label}&gt;Note (optional)&lt;/Text&gt;
                &lt;TextInput
                  ref={noteRef}
                  value={draft.note}
                  onChangeText={(text) =&gt; updateField(&#39;note&#39;, text)}
                  placeholder=&quot;Road width, legal status...&quot;
                  placeholderTextColor=&quot;#94a3b8&quot;
                  multiline
                  numberOfLines={3}
                  maxLength={200}
                  textAlignVertical=&quot;top&quot;
                  style&#61;{[styles.input, styles.multiline, errors.note &amp;&amp; styles.inputError]}
                /&gt;
                {errors.note ? &lt;Text style&#61;{styles.errText}&gt;{errors.note}&lt;/Text&gt; : null}
              &lt;/View&gt;

              &lt;View style&#61;{styles.actions}&gt;
                &lt;Pressable
                  onPress={handleSave}
                  disabled={isSubmitting}
                  hitSlop={6}
                  style&#61;{({ pressed }) =&gt; [
                    styles.saveBtn,
                    pressed &amp;&amp; styles.saveBtnPressed,
                    isSubmitting &amp;&amp; styles.saveBtnDisabled,
                  ]}
                &gt;
                  {({ pressed }) =&gt; (
                    &lt;Text style&#61;{styles.saveBtnText}&gt;
                      {isSubmitting ? &#39;Saving...&#39; : pressed ? &#39;Release to save&#39; : editingId ? &#39;Save changes&#39; : &#39;Add parcel&#39;}
                    &lt;/Text&gt;
                  )}
                &lt;/Pressable&gt;

                &lt;Pressable
                  onPress={() =&gt; Alert.alert(&#39;Tip&#39;, &#39;Press and hold for 0.6s to reset the form safely.&#39;)}
                  onLongPress={handleLongPressReset}
                  delayLongPress={600}
                  style&#61;{({ pressed }) =&gt; [styles.resetBtn, pressed &amp;&amp; styles.resetBtnPressed]}
                &gt;
                  &lt;Text style&#61;{styles.resetBtnText}&gt;Hold to reset&lt;/Text&gt;
                &lt;/Pressable&gt;
              &lt;/View&gt;

              &lt;Text style&#61;{styles.listHeader}&gt;Saved Parcels ({parcels.length}) — tap to edit:&lt;/Text&gt;
              {parcels.map((item) =&gt; (
                &lt;Pressable
                  key={item.id}
                  onPress={() =&gt; handleSwitchToEdit(item)}
                  style&#61;{({ pressed }) =&gt; [styles.parcelCard, pressed &amp;&amp; styles.parcelCardPressed]}
                &gt;
                  &lt;Text style&#61;{styles.parcelTitle}&gt;{item.title}&lt;/Text&gt;
                  &lt;Text style&#61;{styles.parcelMeta}&gt;
                    {item.district} · {item.areaSqm} m2 · {item.priceBillion} ty · {item.ownerPhone}
                  &lt;/Text&gt;
                &lt;/Pressable&gt;
              ))}
            &lt;/ScrollView&gt;
          &lt;/TouchableWithoutFeedback&gt;
        &lt;/KeyboardAvoidingView&gt;
      &lt;/SafeAreaView&gt;
    &lt;/SafeAreaProvider&gt;
  );
}</code></pre>

<div class="callout warn"><p><strong>Lưu ý khác biệt khi kiểm trên iPhone so với Android:</strong> Trong đoạn mã trên, <strong>chuỗi <code>Area -&gt; Price -&gt; Owner Phone</code> bằng phím Next chỉ chạy trên Android</strong>, vì trên iOS các bàn phím <code>decimal-pad</code> và <code>phone-pad</code> không có phím Return/Next (như đã nêu ở Mục 2). Với iOS, bạn hãy thêm thanh <code>InputAccessoryView</code> có nút <strong>Next</strong> phía trên bàn phím, hoặc để người dùng chạm trực tiếp vào ô kế tiếp. Ngoài ra, ở ô <strong>Note</strong> có <code>multiline</code>, bấm phím Return sẽ chèn xuống dòng chứ không gửi form — người dùng bấm nút <strong>Add parcel</strong> / <strong>Save changes</strong> để lưu.</p></div>

<p>Khi Expo Go nạp xong màn hình trên điện thoại của bạn, đây là 4 vùng tương tác bạn sẽ thấy và tự tay kiểm chứng được ngay:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Viền đỏ &amp; dòng báo lỗi ngay dưới từng ô</div><div class="lz-nsub">Bấm ngay nút <strong>Add parcel</strong> lúc đang để trống: mọi ô bắt buộc bật viền đỏ và hiện câu nhắc ngay bên dưới; gõ ký tự đầu tiên vào ô nào thì lỗi của riêng ô đó tắt ngay lập tức.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bàn phím chuyên dụng &amp; chuỗi nhảy ô bằng ref (Android vs. iOS)</div><div class="lz-nsub">Gõ Title rồi bấm <strong>Next</strong> — con trỏ trượt thẳng sang District rồi Area mà bàn phím không đóng; ô Area và Price mở bàn phím thập phân, còn Owner Phone mở bàn phím số điện thoại. Chuỗi phím <strong>Next</strong> <code>Area -&gt; Price -&gt; Phone -&gt; Note</code> chạy trên <strong>Android</strong>; trên <strong>iOS</strong> bàn phím số không có phím Next, nên chạm trực tiếp vào ô kế tiếp (hoặc gắn thanh <code>InputAccessoryView</code> có nút Next).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đẩy form tránh bàn phím, Lưu 1 chạm &amp; kéo/chạm hạ phím</div><div class="lz-nsub">Chạm vào ô Note dưới cùng: <code>KeyboardAvoidingView</code> đẩy gọn lên khỏi bàn phím; kéo cuộn form hoặc chạm nền xám trống để hạ bàn phím, hoặc bấm thẳng <strong>Add parcel</strong> khi bàn phím đang mở để thấy nó lưu ngay ở lần chạm đầu tiên.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phản hồi Pressable, chống bấm đúp async, nhấn giữ Reset &amp; nạp chế độ Edit</div><div class="lz-nsub">Bấm <strong>Add parcel</strong> để cảm nhận hiệu ứng đổi màu/thu nhẹ và thấy nút tự khoá về <code>Saving...</code> trong ~0,6 giây (chặn bấm đúp); chạm nhanh <strong>Hold to reset</strong> chỉ hiện mẹo còn nhấn giữ 0,6 giây mới bật hộp xác nhận; chạm vào thẻ lô đất đã lưu ở đáy để nạp vào đúng form đó ở chế độ Sửa.</div></div></div>
</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Các prop của <code>TextInput</code>, khởi tạo state kiểm soát, component cảm ứng (nhất là component riêng Android/iOS) và hành vi bàn phím xuất hiện đều đặn trong Progress Test 1 lẫn Final Exam MMA301 (50 câu, cổng điểm ≥ 4). Thử giải ngay 5 câu trắc nghiệm tình huống mới hoàn toàn theo đúng phong cách đề thi:</p>

<ol>
<li><strong>Tính năng tích hợp sẵn của <code>TextInput</code>:</strong> Trong bốn mục sau, mục nào <em>không phải</em> tính năng có sẵn của component <code>TextInput</code> trong React Native — chữ gợi ý (placeholder), tự viết hoa (auto-capitalization), tự sửa chính tả (auto-correction), hay tự động kiểm tra hợp lệ dữ liệu (automatic data validation)?<br>
<strong>Đáp án:</strong> <em>Tự động kiểm tra hợp lệ dữ liệu (automatic data validation)</em>. <em>Vì sao:</em> <code>TextInput</code> có sẵn <code>placeholder</code>, <code>autoCapitalize</code> và <code>autoCorrect</code>, nhưng không bao giờ tự kiểm tra định dạng email, số dương hay độ dài số điện thoại — lập trình viên phải tự viết logic kiểm tra hoặc dùng Formik + Yup (Bài 2.5).</li>
<li><strong>Cú pháp <code>useState</code> và <code>onChangeText</code>:</strong> Bạn đã khai báo <code>const [city, setCity] = useState(&#39;&#39;);</code>. Cách gắn prop nào cập nhật đúng <code>city</code> mỗi khi người dùng gõ vào <code>TextInput</code> — (A) <code>onChangeText={text =&gt; setCity(text)}</code>, (B) <code>onChangeText=text =&gt; setCity(text)</code>, (C) <code>onChange={text =&gt; setCity(text)}</code>, hay (D) <code>onChangeText={setCity()}</code>?<br>
<strong>Đáp án:</strong> <strong>(A)</strong> (hoặc viết gọn <code>onChangeText={setCity}</code>). <em>Vì sao:</em> (B) thiếu cặp ngoặc nhọn JSX; (C) truyền đối tượng sự kiện native vào <code>setCity</code> thay vì chuỗi; (D) gọi ngay <code>setCity()</code> lúc render với giá trị <code>undefined</code>.</li>
<li><strong>Component chạm và bàn phím riêng theo nền tảng:</strong> Trong bốn cái tên <code>TouchableNativeFeedback</code>, <code>TouchableHighlight</code>, <code>InputAccessoryView</code> và <code>Pressable</code>, cái nào <strong>chỉ chạy trên Android</strong> và cái nào <strong>chỉ chạy trên iOS</strong>?<br>
<strong>Đáp án:</strong> <code>TouchableNativeFeedback</code> là <strong>Android-only</strong> (hiệu ứng gợn sóng Material); <code>InputAccessoryView</code> là <strong>iOS-only</strong> (thanh công cụ tuỳ biến gắn phía trên bàn phím iOS). Còn <code>TouchableHighlight</code> và <code>Pressable</code> chạy trên cả hai nền tảng.</li>
<li><strong>Lỗi phải bấm nút Lưu hai lần trong <code>ScrollView</code>:</strong> Một sinh viên đặt form và nút <code>Pressable</code> Gửi bên trong <code>ScrollView</code>. Khi bàn phím đang mở, chạm nút Gửi lần đầu chỉ hạ bàn phím mà không lưu; chạm lần hai mới lưu được. Prop nào của <code>ScrollView</code> sửa dứt điểm lỗi này?<br>
<strong>Đáp án:</strong> <code>keyboardShouldPersistTaps="handled"</code>. <em>Vì sao:</em> Mặc định (<code>"never"</code>), <code>ScrollView</code> chặn cú chạm đầu tiên ngoài ô <code>TextInput</code> chỉ để đóng bàn phím.</li>
<li><strong>Bẫy ép kiểu số chết lặng:</strong> Người dùng gõ ba dấu cách (<code>"   "</code>) vào ô <code>price</code> rồi bấm Lưu. Code chạy <code>const n = Number(price); if (isNaN(n)) return;</code>. Chuyện gì xảy ra?<br>
<strong>Đáp án:</strong> Kiểm tra bị <strong>lọt qua sai</strong> và app lưu luôn số <code>0</code>! <em>Vì sao:</em> Trong JavaScript, <code>Number("   ")</code> ép thành <code>0</code> và <code>isNaN(0)</code> ra <code>false</code>. Luôn gọi <code>.trim()</code> và chặn chuỗi rỗng trước khi ép sang số.</li>
</ol>

<div class="callout ok"><p><strong>Cách ăn điểm Practical Exam (PE) và Đồ án cuối môn:</strong> Xem các đề thật trong <a href="/exam?course=MMA301">Phòng thi MMA301</a> cùng hướng dẫn chiến thuật 85 phút ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-3-giai-de-pe">Bài 6.3</a>. Bên cạnh các đề dạng danh mục (lọc/sắp/yêu thích), đề PE kiểu CRUD như <strong>Land Manager</strong> và gần như mọi <strong>Project cuối khoá (20% tổng điểm)</strong> đều đòi form Thêm/Sửa, ô tìm kiếm và nút chạm chuẩn chỉ. Tách hàm validate ra tệp thuần giúp bạn chạy Node kiểm mọi ca biên trong vài giây trước khi lắp vào giao diện, không bao giờ mất điểm oan vì lưu tên toàn dấu cách, giá âm hay bàn phím che mất nút Lưu.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Thư viện điều khiển bàn phím chuyên dụng cho màn hình phức tạp:</strong> <code>KeyboardAvoidingView</code> có sẵn chạy ổn cho form thông thường, nhưng với màn hình thanh toán nhiều tầng hay khung chat cần mượt 60fps trên hàng chục dòng máy Android khác nhau, các đội ngũ thường chuyển sang thư viện chuyên biệt như <code>react-native-keyboard-controller</code> để đồng bộ từng khung hình với bàn phím native.</li>
<li><strong>Dùng chung luật kiểm tra giữa Mobile và Backend:</strong> Ở dự án dùng chung hệ sinh thái JavaScript/TypeScript (React Native + Node.js), công ty đặt luật validate (thường bằng schema Zod hoặc Yup) ở một gói dùng chung để app điện thoại và API server thống nhất từng giới hạn ký tự, khoảng giá và regex.</li>
<li><strong>Chuẩn khả năng tiếp cận (accessibility) &amp; vùng chạm:</strong> Mọi nút icon đều gắn <code>accessibilityRole="button"</code>, <code>accessibilityLabel</code> mô tả rõ ràng (ví dụ <code>"Hiện hoặc ẩn mật khẩu"</code>) và đủ đệm hoặc <code>hitSlop</code> đạt vùng chạm thoải mái cho cả người dùng thường lẫn người dùng trình đọc màn hình.</li>
<li><strong>Cảnh báo khi thoát form chưa lưu:</strong> Trên các màn hình Sửa quan trọng, app công ty theo dõi cờ <code>isDirty</code> (dữ liệu nháp đã khác dữ liệu gốc) để hiện hộp thoại <code>Alert</code> hỏi xác nhận nếu người dùng lỡ tay vuốt quay lại.</li>
</ul>

<div class="note-ct"><p><strong>Liên hệ thực tế (cuongthai.com vs app di động như CT Language):</strong> Trên web <code>cuongthai.com</code> (frontend Next.js + backend Node.js/Express/TypeScript), form được hưởng lợi từ bàn phím cứng và thẻ HTML5, nhưng tầng Express backend vẫn kiểm tra chặt từng trường trước khi Prisma ghi xuống PostgreSQL. Ở mảng di động (như app iOS CT Language), nguyên tắc "không bao giờ tin dữ liệu từ máy khách" giữ nguyên — cộng thêm đòi hỏi khắt khe hơn nhiều về tránh bàn phím che ô, kích thước nút chạm bằng một tay và phản hồi tức thì ở từng lần nhấn.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Vì sao các ô nhập số trên <code>TextInput</code> vẫn nên lưu bằng kiểu <code>string</code> trong state, và có những bẫy nào khi ép sang số?"</strong><br>
<em>Cách trả lời gọn:</em> Prop <code>value</code> của <code>TextInput</code> đòi chuỗi; ép sang số ở mỗi lần gõ làm mất dấu chấm khi đang gõ dở <code>"12."</code> và tự nhảy về <code>0</code> khi xoá trắng ô. Nên giữ chuỗi lúc nhập, đến khi validate/submit mới <code>.trim()</code>, chặn chuỗi rỗng (tránh bẫy <code>Number("   ") === 0</code>), chuẩn hoá dấu phẩy thập phân nếu hỗ trợ bàn phím Việt/Âu, khớp regex chặt (tránh <code>parseFloat("120m2") === 120</code>) và kiểm <code>Number.isFinite()</code>.</li>
<li><strong>"Tại sao nút Gửi nằm trong <code>ScrollView</code> hay bị lỗi phải bấm hai lần khi bàn phím đang mở, và làm sao chống bàn phím che ô trên cả iOS lẫn Android?"</strong><br>
<em>Cách trả lời gọn:</em> Thêm <code>keyboardShouldPersistTaps="handled"</code> lên <code>ScrollView</code> để cú chạm đầu tiên chạy thẳng <code>onPress</code> thay vì chỉ hạ bàn phím. Để chống bàn phím che ô, bọc bằng <code>KeyboardAvoidingView</code> với <code>behavior</code> theo nền tảng (<code>&#39;padding&#39;</code> trên iOS, <code>&#39;height&#39;</code> trên Android khớp với <code>windowSoftInputMode</code>) và truyền <code>keyboardVerticalOffset</code> bù chiều cao thanh Header.</li>
<li><strong>"Vì sao React Native khuyên dùng <code>Pressable</code> thay cho <code>TouchableOpacity</code>, và chuyện gì xảy ra khi một <code>Pressable</code> gắn cả <code>onPress</code> lẫn <code>onLongPress</code>?"</strong><br>
<em>Cách trả lời gọn:</em> <code>Pressable</code> là API hợp nhất hiện đại hỗ trợ hàm <code>style={({ pressed }) =&gt; ...}</code>, hàm render con, <code>hitSlop</code>, <code>pressRetentionOffset</code> và <code>android_ripple</code> ngay trong một component. Khi gắn cả <code>onPress</code> và <code>onLongPress</code>, nếu người dùng giữ đủ lâu qua mốc <code>delayLongPress</code> (mặc định 500ms), chỉ <code>onLongPress</code> chạy — <code>onPress</code> sẽ không chạy thêm khi nhấc tay ra.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy cả ba tệp demo Node thuần từ thư mục làm việc: <code>node chay/mma301-d2-4-textinput-form/01-number-and-trim-traps.mjs</code>, <code>02-land-form-validate-crud.mjs</code> và <code>03-focus-chain-and-pressable.mjs</code>. Quan sát cách <code>parseDecimalInput()</code> bắt trọn mọi bẫy ép kiểu và cách <code>applyLandFormSubmit()</code> xử lý gọn cả hai chế độ Add/Edit.</li>
<li>Tạo dự án Expo trắng (<code>npx create-expo-app@latest land-form-demo --template blank</code>), kiểm <code>package.json</code> và chạy <code>npx expo install react-native-safe-area-context</code> nếu cần, chép <code>landFormLogic.mjs</code> đổi tên thành <code>landFormLogic.js</code> cùng <code>app/LandFormScreen.js</code> làm <code>App.js</code>, rồi mở trên Expo Go ở điện thoại của bạn.</li>
<li>Tự tay kiểm bốn tình huống thật trên điện thoại: (a) bấm Lưu lúc ô trống để xem báo lỗi dưới từng ô; (b) nhập diện tích <code>135,5</code> (dùng dấu phẩy) và giá <code>4.8</code>; (c) bấm thẳng nút <strong>Add parcel</strong> khi bàn phím vẫn đang mở (xác nhận ăn ngay ở 1 lần chạm và chữ <code>Saving...</code> tạm khoá bấm đúp); (d) chạm vào thẻ lô đất vừa tạo ở cuối màn hình để nạp vào chế độ Sửa, đổi giá và lưu lại mà không sinh bản sao trùng.</li>
<li>Thêm một ô số tuỳ chọn mới — <code>frontageMeters</code> (mặt tiền tính bằng mét, ví dụ <code>&gt; 0</code> và <code>&lt;= 500</code>) — vào cả <code>landFormLogic.mjs</code> lẫn <code>LandFormScreen.js</code>, nối nó vào chuỗi <code>ref.focus()</code> (nhớ phím Next trên bàn phím số chỉ chạy trên Android còn iOS chạm trực tiếp hoặc dùng <code>InputAccessoryView</code>), rồi áp mẫu form này sang dự án xuyên suốt của bạn từ <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-9-lab">Lab 1</a> để sẵn sàng nâng cấp lên <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">Bài 2.5 (Formik &amp; Yup)</a> và <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-6-lab">Lab 2</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 script Node chạy sạch lỗi với <code>isValid: false</code> ở ca rỗng/bẩn và <code>ok: true | total: 2</code> sau cả Add lẫn Edit; trên Expo Go, form luôn nổi trên bàn phím, bấm Lưu ăn ngay từ chạm đầu tiên, nhận đúng số thập phân dùng dấu phẩy, và sửa được lô đất có sẵn không tạo trùng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Controlled input (ô nhập được kiểm soát)</span><span class="v">Ô <code>TextInput</code> có chữ hiển thị lấy trực tiếp từ state React (<code>value</code>) và cập nhật qua <code>onChangeText</code>.</span></div>
<div class="kv"><span class="k">onChangeText (sự kiện đổi chữ)</span><span class="v">Callback của <code>TextInput</code> nhận thẳng chuỗi <code>string</code> mới nhất mỗi khi nội dung ô thay đổi.</span></div>
<div class="kv"><span class="k">keyboardType (loại bàn phím ảo)</span><span class="v">Prop chọn bố cục bàn phím phù hợp ngữ cảnh như <code>email-address</code>, <code>decimal-pad</code> hay <code>phone-pad</code>.</span></div>
<div class="kv"><span class="k">returnKeyType &amp; ref.focus() (chuyển ô bằng ref)</span><span class="v">Đặt nhãn phím góc dưới phải (<code>next</code>/<code>done</code>) và nhảy tiêu điểm sang ô kế tiếp bằng <code>useRef</code> trong <code>onSubmitEditing</code>.</span></div>
<div class="kv"><span class="k">KeyboardAvoidingView (khung tránh bàn phím)</span><span class="v">Component lõi tự động điều chỉnh đệm đáy hoặc chiều cao để bàn phím ảo không che mất ô đang gõ.</span></div>
<div class="kv"><span class="k">keyboardShouldPersistTaps (giữ chạm khi mở phím)</span><span class="v">Prop của <code>ScrollView</code> (đặt <code>"handled"</code>) giúp bấm nút Gửi ăn ngay ở lần chạm đầu tiên dù bàn phím đang bật.</span></div>
<div class="kv"><span class="k">Keyboard.dismiss() (hạ bàn phím ảo)</span><span class="v">Hàm gọi trực tiếp để ẩn bàn phím ảo đang mở và bỏ focus khỏi ô <code>TextInput</code> hiện tại.</span></div>
<div class="kv"><span class="k">Pressable (vùng bắt chạm hiện đại)</span><span class="v">Component bắt cảm ứng mới của React Native cung cấp trạng thái <code>pressed</code>, <code>onPress</code>, <code>onLongPress</code> và <code>hitSlop</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn dùng <code>TextInput</code> được kiểm soát (<code>value</code> + <code>onChangeText</code>) kèm đúng <code>keyboardType</code>, <code>autoCapitalize</code>, <code>autoCorrect</code> và <code>secureTextEntry</code> cho từng ô — và nhớ <code>TextInput</code> không bao giờ tự validate dữ liệu giùm bạn.</li>
<li>Nối các ô chữ bằng <code>returnKeyType="next"</code>, <code>submitBehavior="submit"</code> và <code>nextRef.current?.focus()</code> trong <code>onSubmitEditing</code> để người dùng điền form liền mạch không bị giật bàn phím — nhớ rằng bàn phím số iOS không có phím Next (chạm trực tiếp hoặc dùng <code>InputAccessoryView</code>) và ô <code>multiline</code> bấm Return sẽ xuống dòng.</li>
<li>Chống bàn phím che ô bằng <code>SafeAreaProvider &gt; SafeAreaView</code> (từ <code>react-native-safe-area-context</code>) <code>&gt; KeyboardAvoidingView &gt; ScrollView(keyboardShouldPersistTaps="handled", keyboardDismissMode="on-drag")</code> — hoặc bọc thêm <code>TouchableWithoutFeedback(Keyboard.dismiss, accessible={false})</code> ở màn hình ngắn không cuộn.</li>
<li>Luôn giữ dữ liệu nhập số ở dạng <code>string</code> trong state (kể cả chế độ Edit qua <code>String(...)</code>), rồi <code>.trim()</code>, chuẩn hoá dấu phẩy thập phân, kiểm regex chặt và <code>Number.isFinite()</code> lúc submit để thoát bẫy <code>Number("   ") === 0</code> và <code>parseFloat("120m2") === 120</code>.</li>
<li>Dùng chung một form cho cả Thêm và Sửa với hàm kiểm tra thuần chạy thử được bằng Node, và luôn kiểm tra lại lần hai ở backend vì kẻ xấu có thể bỏ qua hoàn toàn giao diện di động.</li>
<li>Dùng <code>Pressable</code> với style động theo <code>pressed</code>, <code>hitSlop</code>, cơ chế chống gửi trùng <code>disabled={isSubmitting}</code> đặt trong <code>async</code>/<code>try...finally</code> và <code>onLongPress</code> cho thao tác cần an toàn — rồi sang Bài 2.5 để tự động hoá form lớn bằng Formik + Yup.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://www.youtube.com/watch?v=0-S5a0eXPoc" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Video: React Native Tutorial for Beginners (Programming with Mosh — phụ đề tiếng Anh)</span><span class="lc-sub">Hướng dẫn trực quan từng bước về TextInput, nhóm nút chạm, bố cục và giao diện di động nhạy tay.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/textinput" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — TextInput</span><span class="lc-sub">Tài liệu tham chiếu đầy đủ về value, onChangeText, keyboardType, autoCapitalize, secureTextEntry, returnKeyType và submitBehavior.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/handling-text-input" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — Handling Text Input</span><span class="lc-sub">Hướng dẫn chính thức cách quản lý TextInput kiểm soát và phản ứng với sự kiện đổi chữ, gửi form.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/keyboardavoidingview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — KeyboardAvoidingView</span><span class="lc-sub">Tài liệu chính thức về thuộc tính behavior (padding, height, position) và keyboardVerticalOffset trên iOS và Android.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/keyboard" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — Keyboard API</span><span class="lc-sub">Cách gọi Keyboard.dismiss() và lắng nghe sự kiện keyboardDidShow / keyboardDidHide của bàn phím ảo.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/pressable" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — Pressable</span><span class="lc-sub">Tài liệu đầy đủ về trạng thái pressed, onPress, onLongPress, delayLongPress, hitSlop và android_ripple.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/handling-touches" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — Handling Touches</span><span class="lc-sub">Hướng dẫn chính thức so sánh Button, Pressable và nhóm Touchable* truyền thống trong React Native.</span></span>
</a>
<a class="link-card" href="https://react.dev/reference/react/useRef" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Docs — useRef</span><span class="lc-sub">Cách dùng useRef giữ tham chiếu tới từng ô nhập liệu để gọi inputRef.current?.focus() an toàn.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — Validating forms with Formik and Yup|||2.5 — Kiểm tra form bằng Formik và Yup",
      slug: "mma301-d2-5-formik-yup",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Làm chủ Formik (initialValues, handleChange/handleBlur, touched, isSubmitting) ghép Yup schema (email, number.min, matches, oneOf), so sánh React Hook Form + Zod và chạy thật logic kiểm chứng bằng Node.",
      content: `
<div class="ml-en">
<span class="eyebrow">MMA301 · Chapter 2 · Lesson 2.5 · Session 17 (FLM) · CLO4</span>
<h2>Validating forms with Formik and Yup</h2>
<p class="lead">Writing <code>useState</code>, error objects, <code>touched</code> flags, and double-submit locks by hand works fine for a 3-field login box — and turns into a tangle of boilerplate the moment your screen grows to 8–12 fields with regex rules and a "Confirm password" check. This lesson maps to <strong>Session 17 of the FLM syllabus (CLO4)</strong> and builds directly on <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Lesson 2.4</a> and <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-2-input-touch">Lesson 2.2</a>: you will master <strong>Formik</strong> (<code>initialValues</code>, <code>handleChange</code>, <code>handleBlur</code>, <code>values</code>, <code>errors</code>, <code>touched</code>, <code>isSubmitting</code>), write declarative <strong>Yup</strong> schemas (<code>string().required().email()</code>, <code>number().min()</code>, <code>matches</code>, <code>oneOf</code>), show errors at the exact right moment, compare <strong>React Hook Form + Zod</strong>, and run pure-Node equivalents of every validation rule and lifecycle transition.</p>

<h3>1. Why you need a form library once screens grow beyond a few fields</h3>
<p>In <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Lesson 2.4</a>, we built a clean Add/Edit form for the Practical Exam <strong>Land Manager</strong> pattern using one state object plus a pure validator function. That manual pattern is great when a form has 3–5 simple fields. Now imagine your Capstone Project or OJT task asks for a 10-field <strong>Student Registration</strong> or <strong>Checkout &amp; Delivery</strong> screen with: full name, FPTU student code, email, Vietnamese phone number, age, password, confirm password, delivery district, voucher code, and an "agree to terms" switch.</p>
<p>Think of managing a busy clinic reception desk:</p>
<ul>
<li><strong>Manual state management (doing every job yourself):</strong> You are holding seven clipboards at once — one for every field's current text, one tracking which fields the patient already visited and left (<code>touched</code>), one storing every error message, one checking cross-field rules like "password matches confirm password", and one locking the Submit desk while waiting for the server (<code>isSubmitting</code>). Change one field name and you have to hunt down five different places.</li>
<li><strong>Formik + Yup (Form Manager + Rulebook Inspector):</strong> <strong>Formik</strong> acts as the dedicated desk manager — it tracks <code>values</code>, <code>errors</code>, <code>touched</code>, and <code>isSubmitting</code> automatically and hands you ready-made callbacks (<code>handleChange</code>, <code>handleBlur</code>, <code>handleSubmit</code>). <strong>Yup</strong> acts as the written rulebook — you declare <em>what valid data looks like</em> in one clean schema object instead of scattering nested <code>if / else</code> chains across your component.</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · React Native UI</span><span class="lz-v"><code>TextInput</code>, <code>Pressable</code>, <code>KeyboardAvoidingView</code>, and inline error <code>&lt;Text&gt;</code> components render what the user touches.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Formik state engine</span><span class="lz-v">Holds <code>values</code>, <code>errors</code>, <code>touched</code>, and <code>isSubmitting</code>; wires <code>handleChange</code>, <code>handleBlur</code>, <code>setFieldValue</code>, and <code>handleSubmit</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Yup validation schema</span><span class="lz-v">Declarative rules (<code>required</code>, <code>email</code>, <code>min</code>, <code>matches</code>, <code>oneOf</code>, <code>transform</code>) that check values and return per-field error messages.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Async submit &amp; API</span><span class="lz-v">Runs only when the schema passes; posts clean, typed payloads to your backend API (which validates again for security) and resets or navigates cleanly.</span></div>
</div>

<p>Notice what happens if you skip a form library on a 12-field screen: developers usually take shortcuts — they forget <code>touched</code> (so errors flash red on mount), forget <code>isSubmitting</code> (so double-taps create duplicate database orders), or duplicate the same phone regex across three screens. Formik + Yup standardizes all of those behaviors in one predictable contract.</p>

<h3>2. Formik core concepts on React Native: initialValues, handlers, state bags and isSubmitting</h3>
<p>Formik can be used in two styles: the <strong>render-prop component <code>&lt;Formik&gt;</code></strong> (classic, shown in the official React Native guide and most FPTU lecture slides) or the <strong>hook <code>useFormik()</code></strong> (great when you need form state outside the JSX return or want flatter code). Both expose the exact same concepts.</p>

<table>
<thead>
<tr><th>Formik prop / bag key</th><th>Type / signature</th><th>What it does on React Native</th></tr>
</thead>
<tbody>
<tr><td><code>initialValues</code></td><td><code>object</code></td><td>Starting value of every field (e.g. <code>{ email: &#39;&#39;, age: &#39;&#39; }</code>). Every <code>TextInput</code> field must start as a <code>string</code>, never <code>undefined</code> or a raw <code>number</code>.</td></tr>
<tr><td><code>validationSchema</code></td><td>Yup object schema</td><td>Connects a Yup schema directly to Formik. Formik runs it automatically on change, blur, and submit, and maps Yup errors into <code>errors.&lt;field&gt;</code>.</td></tr>
<tr><td><code>onSubmit</code></td><td><code>(values, actions) =&gt; void | Promise</code></td><td>Runs <strong>only when validation succeeds</strong>. Receives <code>values</code> and helper actions like <code>setSubmitting(false)</code>, <code>resetForm()</code>, and <code>setFieldError(field, msg)</code>.</td></tr>
<tr><td><code>values</code></td><td><code>object</code></td><td>Current values of all fields. Bind to <code>TextInput</code> via <code>value={values.email}</code>.</td></tr>
<tr><td><code>handleChange(&#39;field&#39;)</code></td><td><code>(text) =&gt; void</code></td><td>Updates <code>values[field]</code>. On React Native, pass it to <strong><code>onChangeText</code></strong> — NOT <code>onChange</code>!</td></tr>
<tr><td><code>handleBlur(&#39;field&#39;)</code></td><td><code>() =&gt; void</code></td><td>Marks <code>touched[field] = true</code> when the user leaves an input. Pass it to <code>TextInput</code>'s <code>onBlur</code>.</td></tr>
<tr><td><code>errors</code></td><td><code>object</code></td><td>Map of current validation error strings per field (e.g. <code>{ email: &#39;Invalid email&#39; }</code>). Empty object <code>{}</code> when valid.</td></tr>
<tr><td><code>touched</code></td><td><code>object</code></td><td>Map of booleans showing which fields the user has blurred (or attempted to submit). Combine with <code>errors</code> to show messages calmly.</td></tr>
<tr><td><code>isSubmitting</code></td><td><code>boolean</code></td><td><code>true</code> while <code>onSubmit</code> is running. Use it to disable the submit <code>Pressable</code> and show an <code>ActivityIndicator</code> so rapid taps cannot send duplicate requests.</td></tr>
<tr><td><code>handleSubmit</code></td><td><code>() =&gt; void</code></td><td>Marks every field touched, runs validation, and calls <code>onSubmit</code> only if zero errors exist. Wire to <code>Pressable</code>'s <code>onPress={handleSubmit}</code>.</td></tr>
<tr><td><code>setFieldValue</code> &amp; <code>setFieldTouched</code></td><td><code>(field, val)</code></td><td>Manually update non-text controls like a <code>Switch</code>, chip selector, date picker, or <code>ImagePicker</code> URI where <code>onChangeText</code> does not exist.</td></tr>
<tr><td><code>enableReinitialize</code></td><td><code>boolean</code> (default <code>false</code>)</td><td>Set to <code>true</code> on Edit screens when <code>initialValues</code> changes after data finishes loading from an API or route params.</td></tr>
</tbody>
</table>

<p>Here is the minimal skeleton of Formik in React Native (illustration code — remember the authoring environment does not install <code>formik</code>/<code>yup</code>; you will install them in your own Expo project in Section 7):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Minimal Formik wiring on React Native (notice onChangeText, onBlur, and Pressable onPress)</span>
import React from &#39;react&#39;;
import { ActivityIndicator, Pressable, Text, TextInput, View } from &#39;react-native&#39;;
import { Formik } from &#39;formik&#39;;
import * as Yup from &#39;yup&#39;;

const loginSchema = Yup.object().shape({
  email: Yup.string().trim().required(&#39;Vui long nhap email&#39;).email(&#39;Email khong hop le&#39;),
  password: Yup.string().required(&#39;Vui long nhap mat khau&#39;).min(8, &#39;Toi thieu 8 ky tu&#39;),
});

export function QuickLoginForm({ onLogin }) {
  return (
    &lt;Formik
      initialValues={{ email: &#39;&#39;, password: &#39;&#39; }}
      validationSchema={loginSchema}
      onSubmit={async (values, { setSubmitting, resetForm }) =&gt; {
        try {
          await onLogin({ email: values.email.trim(), password: values.password });
          resetForm();
        } finally {
          <span class="tok-comment">// Formik v2 auto-resets on async/Promise settle; manual call needed only if non-Promise</span>
          setSubmitting(false);
        }
      }}
    &gt;
      {({
        values,
        errors,
        touched,
        isSubmitting,
        handleChange,
        handleBlur,
        handleSubmit,
      }) =&gt; (
        &lt;View&gt;
          &lt;TextInput
            value={values.email}
            onChangeText={handleChange(&#39;email&#39;)}
            onBlur={handleBlur(&#39;email&#39;)}
            keyboardType=&quot;email-address&quot;
            autoCapitalize=&quot;none&quot;
            placeholder=&quot;an.nv@example.com&quot;
          /&gt;
          {touched.email &amp;&amp; errors.email ? &lt;Text&gt;{errors.email}&lt;/Text&gt; : null}

          &lt;TextInput
            value={values.password}
            onChangeText={handleChange(&#39;password&#39;)}
            onBlur={handleBlur(&#39;password&#39;)}
            secureTextEntry
            placeholder=&quot;Mat khau&quot;
          /&gt;
          {touched.password &amp;&amp; errors.password ? &lt;Text&gt;{errors.password}&lt;/Text&gt; : null}

          &lt;Pressable onPress={handleSubmit} disabled={isSubmitting}&gt;
            {isSubmitting ? &lt;ActivityIndicator /&gt; : &lt;Text&gt;Dang nhap&lt;/Text&gt;}
          &lt;/Pressable&gt;
        &lt;/View&gt;
      )}
    &lt;/Formik&gt;
  );
}</code></pre>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">User edits or blurs</span><span class="lz-d"><code>onChangeText={handleChange(&#39;email&#39;)}</code> updates <code>values.email</code>; <code>onBlur={handleBlur(&#39;email&#39;)}</code> sets <code>touched.email = true</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Yup validates schema</span><span class="lz-d">Formik passes <code>values</code> to <code>validationSchema</code> and populates <code>errors</code> with any broken rules.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">UI shows calm feedback</span><span class="lz-d">Only fields where <code>touched[k] &amp;&amp; errors[k]</code> is truthy display a red border and inline error message.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">User taps Submit</span><span class="lz-d"><code>handleSubmit</code> marks ALL fields touched and re-validates. If any error exists, <code>onSubmit</code> is skipped and every error becomes visible.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Async submit &amp; unlock</span><span class="lz-d">If valid, <code>isSubmitting</code> flips to <code>true</code> (button locks) and <code>onSubmit</code> runs. When <code>onSubmit</code> is <code>async</code> (returns a Promise), Formik v2 resets <code>isSubmitting</code> to <code>false</code> automatically once the Promise settles; you only need to call <code>setSubmitting(false)</code> manually when you do not return a Promise.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — passing <code>handleChange(&#39;email&#39;)</code> to <code>onChange</code> instead of <code>onChangeText</code> on React Native.</strong> Coming from web React (<a href="/academy/courses/front-end-web-development-with-react">FER202</a>), muscle memory writes <code>&lt;TextInput onChange={handleChange(&#39;email&#39;)} /&gt;</code>. On React Native, <code>onChange</code> emits a native synthetic event object (<code>{ nativeEvent: { text } }</code>) that lacks a web DOM <code>e.target.name</code> / <code>e.target.value</code>, so typing either does nothing or throws an error! Always wire <strong><code>onChangeText={handleChange(&#39;email&#39;)}</code></strong>, <strong><code>onBlur={handleBlur(&#39;email&#39;)}</code></strong>, and <strong><code>&lt;Pressable onPress={handleSubmit}&gt;</code></strong>.</p></div>

<h3>3. Writing declarative Yup schemas: string, number, matches regex, and oneOf</h3>
<p><strong>Yup</strong> is a JavaScript schema builder for value parsing and validation. Instead of imperative <code>if (!email.includes(&#39;@&#39;))</code> blocks, you chain readable rules inside <code>Yup.object().shape({ ... })</code>. Each validator accepts a custom Vietnamese (or English) message as its last argument — always supply clear, user-friendly messages so your app never leaks raw English strings like <code>age must be greater than or equal to 16</code>.</p>

<table>
<thead>
<tr><th>Yup rule chain</th><th>What it checks</th><th>Mobile / React Native gotcha to watch</th></tr>
</thead>
<tbody>
<tr><td><code>Yup.string().trim().required(&#39;...&#39;).min(2).max(60)</code></td><td>Non-empty string after stripping leading/trailing spaces, within length bounds.</td><td>Without <code>.trim()</code>, typing <code>"   "</code> (three spaces) passes <code>.required()</code>! Always put <code>.trim()</code> before <code>.required()</code>, and put <code>.required()</code> BEFORE <code>.min()</code>/<code>.max()</code> because chain order decides which error message appears first on an empty input (except passwords where spaces may be intentional).</td></tr>
<tr><td><code>Yup.string().trim().lowercase().required(&#39;...&#39;).email(&#39;...&#39;)</code></td><td>Normalizes casing, rejects empty strings, and validates email format.</td><td><code>.email()</code> alone allows an empty string unless you chain <code>.required()</code>; place <code>.required()</code> before <code>.email()</code> so an empty box shows "required". Yup only lowercases if you explicitly add <code>.lowercase()</code>.</td></tr>
<tr><td><code>Yup.number().transform(...).typeError(&#39;...&#39;).required(&#39;...&#39;).integer().min(16).max(99)</code></td><td>Validates numeric value, required presence, integer check, and lower/upper boundaries.</td><td><code>TextInput</code> always sends a <code>string</code>! Empty string <code>""</code> casts to <code>NaN</code> in Yup and shows a scary default type error unless you add <code>.transform()</code> (converting <code>""</code> to <code>undefined</code> and normalizing decimal commas) plus <code>.typeError()</code> before <code>.required()</code>.</td></tr>
<tr><td><code>Yup.string().trim().required(&#39;...&#39;).matches(regex, &#39;...&#39;)</code></td><td>Tests the string against a regular expression (Vietnam phone number, FPTU student ID, strong password).</td><td>By default, <code>.matches()</code> fails on an empty string — put <code>.required()</code> BEFORE <code>.matches()</code> for mandatory fields (so empty boxes show "required", not the regex error), or pass <code>{ excludeEmptyString: true }</code> for optional fields.</td></tr>
<tr><td><code>Yup.string().required(&#39;...&#39;).oneOf([Yup.ref(&#39;password&#39;)], &#39;...&#39;)</code></td><td>Value must match one of the allowed values or dynamically reference another sibling field via <code>Yup.ref()</code>.</td><td>Put <code>.required()</code> before <code>.oneOf()</code> so an empty confirmation box reports "required" instead of "mismatch". Works for BOTH "Confirm password" (<code>[Yup.ref(&#39;password&#39;)]</code>) and fixed enum whitelists (<code>.oneOf([&#39;Residential&#39;, &#39;Commercial&#39;, &#39;Agricultural&#39;])</code>).</td></tr>
<tr><td><code>Yup.string().when(&#39;otherField&#39;, { is: true, then: (schema) =&gt; schema.required(&#39;Vui long nhap ma so thue&#39;) })</code></td><td>Conditional rule that activates only when another field meets a condition (e.g., require invoice tax ID only if "Need VAT invoice" is toggled on).</td><td>In <strong>Yup v1</strong> (installed by <code>npx expo install yup</code>), <code>then</code> and <code>otherwise</code> MUST be functions <code>(schema) =&gt; ...</code> — the legacy v0.32 object syntax <code>then: Yup.string().required()</code> throws an error. Keep conditional rules simple and test both branches in Node.</td></tr>
</tbody>
</table>

<p>Here is a complete, production-style Yup schema for our <strong>Student Account Registration</strong> screen covering every rule in Session 17:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Yup schema covering string().trim().required().email(), number().min(), matches(), and oneOf(Yup.ref())</span>
import * as Yup from &#39;yup&#39;;

const VN_PHONE_REGEX = /^0[35789]&#92;d{8}$/;
const FPTU_CODE_REGEX = /^(SE|SS|SA|IA|AI)&#92;d{6}$/i;
const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*&#92;d).{8,}$/;

<span class="tok-comment">// Shared numeric transform: trims spaces, normalizes comma decimals ("15,5" -&gt; 15.5), maps "" -&gt; undefined</span>
export function transformDecimalInput(_value, originalValue) {
  if (typeof originalValue === &#39;string&#39;) {
    const cleaned = originalValue.trim().replace(&#39;,&#39;, &#39;.&#39;);
    if (cleaned === &#39;&#39;) return undefined;
    if (!/^-?&#92;d+(&#92;.&#92;d+)?$/.test(cleaned)) return Number.NaN;
    return Number(cleaned);
  }
  return _value;
}

export const registerSchema = Yup.object().shape({
  fullName: Yup.string()
    .trim()
    .required(&#39;Vui long nhap ho ten&#39;)
    .min(2, &#39;Ho ten toi thieu 2 ky tu&#39;)
    .max(60, &#39;Ho ten toi da 60 ky tu&#39;),

  studentCode: Yup.string()
    .trim()
    .uppercase()
    .required(&#39;Vui long nhap ma sinh vien&#39;)
    .matches(FPTU_CODE_REGEX, &#39;Ma SV phai dang SE180123 (SE/SS/SA/IA/AI + 6 so)&#39;),

  email: Yup.string()
    .trim()
    .lowercase()
    .required(&#39;Vui long nhap email&#39;)
    .email(&#39;Email khong dung dinh dang&#39;),

  phone: Yup.string()
    .trim()
    .required(&#39;Vui long nhap so dien thoai&#39;)
    .matches(VN_PHONE_REGEX, &#39;SDT Viet Nam gom 10 so bat dau bang 03/05/07/08/09&#39;),

  age: Yup.number()
    .transform(transformDecimalInput)
    .typeError(&#39;Tuoi phai la mot so hop le&#39;)
    .required(&#39;Vui long nhap tuoi&#39;)
    .integer(&#39;Tuoi phai la so nguyen&#39;)
    .min(16, &#39;Tuoi toi thieu la 16&#39;)
    .max(99, &#39;Tuoi toi da la 99&#39;),

  password: Yup.string()
    .required(&#39;Vui long nhap mat khau&#39;)
    .min(8, &#39;Mat khau toi thieu 8 ky tu&#39;)
    .matches(
      STRONG_PASSWORD_REGEX,
      &#39;Mat khau can it nhat 1 chu hoa, 1 chu thuong va 1 chu so&#39;,
    ),

  confirmPassword: Yup.string()
    .required(&#39;Vui long nhap lai mat khau&#39;)
    .oneOf([Yup.ref(&#39;password&#39;)], &#39;Mat khau xac nhan khong khop&#39;),
});</code></pre>

<p>Two crucial details in <code>registerSchema</code> above: first, <strong>the order in the chain decides which error message appears</strong> — Formik keeps only the first error Yup hits for each field, so placing <code>.required()</code> right after <code>.trim()</code> (and before <code>.min()</code>, <code>.matches()</code>, or <code>.oneOf()</code>) ensures an empty field shows <code>"Vui long nhap..."</code> instead of a length or regex error. Second, <strong>Yup only trims, uppercases, lowercases, or converts decimal commas when your schema explicitly declares those transforms</strong> (<code>.trim()</code>, <code>.uppercase()</code>, <code>.lowercase()</code>, <code>.transform(transformDecimalInput)</code>) — a regex flag like <code>/i</code> only permits matching without changing casing. And because Formik passes raw <code>values</code> to <code>onSubmit</code>, call <code>registerSchema.cast(values)</code> before sending your API payload.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — the empty-string <code>NaN</code> bug with <code>Yup.number()</code> and React Native <code>TextInput</code>.</strong> Because <code>TextInput</code> always stores <code>""</code> when empty, calling <code>Yup.number().required(&#39;Vui long nhap tuoi&#39;)</code> WITHOUT <code>.transform()</code> causes Yup to cast <code>""</code> to <code>NaN</code> and fail with an ugly English message like <code>age must be a &#96;number&#96; type, but the final value was: &#96;NaN&#96;</code>! Always add <code>.transform(transformDecimalInput)</code> (converting <code>""</code> to <code>undefined</code> and normalizing decimal commas like <code>"15,5"</code> to <code>15.5</code>) AND <code>.typeError(&#39;...&#39;)</code> before <code>.required()</code> so an empty box triggers <code>required</code> while garbage text like <code>"twenty"</code> triggers your clean <code>typeError</code>.</p></div>

<h4>Running every rule for real in Node (pure-JS mirror of our Yup schema)</h4>
<p>Remember: this authoring machine does not install <code>formik</code> or <code>yup</code>, so we wrote the exact same rule set as pure JavaScript functions in <code>chay/mma301-d2-5-formik-yup/validationRules.mjs</code> (including <code>parseNumericText</code> for the empty-string/comma-decimal transform and every regex/boundary/<code>oneOf</code> rule) and tested all five scenarios in <code>01-yup-rules-cases.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/mma301-d2-5-formik-yup/01-yup-rules-cases.mjs</span>
import { validateRegistration } from &#39;./validationRules.mjs&#39;;

<span class="tok-comment">// Runs 5 test cases: (1) empty/whitespace, (2) bad email/regex/typeError/oneOf,</span>
<span class="tok-comment">// (3a) decimal age failing integer(), (3b) age 15 failing min(16), (4) valid normalized input.</span>
for (const tc of testCases) {
  const res = validateRegistration(tc.input);
  console.log(&#39;=== &#39; + tc.name + &#39; ===&#39;);
  console.log(&#39;isValid:&#39;, res.isValid);
  <span class="tok-comment">// prints [ERR] per field or [OK] cleaned normalized object</span>
}</code></pre>
<p>Real output from running <code>node chay/mma301-d2-5-formik-yup/01-yup-rules-cases.mjs</code>:</p>
<div class="out">=== Case 1: All empty or whitespace-only (string().trim().required()) ===
isValid: false
  [ERR] fullName: Vui long nhap ho ten
  [ERR] studentCode: Vui long nhap ma sinh vien
  [ERR] email: Vui long nhap email
  [ERR] phone: Vui long nhap so dien thoai
  [ERR] age: Vui long nhap tuoi
  [ERR] password: Vui long nhap mat khau
  [ERR] confirmPassword: Vui long nhap lai mat khau

=== Case 2: Bad formats (email, matches regex, number typeError, oneOf mismatch) ===
isValid: false
  [ERR] fullName: Ho ten toi thieu 2 ky tu
  [ERR] studentCode: Ma SV phai dang SE180123 (SE/SS/SA/IA/AI + 6 so)
  [ERR] email: Email khong dung dinh dang
  [ERR] phone: SDT Viet Nam gom 10 so bat dau bang 03/05/07/08/09
  [ERR] age: Tuoi phai la mot so hop le
  [ERR] password: Mat khau can it nhat 1 chu hoa, 1 chu thuong va 1 chu so
  [ERR] confirmPassword: Mat khau xac nhan khong khop

=== Case 3a: Decimal age fails integer() check ===
isValid: false
  [ERR] age: Tuoi phai la so nguyen

=== Case 3b: Integer age below boundary fails number().min(16) ===
isValid: false
  [ERR] age: Tuoi toi thieu la 16

=== Case 4: Valid input with outer whitespace and lowercase code (normalized) ===
isValid: true
  [OK] cleaned: {"fullName":"Nguyen Van An","studentCode":"SE180123","email":"an.nv@example.com","phone":"0912345678","age":21,"password":"***","confirmPassword":"***"}</div>

<p>Read Case 1 through Case 4 carefully: in Case 1, because <code>.required()</code> sits right after <code>.trim()</code> (and after <code>.typeError()</code> on <code>age</code>), every empty or whitespace-only field reports <code>"Vui long nhap..."</code> rather than a misleading length/regex or <code>NaN</code> error; in Case 2, <code>age: "twenty"</code> triggers <code>typeError</code> while <code>"0123456789"</code> fails Vietnam's valid mobile prefixes; in Cases 3a and 3b, <code>15.5</code> and <code>15</code> are caught by <code>integer()</code> and <code>min(16)</code> respectively; and in Case 4, outer spaces are trimmed, <code>se180123</code> becomes <code>SE180123</code> (thanks to <code>.uppercase()</code>), <code>An.NV@Example.com</code> becomes <code>an.nv@example.com</code> (thanks to <code>.lowercase()</code>), and <code>" 21 "</code> becomes the JavaScript number <code>21</code> (thanks to <code>transformDecimalInput</code>). Remember: Yup only performs those transformations when the schema explicitly declares them.</p>

<h3>4. Showing errors at the right time: touched, handleBlur and the anti-double-submit guard</h3>
<p>Nothing makes a mobile app feel amateur faster than an <strong>angry form</strong>: the user opens the Register screen, taps the first input, types the single letter <code>a</code>, and suddenly all seven inputs turn crimson red screaming "Invalid email! Phone required! Password required!" before they even got a chance to finish typing.</p>
<p>Imagine an exam proctor standing over your shoulder and shouting "WRONG!" before you have finished writing the first sentence of your answer. A polite proctor waits until you move to the next question (<code>onBlur</code>) or hand in the paper (<code>onSubmit</code>). That polite behavior is literally what Formik's <code>touched</code> object implements.</p>

<p><img src="https://media.cuongthai.com/images/academy/MMA301/mma301-d2-5-formik-yup-a1.webp" alt="Side-by-side comparison of two smartphones: on the left, showing errors without touched turns every empty field red at once; on the right, using touched highlights only the field the user left with invalid input while untouched fields stay calm"></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">State 1</span><span class="lz-t">Pristine (mounted)</span><span class="lz-d"><code>touched.email === false</code>. Even if <code>errors.email</code> exists internally, the UI renders zero red text.</span></div>
<div class="lz-step"><span class="lz-k">State 2</span><span class="lz-t">Focused &amp; typing</span><span class="lz-d">User types <code>"an@"</code>. <code>touched.email</code> is still <code>false</code>, so the app stays quiet while they finish typing.</span></div>
<div class="lz-step"><span class="lz-k">State 3</span><span class="lz-t">Blurred with error</span><span class="lz-d">User taps the next box → <code>handleBlur(&#39;email&#39;)</code> sets <code>touched.email = true</code> → red border + error appear for <code>email</code> ONLY.</span></div>
<div class="lz-step"><span class="lz-k">State 4</span><span class="lz-t">Fixed or Submitted</span><span class="lz-d">Fixing <code>email</code> clears the error immediately (rewarding feedback). Tapping Submit marks ALL fields <code>touched: true</code> so missing fields reveal their errors together.</span></div>
</div>

<p>In JSX, this boils down to one tiny helper you should put in every Formik screen:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Always gate both red border AND error &lt;Text&gt; on (touched[field] &amp;&amp; errors[field])</span>
const showErr = (field) =&gt; Boolean(touched[field] &amp;&amp; errors[field]);

&lt;TextInput
  value={values.email}
  onChangeText={handleChange(&#39;email&#39;)}
  onBlur={handleBlur(&#39;email&#39;)}
  style&#61;{[styles.input, showErr(&#39;email&#39;) &amp;&amp; styles.inputError]}
/&gt;
{showErr(&#39;email&#39;) ? &lt;Text style&#61;{styles.errorText}&gt;{errors.email}&lt;/Text&gt; : null}</code></pre>

<p>Let's watch this exact state machine run step-by-step in Node using our pure-JS Formik simulation (<code>createFormController</code> in <code>chay/mma301-d2-5-formik-yup/validationRules.mjs</code>, executed by <code>02-touched-lifecycle.mjs</code> — explicitly marked as a simulation mirroring Formik's contract):</p>
<div class="out">--- Step 1: Mount (touched all false) ---
internalErrors=7 | visibleErrors=0 | isSubmitting=false
  [SHOW] (none - calm UI)
--- Step 2: Typing email="an@" (focused, not blurred yet) ---
internalErrors=7 | visibleErrors=0 | isSubmitting=false
  [SHOW] (none - calm UI)
--- Step 3: After handleBlur("email") -> touched.email=true ---
internalErrors=7 | visibleErrors=1 | isSubmitting=false
  [SHOW] email: Email khong dung dinh dang
--- Step 4: User fixes email="an.nv@example.com" ---
internalErrors=6 | visibleErrors=0 | isSubmitting=false
  [SHOW] (none - calm UI)
Step 5 filled values: email="an.nv@example.com", fullName="Nguyen Van An", password="Secure123", confirmPassword="Secure999" (studentCode/phone/age empty)
Step 5 submit result: validation_failed
--- Step 5: After early Submit (all fields marked touched) ---
internalErrors=4 | visibleErrors=4 | isSubmitting=false
  [SHOW] studentCode: Vui long nhap ma sinh vien
  [SHOW] phone: Vui long nhap so dien thoai
  [SHOW] age: Vui long nhap tuoi
  [SHOW] confirmPassword: Mat khau xac nhan khong khop
--- Step 6: Valid double-tap test ---
Second tap while in flight: {"status":"blocked","reason":"already_submitting"}
First tap final result: {"status":"submitted","response":{"ok":true,"requestNo":1,"email":"an.nv@example.com"}}
Total fakeRegisterApi calls: 1
--- Step 7: After submit completes and resetForm() runs ---
internalErrors=7 | visibleErrors=0 | isSubmitting=false
  [SHOW] (none - calm UI)</div>

<p>Look at Steps 1–7 in that simulation trace from <code>02-touched-lifecycle.mjs</code>: notice how <code>internalErrors</code> is 7 on mount, yet <code>visibleErrors</code> stays <code>0</code> until blur (Step 3). Before Step 5's early Submit, the script already fixed <code>email="an.nv@example.com"</code> (Step 4) and filled <code>fullName="Nguyen Van An"</code>, <code>password="Secure123"</code>, and <code>confirmPassword="Secure999"</code> while leaving <code>studentCode</code>, <code>phone</code>, and <code>age</code> empty — so <code>internalErrors</code> drops to <strong>4</strong> (3 empty fields plus 1 mismatched <code>confirmPassword</code>), and tapping Submit flips all 4 into <code>visibleErrors=4</code>. In Step 6, two rapid taps fire back-to-back, yet <code>Total fakeRegisterApi calls: 1</code> because <code>isSubmitting</code> blocked the second tap. Finally, in Step 7, <code>resetForm()</code> clears both <code>values</code> and <code>touched</code>. Keep one real-world nuance in mind: <strong>real Formik + Yup runs validation asynchronously</strong> (Yup returns a Promise), so <code>errors</code> updates one React render tick later rather than synchronously on the line after <code>handleChange</code>, whereas this Node simulation runs synchronously so the step-by-step trace stays easy to read.</p>

<div class="callout ok"><p><strong>Tuning Formik's validation timing:</strong> By default, Formik has <code>validateOnChange={true}</code> and <code>validateOnBlur={true}</code> (and <code>validateOnMount={false}</code>). Keep those defaults! Because errors are gated by <code>touched</code>, a user sees no error while typing the first time, gets notified upon blurring, and — thanks to <code>validateOnChange={true}</code> — sees the red error vanish the <em>instant</em> they fix the typo, without having to blur again.</p></div>

<h3>5. Upgrading Edit forms with useFormik, enableReinitialize, and setFieldValue — plus the security reality</h3>
<p>Remember the <strong>Land Manager</strong> Add/Edit form from <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Lesson 2.4</a>? What happens when a user taps an existing parcel card to edit it? Two new requirements appear immediately:</p>
<ol>
<li><strong>Converting numeric database fields to strings + <code>enableReinitialize: true</code>:</strong> Your API returns <code>{ areaSqm: 120.5, priceBillion: 4.2 }</code> as numbers, while <code>TextInput</code> needs strings (<code>"120.5"</code>, <code>"4.2"</code>). We pass <code>parcelToFormValues(editingParcel)</code> into <code>initialValues</code> and enable <strong><code>enableReinitialize: true</code></strong> so Formik refreshes the form whenever <code>editingParcel</code> changes!</li>
<li><strong>Non-text controls need <code>setFieldValue</code>:</strong> A category chip selector (<code>Residential</code> / <code>Commercial</code> / <code>Agricultural</code>), a <code>Switch</code>, or an image URI does not emit <code>onChangeText</code>. Call <code>formik.setFieldValue(&#39;category&#39;, cat)</code> directly inside the chip's <code>onPress</code>.</li>
</ol>

<p>Here is the upgraded <code>useFormik</code> + Yup version (full file saved at <code>chay/mma301-d2-5-formik-yup/app/LandFormikFormScreen.js</code> — illustration code):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/mma301-d2-5-formik-yup/app/LandFormikFormScreen.js</span>
import { useFormik } from &#39;formik&#39;;
import * as Yup from &#39;yup&#39;;
import { LAND_CATEGORIES, parcelToFormValues } from &#39;../validationRules.mjs&#39;;

function transformDecimalInput(_value, originalValue) {
  if (typeof originalValue === &#39;string&#39;) {
    const cleaned = originalValue.trim().replace(&#39;,&#39;, &#39;.&#39;);
    if (cleaned === &#39;&#39;) return undefined;
    if (!/^-?&#92;d+(&#92;.&#92;d+)?$/.test(cleaned)) return Number.NaN;
    return Number(cleaned);
  }
  return _value;
}

const landParcelSchema = Yup.object().shape({
  title: Yup.string().trim().required(&#39;Bat buoc&#39;).min(3, &#39;Toi thieu 3 ky tu&#39;).max(80),
  areaSqm: Yup.number()
    .transform(transformDecimalInput)
    .typeError(&#39;Dien tich phai la so hop le&#39;)
    .required(&#39;Dien tich la bat buoc&#39;)
    .min(10, &#39;Toi thieu 10 m2&#39;)
    .max(50000, &#39;Toi da 50000 m2&#39;),
  priceBillion: Yup.number()
    .transform(transformDecimalInput)
    .typeError(&#39;Gia ban phai la so hop le&#39;)
    .required(&#39;Gia ban la bat buoc&#39;)
    .moreThan(0, &#39;Gia ban phai lon hon 0&#39;)
    .max(500, &#39;Toi da 500 ty&#39;),
  contactPhone: Yup.string().trim().required(&#39;Bat buoc&#39;).matches(/^0[35789]&#92;d{8}$/, &#39;SDT khong hop le&#39;),
  category: Yup.string().required(&#39;Bat buoc&#39;).oneOf(LAND_CATEGORIES, &#39;Loai dat khong hop le&#39;),
});

<span class="tok-comment">// Inside component:</span>
const formik = useFormik({
  initialValues: parcelToFormValues(editingParcel),
  enableReinitialize: true,
  validationSchema: landParcelSchema,
  onSubmit: async (values, { setSubmitting, resetForm }) =&gt; {
    try {
      const castPayload = landParcelSchema.cast(values, { stripUnknown: true });
      await onSaved?.(castPayload, editingParcel?.id ?? null);
      if (!editingParcel) resetForm();
    } finally {
      <span class="tok-comment">// Formik v2 auto-resets on async/Promise settle; manual call needed only if non-Promise</span>
      setSubmitting(false);
    }
  },
});</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>enableReinitialize: true</code> on Edit screens OR forgetting <code>setSubmitting(false)</code> when <code>onSubmit</code> does not return a Promise.</strong> Without <code>enableReinitialize: true</code>, Formik reads <code>initialValues</code> only once on mount — so if your Edit screen fetches a record asynchronously or switches from parcel A to parcel B, the inputs stay blank or stuck on parcel A! Second, understand how Formik v2 manages <code>isSubmitting</code>: <strong>when <code>onSubmit</code> is <code>async</code> or returns a Promise, Formik v2 unlocks <code>isSubmitting</code> automatically once that Promise settles; you only need to call <code>setSubmitting(false)</code> manually when you do NOT return a Promise</strong> (for example, using callbacks, <code>setTimeout</code>, or <code>fetch(...).then(...)</code> without <code>return</code>). Forgetting <code>setSubmitting(false)</code> in a non-Promise handler (especially on an error branch) leaves <code>isSubmitting</code> stuck at <code>true</code> permanently and freezes the Submit button.</p></div>

<div class="callout danger">
<p><strong>Security &amp; attacker mindset — Formik + Yup protects UX, NEVER your database!</strong></p>
<p>What if a malicious user wants to list a fake parcel with <code>priceBillion: -1</code> or inject <code>role: "admin"</code> and <code>isApproved: true</code> into a POST request? They do <strong>not</strong> need to break your React Native app at all — they simply inspect the network endpoint (or use <code>curl</code> / Postman) and send raw JSON straight to your backend API, completely bypassing Formik and Yup!</p>
<ul>
<li><strong>Mass assignment / extra-field injection:</strong> If your Express route does <code>Model.create(req.body)</code> without stripping unknown fields, extra keys like <code>role: "admin"</code> slip directly into the database. Always mirror schema validation on the backend (see <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-5-3-middleware">Node.js Lesson 5.3 — Express Middleware</a>) and strip unknown keys (Yup's <code>stripUnknown: true</code> or an explicit field allowlist).</li>
<li><strong>Regex Denial of Service (ReDoS):</strong> Avoid sloppy nested-quantifier regexes like <code>/^(a+)+$/</code> in <code>.matches()</code>. On long crafted strings, catastrophic backtracking freezes the JavaScript thread on the phone — and if reused on a Node.js server, it blocks the entire event loop! Always cap input length with <code>.max(...)</code> and keep regexes linear.</li>
<li><strong>Sensitive fields:</strong> Never persist raw passwords from Formik values into <code>AsyncStorage</code> (covered in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d4-3-asyncstorage">Lesson 4.3</a>); only send them over HTTPS to your auth endpoint and clear the form immediately after login/register.</li>
</ul>
</div>

<p>Let's run <code>node chay/mma301-d2-5-formik-yup/03-edit-form-and-security.mjs</code> to see BOTH the Edit-mode string coercion and the backend defense stripping attacker-injected fields in action:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/mma301-d2-5-formik-yup/03-edit-form-and-security.mjs</span>
import { parcelToFormValues, validateAndStripLandPayload } from &#39;./validationRules.mjs&#39;;

<span class="tok-comment">// Part A: Edit mode converts numeric fields to string for TextInput, normalizes "135,5" -&gt; 135.5</span>
<span class="tok-comment">// Part B &amp; C: Attacker posts negative price + unknown keys (role: "admin", isApproved: true)</span>
const sanitized = validateAndStripLandPayload(sneakyRequestBody);</code></pre>
<div class="out">=== PART A: Edit mode (enableReinitialize + string coercion) ===
Initial Formik values: {"title":"Lo goc Khu B","areaSqm":"120.5","priceBillion":"4.2","contactPhone":"0912345678","category":"Residential"}
Types check: areaSqm=string, priceBillion=string
Edit validation isValid: true
Clean API payload: {"title":"Lo goc Khu B","areaSqm":135.5,"priceBillion":4.8,"contactPhone":"0912345678","category":"Commercial"}

=== PART B: Attacker bypasses React Native Formik/Yup via curl ===
Backend isValid: false
Stripped unknown fields: ["role","isApproved"]
  [BACKEND ERR] areaSqm: Dien tich phai tu 10 den 50000 m2
  [BACKEND ERR] priceBillion: Gia ban phai lon hon 0 va toi da 500 ty
  [BACKEND ERR] category: Loai dat phai thuoc Residential, Commercial hoac Agricultural

=== PART C: Valid fields + hidden privilege-escalation fields ===
Backend isValid: true
Stripped unknown fields: ["role","ownerId"]
Safe payload written to DB: {"title":"Lo dat hop le","areaSqm":100,"priceBillion":3.5,"contactPhone":"0987654321","category":"Residential"}</div>

<h3>6. Formik + Yup vs React Hook Form + Zod: when to pick which</h3>
<p>In MMA301 (Session 17), the FPTU curriculum teaches <strong>Formik + Yup</strong> because its mental model is crystal clear for beginners coming from controlled inputs and it powers thousands of existing React and React Native codebases. At the same time, many modern TypeScript production teams use <strong>React Hook Form (RHF) + Zod</strong>. You should know how both compare so you can pass MMA301 exams cleanly AND speak confidently in OJT interviews.</p>

<table>
<thead>
<tr><th>Criterion</th><th>Formik + Yup</th><th>React Hook Form + Zod</th></tr>
</thead>
<tbody>
<tr><td>Core mental model</td><td>Controlled state per keystroke (<code>values</code> lives in React state; the form component re-renders on every character typed).</td><td>Uncontrolled / subscription-based on web; on React Native wraps <code>TextInput</code> in <code>&lt;Controller&gt;</code> so only the edited field re-renders.</td></tr>
<tr><td>TypeScript integration</td><td>Good via <code>Yup.InferType&lt;typeof schema&gt;</code>, though Yup was originally designed for plain JavaScript.</td><td>First-class TypeScript design: <code>z.infer&lt;typeof schema&gt;</code> gives strict compile-time types and runtime validation from one source of truth.</td></tr>
<tr><td>Performance on huge forms</td><td>Totally fine for typical 5–20 field mobile forms; can feel heavy on 50+ field screens unless fields are memoized.</td><td>Lighter re-render footprint on large, complex forms with many dynamic arrays or live-calculated inputs.</td></tr>
<tr><td>Learning curve on React Native</td><td>Very gentle: <code>onChangeText={handleChange(&#39;email&#39;)}</code> + <code>onBlur={handleBlur(&#39;email&#39;)}</code> reads like standard React.</td><td>Requires wrapping every RN <code>TextInput</code> inside <code>&lt;Controller control={control} name=&quot;...&quot; render={...} /&gt;</code> plus <code>@hookform/resolvers/zod</code>.</td></tr>
<tr><td>Where you will use it</td><td>MMA301 Session 17, legacy/enterprise React &amp; RN apps, quick JS Expo projects.</td><td>New TypeScript projects (Next.js, Expo Router, <a href="/academy/courses/web-development-project">WDP301</a>, modern product startups).</td></tr>
</tbody>
</table>

<p>Here is what a React Native email field looks like in <strong>React Hook Form + Zod</strong> so you immediately recognize the syntax when reading company repositories (illustration code):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Comparison snippet: React Hook Form + Zod on React Native (notice &lt;Controller&gt;)</span>
import { Controller, useForm } from &#39;react-hook-form&#39;;
import { zodResolver } from &#39;@hookform/resolvers/zod&#39;;
import { z } from &#39;zod&#39;;

const schema = z.object({
  email: z.string().trim().email(&#39;Email khong dung dinh dang&#39;),
});

<span class="tok-comment">// Inside component:</span>
const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
  resolver: zodResolver(schema),
  defaultValues: { email: &#39;&#39; },
});

&lt;Controller
  control={control}
  name=&quot;email&quot;
  render={({ field: { onChange, onBlur, value } }) =&gt; (
    &lt;TextInput value={value} onChangeText={onChange} onBlur={onBlur} /&gt;
  )}
/&gt;</code></pre>

<div class="callout ok"><p><strong>Cross-course path:</strong> Want to go deep on React Hook Form + Zod (validation modes, TypeScript inference, error states, and anti-double-submit)? Study <a href="/courses/react/learn?lessonSlug=rx-3-2-react-hook-form">React Lesson 3.2 (React Hook Form + Zod)</a> and <a href="/courses/react/learn?lessonSlug=rx-3-3-loi">React Lesson 3.3 (Errors &amp; submit state)</a>. For Expo Router mobile forms in TypeScript, also check <a href="/courses/react-native/learn?lessonSlug=rn-4-4-form-mobile">React Native Lesson 4.4</a>.</p></div>

<h3>7. Try it step by step on your phone (Expo Go): complete Registration screen</h3>
<p>Follow these exact commands on your laptop to see Formik + Yup running live on your real phone with Expo Go (or Android Emulator / iOS Simulator):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Create a fresh Expo project</span>
npx create-expo-app@latest formik-yup-demo --template blank
cd formik-yup-demo

<span class="tok-comment"># 2. Install Formik, Yup, and safe-area support</span>
npx expo install formik yup react-native-safe-area-context

<span class="tok-comment"># 3. Replace App.js with chay/mma301-d2-5-formik-yup/app/RegisterFormikScreen.js</span>
<span class="tok-comment"># 4. Start Metro and scan the QR code with Expo Go</span>
npx expo start</code></pre>

<p>Below is the core UI portion of the complete, copy-paste-ready screen saved at <code>chay/mma301-d2-5-formik-yup/app/RegisterFormikScreen.js</code> (illustration code combining Formik, Yup, <code>KeyboardAvoidingView</code>, <code>ScrollView(keyboardShouldPersistTaps="handled")</code>, <code>useRef</code> focus chaining, password visibility toggles, and <code>ActivityIndicator</code> while submitting):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Core Formik render section from chay/mma301-d2-5-formik-yup/app/RegisterFormikScreen.js</span>
&lt;Formik
  initialValues={INITIAL_VALUES}
  validationSchema={registerSchema}
  onSubmit={handleRegisterSubmit}
&gt;
  {({ values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit }) =&gt; {
    const showErr = (field) =&gt; Boolean(touched[field] &amp;&amp; errors[field]);
    return (
      &lt;View style&#61;{styles.card}&gt;
        &lt;Text style&#61;{styles.label}&gt;Email *&lt;/Text&gt;
        &lt;TextInput
          ref={emailRef}
          value={values.email}
          onChangeText={handleChange(&#39;email&#39;)}
          onBlur={handleBlur(&#39;email&#39;)}
          placeholder=&quot;an.nv@example.com&quot;
          keyboardType=&quot;email-address&quot;
          autoCapitalize=&quot;none&quot;
          autoCorrect={false}
          returnKeyType=&quot;next&quot;
          submitBehavior=&quot;submit&quot;
          onSubmitEditing={() =&gt; phoneRef.current?.focus()}
          style&#61;{[styles.input, showErr(&#39;email&#39;) &amp;&amp; styles.inputError]}
        /&gt;
        {showErr(&#39;email&#39;) ? &lt;Text style&#61;{styles.errorText}&gt;{errors.email}&lt;/Text&gt; : null}

        <span class="tok-comment">// ... fullName, studentCode, phone, age, password, confirmPassword wired identically ...</span>

        &lt;Pressable
          onPress={handleSubmit}
          disabled={isSubmitting}
          style&#61;{({ pressed }) =&gt; [
            styles.submitBtn,
            pressed &amp;&amp; !isSubmitting &amp;&amp; styles.submitBtnPressed,
            isSubmitting &amp;&amp; styles.submitBtnDisabled,
          ]}
        &gt;
          {isSubmitting ? (
            &lt;ActivityIndicator color=&quot;#ffffff&quot; /&gt;
          ) : (
            &lt;Text style&#61;{styles.submitText}&gt;Dang ky&lt;/Text&gt;
          )}
        &lt;/Pressable&gt;
      &lt;/View&gt;
    );
  }}
&lt;/Formik&gt;</code></pre>

<p>When you scan the QR code and open the app on your phone, here are the four visual zones you will inspect and test:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Calm header &amp; clean initial card</div><div class="lz-nsub">All seven inputs start with soft gray borders and zero red messages. The form never shouts before you interact.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Single-field blur feedback</div><div class="lz-nsub">Type <code>an@</code> in Email and tap Phone: ONLY the Email border turns red with a light coral tint and inline Vietnamese error text underneath.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cross-field password &amp; confirm row</div><div class="lz-nsub">Both password inputs have a right-aligned Show/Hide toggle; typing a mismatching Confirm Password triggers <code>oneOf([Yup.ref(&#39;password&#39;)])</code> on blur or submit.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Locked spinner button on valid submit</div><div class="lz-nsub">Tapping <strong>Dang ky</strong> with valid data dismisses the keyboard, swaps the button label for a white <code>ActivityIndicator</code> for 900 ms (blocking rapid double-taps), displays the confirmation <code>Alert</code>, and resets the form cleanly.</div></div></div>
</div>

<h3>🎯 What the exam asks</h3>
<p>In MMA301 Progress Test 1 and Final Exam (50 questions, pass gate &ge; 4 — practice on the <a href="/exam?course=MMA301">MMA301 Exam Room</a>), form questions test whether you know React Native's exact prop wiring with Formik and Yup's key rules. Try these five exam-style questions:</p>
<ol>
<li><strong>Code-reading (Formik + TextInput prop):</strong> A developer writes <code>&lt;TextInput value={values.email} onChange={handleChange(&#39;email&#39;)} /&gt;</code> inside <code>&lt;Formik&gt;</code> on React Native. What goes wrong and how do you fix it?<br>
<strong>Answer:</strong> <code>TextInput</code> should use <strong><code>onChangeText={handleChange(&#39;email&#39;)}</code></strong>, not <code>onChange</code>. <em>Why:</em> React Native's <code>onChange</code> passes a native event object rather than a web DOM event with <code>e.target.value</code>, whereas <code>onChangeText</code> passes the raw <code>string</code> that Formik's <code>handleChange(&#39;email&#39;)</code> expects on RN.</li>
<li><strong>Scenario (Preventing premature red errors):</strong> Your Register screen displays <code>&lt;Text&gt;{errors.phone}&lt;/Text&gt;</code> directly. Users complain that "Phone required" appears before they even touch the Phone box. What is the standard Formik fix?<br>
<strong>Answer:</strong> Render the error conditionally with a ternary <strong><code>{touched.phone &amp;&amp; errors.phone ? &lt;Text&gt;{errors.phone}&lt;/Text&gt; : null}</code></strong> (or <code>showErr(&#39;phone&#39;) ? &lt;Text&gt;{errors.phone}&lt;/Text&gt; : null</code>) AND wire <code>onBlur={handleBlur(&#39;phone&#39;)}</code> on the <code>TextInput</code>. <em>Why:</em> <code>touched.phone</code> stays <code>false</code> until the user leaves the field or taps Submit, and using <code>? ... : null</code> instead of <code>&amp;&amp;</code> avoids rendering a bare empty string <code>""</code> outside <code>&lt;Text&gt;</code> (which crashes React Native with <code>"Text strings must be rendered within a &lt;Text&gt; component"</code>).</li>
<li><strong>Schema rule (Confirm password):</strong> Which Yup rule correctly enforces that <code>confirmPassword</code> must equal the sibling <code>password</code> field?<br>
<strong>Answer:</strong> <strong><code>Yup.string().required(&#39;Required&#39;).oneOf([Yup.ref(&#39;password&#39;)], &#39;Passwords must match&#39;)</code></strong>. <em>Why:</em> Placing <code>.required()</code> first shows "Required" when empty, and <code>Yup.ref(&#39;password&#39;)</code> reads the live value of the sibling field during validation; writing <code>.equals(values.password)</code> inside a static schema fails because <code>values</code> does not exist at schema definition time.</li>
<li><strong>Numeric trap (<code>Yup.number()</code> + empty <code>TextInput</code>):</strong> A user leaves an <code>age</code> <code>TextInput</code> empty (<code>""</code>) and taps Submit. With <code>age: Yup.number().required(&#39;Required&#39;).min(16)</code>, why does an ugly English <code>NaN</code> error appear instead of <code>"Required"</code>?<br>
<strong>Answer:</strong> Because Yup tries to cast the empty string <code>""</code> into a number, gets <code>NaN</code>, and triggers the default <code>typeError</code> before <code>required()</code> runs. <em>Fix:</em> Add <code>.transform(transformDecimalInput)</code> (mapping <code>""</code> to <code>undefined</code>) and a custom <code>.typeError(&#39;...&#39;)</code> before <code>.required()</code>.</li>
<li><strong>Submission bug (Frozen submit button):</strong> You disable your Submit button with <code>disabled={isSubmitting}</code>. Inside a non-Promise <code>onSubmit</code> handler (e.g., a callback or <code>fetch(...).then(...)</code> without <code>return</code>), a network error occurs and the button stays permanently disabled. Why?<br>
<strong>Answer:</strong> When <code>onSubmit</code> is <code>async</code> or returns a Promise, Formik v2 automatically resets <code>isSubmitting</code> to <code>false</code> when the Promise settles. Because this handler did <strong>not</strong> return a Promise, Formik waited for a manual <strong><code>setSubmitting(false)</code></strong> call that the error path skipped. <em>Fix:</em> Either make <code>onSubmit</code> <code>async</code> (or <code>return</code> the Promise), or call <code>setSubmitting(false)</code> manually in both success and error branches (e.g., inside <code>.finally()</code>).</li>
</ol>
<div class="callout warn"><p><strong>Practical Exam (85 min) &amp; Project tip:</strong> In the 85-minute PE (see <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-3-giai-de-pe">Lesson 6.3</a>), check first whether the prompt even has a create/edit form (like Land Manager) — if it only has 3–4 fields and time is tight, Lesson 2.4's pure validator avoids install delays. For your <strong>Capstone Project (20%)</strong> and <strong>Assignment 1/2</strong>, using Formik + Yup (with clean <code>touched</code> errors and <code>isSubmitting</code> spinner) impresses defense reviewers immediately and eliminates half of the common demo-day crashes.</p></div>

<h3>How teams do this at work</h3>
<ul>
<li><strong>Reusable <code>&lt;FormField&gt;</code> wrapper components:</strong> Real teams do not copy-paste <code>label + TextInput + (showErr ? errorText : null)</code> seven times. They build one reusable <code>&lt;FormTextInput name="email" label="Email" /&gt;</code> component using Formik's <code>useField(name)</code> hook (or React Hook Form's <code>Controller</code>) so every screen shares identical spacing, accessibility hints, and red border styling.</li>
<li><strong>Mapping backend HTTP 400 validation errors back to fields:</strong> Even after client validation passes, the server may reject <code>email</code> because "Email is already registered". Inside Formik's <code>onSubmit</code>, teams catch the <code>400</code>/<code>409</code> response and call <code>actions.setFieldError(&#39;email&#39;, serverError.message)</code> so the message appears neatly under the Email input instead of a generic alert popup.</li>
<li><strong>One shared validation contract between mobile and Node.js backend:</strong> In full-stack TypeScript teams, validation schemas live in a shared package imported by both the mobile app and the Express API — eliminating drift where mobile allows 6-character passwords while the server demands 8.</li>
<li><strong>Choosing Formik + Yup vs React Hook Form + Zod:</strong> Teams maintain Formik + Yup in existing codebases where it already works reliably, and typically choose React Hook Form + Zod for greenfield TypeScript apps to get zero-effort type inference and fewer keystroke re-renders.</li>
</ul>
<div class="note-ct"><p><strong>Real-world note (cuongthai.com ecosystem):</strong> On <strong>cuongthai.com</strong> (Next.js frontend, Node.js + Express + TypeScript backend, PostgreSQL via Prisma, plus the CT Language iOS app), form validation never stops at the client UI: the client validates first for instant Vietnamese feedback and disables the submit button while requests are in flight, while the Express backend validates every incoming payload again before Prisma ever touches PostgreSQL.</p></div>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"Why do we check <code>touched.email &amp;&amp; errors.email</code> instead of just <code>errors.email</code>?"</strong><br>
<em>Short answer:</em> Formik validates against the schema continuously (on change/blur), so empty required fields already have entries in <code>errors</code> before the user finishes typing. Checking <code>touched</code> delays showing an error until the user leaves that field (<code>handleBlur</code>) or taps Submit (<code>handleSubmit</code> marks all fields touched), giving a calm UX while still blocking invalid submissions.</li>
<li><strong>"In React Native, what breaks if you wire Formik the exact same way as web React?"</strong><br>
<em>Short answer:</em> Three things: React Native has no <code>&lt;form onSubmit&gt;</code> (you pass <code>handleSubmit</code> to a <code>Pressable</code>'s <code>onPress</code>), <code>TextInput</code> uses <code>onChangeText={handleChange(&#39;field&#39;)}</code> instead of <code>onChange</code>, and numeric inputs always produce strings so <code>Yup.number()</code> needs a <code>.transform()</code> and <code>.typeError()</code> to handle empty strings cleanly.</li>
<li><strong>"If your mobile app validates every field with Formik and Yup, can the backend skip validation?"</strong><br>
<em>Short answer:</em> Never. Client-side validation is strictly a UX feature. Anyone can bypass the mobile UI with <code>curl</code> or a proxy tool and send negative numbers, broken formats, or extra privilege-escalation fields (like <code>role: &#39;admin&#39;</code>). The backend must always re-validate and strip unknown keys.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all three pure-Node scripts from the workspace root to observe every rule and state transition live: <code>node chay/mma301-d2-5-formik-yup/01-yup-rules-cases.mjs</code>, <code>node chay/mma301-d2-5-formik-yup/02-touched-lifecycle.mjs</code>, and <code>node chay/mma301-d2-5-formik-yup/03-edit-form-and-security.mjs</code>.</li>
<li>Create an Expo blank project (<code>npx create-expo-app@latest formik-yup-demo --template blank</code>), run <code>npx expo install formik yup react-native-safe-area-context</code>, copy <code>chay/mma301-d2-5-formik-yup/app/RegisterFormikScreen.js</code> as your <code>App.js</code>, and open it on Expo Go on your phone.</li>
<li>Test four real scenarios on your phone: (a) open the screen and verify zero red errors appear; (b) type <code>an@</code> in Email and tap Phone to confirm ONLY Email turns red; (c) type mismatched passwords to verify <code>oneOf([Yup.ref(&#39;password&#39;)])</code> catches it; (d) enter valid data and double-tap <strong>Dang ky</strong> rapidly to verify the spinner locks out the second tap and resets cleanly.</li>
<li>Upgrade one Add/Edit or Registration screen in your ongoing project from <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-9-lab">Lab 1</a> / <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Lesson 2.4</a> to Formik + Yup (add at least one <code>matches</code> regex and one numeric <code>min</code>/<code>max</code> rule with <code>.transform()</code>) so you are completely ready for <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-6-lab">Lab 2</a>.</li>
</ol>
<p><strong>Done when:</strong> All three Node scripts exit cleanly with <code>Total fakeRegisterApi calls: 1</code> and stripped unknown keys <code>["role","ownerId"]</code>; on Expo Go, untouched fields stay calm, blurring invalid inputs highlights only that field, <code>confirmPassword</code> rejects mismatches, and valid submit shows the loading spinner once and resets the form.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Formik (form state library)</span><span class="v">A React/React Native library that manages <code>values</code>, <code>errors</code>, <code>touched</code>, and <code>isSubmitting</code> so you do not wire boilerplate state by hand.</span></div>
<div class="kv"><span class="k">Yup schema (declarative validation rulebook)</span><span class="v">An object defining expected types, transforms, and constraints (<code>required</code>, <code>email</code>, <code>min</code>, <code>matches</code>, <code>oneOf</code>) passed to Formik's <code>validationSchema</code>.</span></div>
<div class="kv"><span class="k">touched (visited/blurred map)</span><span class="v">A boolean map tracking which fields the user has left (via <code>handleBlur</code>) or tried to submit, preventing premature red errors.</span></div>
<div class="kv"><span class="k">handleChange / handleBlur (Formik callbacks)</span><span class="v">Field-bound handlers wired to React Native's <code>onChangeText</code> and <code>onBlur</code> props on each <code>TextInput</code>.</span></div>
<div class="kv"><span class="k">isSubmitting (in-flight lock flag)</span><span class="v">Boolean set to <code>true</code> during <code>onSubmit</code> to disable the submit button, display a spinner, and stop duplicate requests.</span></div>
<div class="kv"><span class="k">Yup.ref() + oneOf() (cross-field match)</span><span class="v">Compares one field (like <code>confirmPassword</code>) dynamically against the live value of another field (<code>password</code>).</span></div>
<div class="kv"><span class="k">enableReinitialize (Edit-mode refresh)</span><span class="v">Formik option (<code>true</code>) that reloads form values when <code>initialValues</code> updates asynchronously on Edit screens.</span></div>
<div class="kv"><span class="k">stripUnknown (server-side field allowlist)</span><span class="v">Validation step that discards unexpected properties (such as <code>role: "admin"</code>) sent by attackers bypassing the mobile UI.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Use <strong>Formik + Yup</strong> (FLM Session 17) once forms grow beyond a few fields so <code>values</code>, <code>errors</code>, <code>touched</code>, and <code>isSubmitting</code> stay organized in one predictable lifecycle.</li>
<li>On React Native, always wire <code>onChangeText={handleChange(&#39;field&#39;)}</code> (never <code>onChange</code>), <code>onBlur={handleBlur(&#39;field&#39;)}</code>, <code>Pressable onPress={handleSubmit}</code>, and <code>setFieldValue</code> for non-text controls.</li>
<li>Master Yup's core chains and rule order: put <code>.required()</code> right after <code>.trim()</code>/<code>.typeError()</code> (<code>string().trim().required().email()</code>, <code>number().transform(...).typeError(...).required().min()</code>, <code>matches(regex, msg)</code>, <code>oneOf([Yup.ref(&#39;password&#39;)], msg)</code>), declare <code>.uppercase()</code>/<code>.lowercase()</code> explicitly when normalizing, and use function syntax <code>then: (schema) =&gt; ...</code> in Yup v1 <code>when()</code>.</li>
<li>Always gate error borders and red text with <code>touched[field] &amp;&amp; errors[field] ? &lt;Text&gt;...&lt;/Text&gt; : null</code>, lock submit buttons with <code>disabled={isSubmitting}</code>, return a Promise from <code>async onSubmit</code> (or call <code>setSubmitting(false)</code> manually if not returning a Promise), and turn on <code>enableReinitialize</code> for Edit forms.</li>
<li>Never treat client-side Yup validation as security: attackers can hit your API directly, so always mirror validation and strip unknown fields on your backend server.</li>
<li>Know the landscape: Formik + Yup shines in MMA301 and classic React Native codebases, while <strong>React Hook Form + Zod</strong> is a popular modern TypeScript alternative (covered deeply in <a href="/courses/react/learn?lessonSlug=rx-3-2-react-hook-form">React Lesson 3.2</a>).</li>
</ul>

<h3>📚 Further reading</h3>
<a class="link-card" href="https://formik.org/docs/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Formik Official Docs — Overview</span><span class="lc-sub">Core architecture of Formik: values, errors, touched, submission lifecycle, and useFormik vs &lt;Formik&gt;.</span></span>
</a>
<a class="link-card" href="https://formik.org/docs/guides/react-native" target="_blank" rel="noopener">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">Formik Official Guide — React Native</span><span class="lc-sub">Official React Native wiring guide showing onChangeText={handleChange(...)}, onBlur={handleBlur(...)}, and handleSubmit.</span></span>
</a>
<a class="link-card" href="https://formik.org/docs/guides/validation" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Formik Official Guide — Validation &amp; Yup</span><span class="lc-sub">How validationSchema plugs Yup into Formik, plus validateOnBlur, validateOnChange, and displaying touched errors.</span></span>
</a>
<a class="link-card" href="https://github.com/jquense/yup" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Yup Official Repository &amp; API Reference</span><span class="lc-sub">Complete schema API reference for string, number, matches, oneOf, ref, transform, when, and stripUnknown.</span></span>
</a>
<a class="link-card" href="https://react-hook-form.com/get-started" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">React Hook Form — Get Started (incl. React Native)</span><span class="lc-sub">Compare Formik with React Hook Form's Controller pattern for React Native projects.</span></span>
</a>
<a class="link-card" href="https://zod.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Zod — TypeScript-first Schema Validation</span><span class="lc-sub">Official documentation for Zod, the popular TypeScript-first alternative to Yup for shared client/server schemas.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — JavaScript Regular Expressions</span><span class="lc-sub">Clear reference for writing accurate, safe regex patterns for Yup's matches() rule.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/react-native-course" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Meta Coursera — React Native (FLM primary course)</span><span class="lc-sub">Official FLM syllabus companion course covering mobile user input, forms, and React Native components.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MMA301 · Chương 2 · Bài 2.5 · Buổi 17 (FLM) · CLO4</span>
<h2>Kiểm tra form bằng Formik và Yup</h2>
<p class="lead">Tự viết <code>useState</code>, đối tượng lỗi, cờ <code>touched</code> (đã chạm/rời ô) và khoá chống gửi trùng bằng tay thì vẫn ổn với một ô đăng nhập 3 trường — nhưng sẽ lập tức biến thành mớ mã lặp chằng chịt ngay khi màn hình phình lên 8–12 ô kèm biểu thức chính quy (regex) và ô "Xác nhận mật khẩu". Bài học này ứng với <strong>Buổi 17 của giáo trình FLM (CLO4)</strong> và nối trực tiếp từ <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Bài 2.4</a> và <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-2-input-touch">Bài 2.2</a>: bạn sẽ làm chủ <strong>Formik</strong> (<code>initialValues</code>, <code>handleChange</code>, <code>handleBlur</code>, <code>values</code>, <code>errors</code>, <code>touched</code>, <code>isSubmitting</code>), viết <strong>Yup schema</strong> (lược đồ kiểm tra khai báo: <code>string().required().email()</code>, <code>number().min()</code>, <code>matches</code>, <code>oneOf</code>), hiển thị lỗi đúng lúc, so sánh <strong>React Hook Form + Zod</strong>, và chạy thật bản tương đương thuần Node cho từng ca kiểm tra.</p>

<h3>1. Vì sao cần thư viện quản lý form khi màn hình vượt quá vài ô nhập</h3>
<p>Ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Bài 2.4</a>, ta đã dựng gọn một form Thêm/Sửa theo khuôn đề PE <strong>Land Manager</strong> bằng một state nháp và một hàm kiểm tra thuần. Cách làm thủ công đó rất nhanh khi form chỉ có 3–5 ô đơn giản. Bây giờ hãy tưởng tượng Đồ án cuối khoá (Capstone Project) hay việc thực tập OJT yêu cầu màn hình <strong>Đăng ký tài khoản</strong> hoặc <strong>Đặt hàng &amp; giao nhận</strong> 10 ô: họ tên, mã sinh viên FPTU, email, số điện thoại Việt Nam, tuổi, mật khẩu, xác nhận mật khẩu, quận/huyện, mã giảm giá và nút gạt đồng ý điều khoản.</p>
<p>Hãy liên tưởng tới quầy tiếp nhận bệnh nhân của một phòng khám đông khách:</p>
<ul>
<li><strong>Tự quản lý state bằng tay (một mình ôm hết sổ sách):</strong> Bạn cầm cùng lúc 5–7 cuốn sổ: một sổ ghi chữ đang gõ ở từng ô, một sổ đánh dấu xem bệnh nhân đã điền xong rồi rời khỏi ô nào chưa (<code>touched</code>), một sổ ghi danh sách lỗi, một sổ đối chiếu chéo kiểu "mật khẩu nhập lại có khớp mật khẩu gốc không", và một biển báo "Đang xử lý, xin đừng nộp lại" (<code>isSubmitting</code>). Đổi tên một trường thôi là phải đi tìm sửa ở năm chỗ khác nhau.</li>
<li><strong>Formik + Yup (Quản lý quầy form + Cuốn nội quy kiểm tra):</strong> <strong>Formik</strong> đóng vai người quản lý quầy — nó tự theo dõi <code>values</code> (giá trị), <code>errors</code> (lỗi), <code>touched</code> (trạng thái đã rời ô) và <code>isSubmitting</code> (đang gửi), rồi đưa sẵn cho bạn các hàm gắn vào ô nhập (<code>handleChange</code>, <code>handleBlur</code>, <code>handleSubmit</code>). Còn <strong>Yup</strong> là cuốn nội quy — bạn chỉ cần <em>khai báo dữ liệu hợp lệ trông như thế nào</em> trong một schema (lược đồ) tập trung thay vì rải hàng loạt câu lệnh <code>if / else</code> lồng nhau.</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Giao diện React Native</span><span class="lz-v">Các component <code>TextInput</code>, <code>Pressable</code>, <code>KeyboardAvoidingView</code> và dòng chữ báo lỗi <code>&lt;Text&gt;</code> mà người dùng trực tiếp chạm vào.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Bộ máy state Formik</span><span class="lz-v">Giữ tập trung <code>values</code>, <code>errors</code>, <code>touched</code>, <code>isSubmitting</code>; cung cấp <code>handleChange</code>, <code>handleBlur</code>, <code>setFieldValue</code> và <code>handleSubmit</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Lược đồ kiểm tra Yup</span><span class="lz-v">Các luật khai báo (<code>required</code>, <code>email</code>, <code>min</code>, <code>matches</code>, <code>oneOf</code>, <code>transform</code>) tự đối chiếu dữ liệu và trả thông báo lỗi theo từng trường.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Gửi bất đồng bộ &amp; API</span><span class="lz-v">Chỉ chạy khi toàn bộ schema hợp lệ; gửi gói dữ liệu sạch sang backend API (nơi kiểm tra lại lần hai để bảo mật) rồi reset form hoặc chuyển màn.</span></div>
</div>

<p>Nếu cố bỏ qua thư viện form trên màn hình 12 ô, lập trình viên rất hay "đi tắt": quên theo dõi <code>touched</code> (làm form đỏ lòm ngay lúc vừa mở), quên cờ <code>isSubmitting</code> (làm khách bấm đúp tạo 2 đơn hàng trùng trong CSDL), hoặc chép đi chép lại cùng một regex số điện thoại ở ba màn hình khác nhau. Formik + Yup chuẩn hoá trọn bộ những việc này trong một khuôn rõ ràng.</p>

<h3>2. Cốt lõi của Formik trên React Native: initialValues, các hàm xử lý, state và isSubmitting</h3>
<p>Formik hỗ trợ hai cách viết: dạng <strong>component render-prop <code>&lt;Formik&gt;</code></strong> (kinh điển, dùng trong hướng dẫn React Native chính thức và đa số slide trên lớp FPTU) hoặc dạng <strong>hook <code>useFormik()</code></strong> (gọn phẳng, tiện khi cần đọc state form bên ngoài phần <code>return</code> JSX). Cả hai đều dùng chung một bộ khái niệm:</p>

<table>
<thead>
<tr><th>Prop / thuộc tính của Formik</th><th>Kiểu / chữ ký</th><th>Vai trò trên React Native</th></tr>
</thead>
<tbody>
<tr><td><code>initialValues</code> (giá trị khởi đầu)</td><td><code>object</code></td><td>Giá trị ban đầu của mọi ô (vd <code>{ email: &#39;&#39;, age: &#39;&#39; }</code>). Mọi ô <code>TextInput</code> phải khởi tạo bằng <code>string</code>, tuyệt đối không để <code>undefined</code> hay số trần.</td></tr>
<tr><td><code>validationSchema</code> (lược đồ kiểm tra)</td><td>Schema object của Yup</td><td>Nối thẳng một Yup schema vào Formik. Formik tự chạy schema khi người dùng gõ, rời ô hoặc bấm gửi, rồi đổ kết quả lỗi vào <code>errors.&lt;tenO&gt;</code>.</td></tr>
<tr><td><code>onSubmit</code> (hàm xử lý khi nộp)</td><td><code>(values, actions) =&gt; void | Promise</code></td><td><strong>Chỉ chạy khi không còn lỗi nào</strong>. Nhận <code>values</code> và bộ công cụ <code>actions</code> như <code>setSubmitting(false)</code>, <code>resetForm()</code>, <code>setFieldError(field, msg)</code>.</td></tr>
<tr><td><code>values</code> (giá trị hiện tại)</td><td><code>object</code></td><td>Chứa chữ hiện tại của tất cả các ô. Gắn vào <code>TextInput</code> qua <code>value={values.email}</code>.</td></tr>
<tr><td><code>handleChange(&#39;field&#39;)</code> (hàm đổi chữ)</td><td><code>(text) =&gt; void</code></td><td>Cập nhật <code>values[field]</code>. Trên React Native, phải gắn vào <strong><code>onChangeText</code></strong> — KHÔNG gắn vào <code>onChange</code>!</td></tr>
<tr><td><code>handleBlur(&#39;field&#39;)</code> (hàm rời ô)</td><td><code>() =&gt; void</code></td><td>Đánh dấu <code>touched[field] = true</code> khi người dùng bỏ focus khỏi ô nhập. Gắn vào prop <code>onBlur</code> của <code>TextInput</code>.</td></tr>
<tr><td><code>errors</code> (bản đồ lỗi)</td><td><code>object</code></td><td>Chứa câu thông báo lỗi của từng ô sai (vd <code>{ email: &#39;Email khong hop le&#39; }</code>). Khi mọi ô hợp lệ, <code>errors</code> là object rỗng <code>{}</code>.</td></tr>
<tr><td><code>touched</code> (bản đồ ô đã chạm/rời)</td><td><code>object</code></td><td>Chứa giá trị <code>true/false</code> cho biết ô nào người dùng đã từng rời đi hoặc đã bấm Gửi. Luôn ghép cùng <code>errors</code> để báo lỗi đúng lúc.</td></tr>
<tr><td><code>isSubmitting</code> (cờ đang gửi)</td><td><code>boolean</code></td><td>Tự bật <code>true</code> trong lúc <code>onSubmit</code> đang chạy. Dùng để khoá nút <code>Pressable</code> (<code>disabled={isSubmitting}</code>) và hiện vòng xoay <code>ActivityIndicator</code> chống bấm đúp.</td></tr>
<tr><td><code>handleSubmit</code> (kích hoạt nộp form)</td><td><code>() =&gt; void</code></td><td>Đánh dấu mọi ô là <code>touched: true</code>, chạy kiểm tra lại toàn bộ, và chỉ gọi <code>onSubmit</code> nếu hết lỗi. Gắn vào <code>Pressable</code> qua <code>onPress={handleSubmit}</code>.</td></tr>
<tr><td><code>setFieldValue</code> &amp; <code>setFieldTouched</code></td><td><code>(field, val)</code></td><td>Cập nhật thủ công cho những control không phải ô chữ như <code>Switch</code>, nút chọn chip, lịch chọn ngày hay URI ảnh từ <code>ImagePicker</code>.</td></tr>
<tr><td><code>enableReinitialize</code> (nạp lại giá trị gốc)</td><td><code>boolean</code> (mặc định <code>false</code>)</td><td>Bật <code>true</code> ở màn hình Sửa (Edit) khi <code>initialValues</code> thay đổi sau lúc tải xong dữ liệu từ API hoặc đổi mục đang chọn.</td></tr>
</tbody>
</table>

<p>Dưới đây là bộ khung tối giản nhất của Formik trên React Native (mã minh hoạ — máy soạn không cài sẵn <code>formik</code>/<code>yup</code>; bạn sẽ cài trên dự án Expo của mình ở Mục 7):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Khung Formik tối giản trên React Native (chú ý onChangeText, onBlur và Pressable onPress)</span>
import React from &#39;react&#39;;
import { ActivityIndicator, Pressable, Text, TextInput, View } from &#39;react-native&#39;;
import { Formik } from &#39;formik&#39;;
import * as Yup from &#39;yup&#39;;

const loginSchema = Yup.object().shape({
  email: Yup.string().trim().required(&#39;Vui long nhap email&#39;).email(&#39;Email khong hop le&#39;),
  password: Yup.string().required(&#39;Vui long nhap mat khau&#39;).min(8, &#39;Toi thieu 8 ky tu&#39;),
});

export function QuickLoginForm({ onLogin }) {
  return (
    &lt;Formik
      initialValues={{ email: &#39;&#39;, password: &#39;&#39; }}
      validationSchema={loginSchema}
      onSubmit={async (values, { setSubmitting, resetForm }) =&gt; {
        try {
          await onLogin({ email: values.email.trim(), password: values.password });
          resetForm();
        } finally {
          <span class="tok-comment">// Formik v2 tự mở khoá khi async/Promise kết thúc; chỉ bắt buộc gọi tay nếu không trả Promise</span>
          setSubmitting(false);
        }
      }}
    &gt;
      {({
        values,
        errors,
        touched,
        isSubmitting,
        handleChange,
        handleBlur,
        handleSubmit,
      }) =&gt; (
        &lt;View&gt;
          &lt;TextInput
            value={values.email}
            onChangeText={handleChange(&#39;email&#39;)}
            onBlur={handleBlur(&#39;email&#39;)}
            keyboardType=&quot;email-address&quot;
            autoCapitalize=&quot;none&quot;
            placeholder=&quot;an.nv@example.com&quot;
          /&gt;
          {touched.email &amp;&amp; errors.email ? &lt;Text&gt;{errors.email}&lt;/Text&gt; : null}

          &lt;TextInput
            value={values.password}
            onChangeText={handleChange(&#39;password&#39;)}
            onBlur={handleBlur(&#39;password&#39;)}
            secureTextEntry
            placeholder=&quot;Mat khau&quot;
          /&gt;
          {touched.password &amp;&amp; errors.password ? &lt;Text&gt;{errors.password}&lt;/Text&gt; : null}

          &lt;Pressable onPress={handleSubmit} disabled={isSubmitting}&gt;
            {isSubmitting ? &lt;ActivityIndicator /&gt; : &lt;Text&gt;Dang nhap&lt;/Text&gt;}
          &lt;/Pressable&gt;
        &lt;/View&gt;
      )}
    &lt;/Formik&gt;
  );
}</code></pre>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Người dùng gõ hoặc rời ô</span><span class="lz-d"><code>onChangeText={handleChange(&#39;email&#39;)}</code> cập nhật <code>values.email</code>; <code>onBlur={handleBlur(&#39;email&#39;)}</code> bật <code>touched.email = true</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Yup kiểm theo schema</span><span class="lz-d">Formik đẩy <code>values</code> qua <code>validationSchema</code> và điền các câu thông báo sai vào object <code>errors</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Giao diện báo lỗi lịch sự</span><span class="lz-d">Chỉ những ô thoả đồng thời <code>touched[k] &amp;&amp; errors[k]</code> mới đổi viền đỏ và hiện dòng chữ lỗi ngay bên dưới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Người dùng bấm Gửi</span><span class="lz-d"><code>handleSubmit</code> tự đánh dấu MỌI ô là <code>touched</code> và kiểm lại. Còn dù chỉ 1 lỗi, <code>onSubmit</code> bị chặn và toàn bộ lỗi còn sót đều lộ ra.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Gửi bất đồng bộ &amp; mở khoá</span><span class="lz-d">Nếu hợp lệ, <code>isSubmitting</code> bật <code>true</code> (khoá nút) và <code>onSubmit</code> chạy. Khi <code>onSubmit</code> là <code>async</code> (trả về Promise), Formik v2 tự đặt <code>isSubmitting = false</code> lúc Promise kết thúc; bạn chỉ cần gọi <code>setSubmitting(false)</code> thủ công khi không trả về Promise.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn <code>handleChange(&#39;email&#39;)</code> vào <code>onChange</code> thay vì <code>onChangeText</code> trên React Native.</strong> Vì quen tay từ React web (<a href="/academy/courses/front-end-web-development-with-react">FER202</a>), rất nhiều bạn viết <code>&lt;TextInput onChange={handleChange(&#39;email&#39;)} /&gt;</code>. Trên React Native, <code>onChange</code> phát ra đối tượng sự kiện native (<code>{ nativeEvent: { text } }</code>) không có thuộc tính DOM kiểu <code>e.target.value</code>, nên gõ phím sẽ đứng im hoặc báo lỗi! Hãy nhớ bộ ba chuẩn trên di động: <strong><code>onChangeText={handleChange(&#39;email&#39;)}</code></strong>, <strong><code>onBlur={handleBlur(&#39;email&#39;)}</code></strong> và <strong><code>&lt;Pressable onPress={handleSubmit}&gt;</code></strong>.</p></div>

<h3>3. Viết lược đồ Yup theo kiểu khai báo: string, number, matches regex và oneOf</h3>
<p><strong>Yup</strong> là thư viện xây dựng lược đồ (schema builder) dùng để ép kiểu và kiểm tra dữ liệu trong JavaScript. Thay vì viết dây dưa hàng chục câu <code>if (!email.includes(&#39;@&#39;))</code>, bạn nối chuỗi các quy tắc đọc như tiếng Anh ngay bên trong <code>Yup.object().shape({ ... })</code>. Mỗi hàm kiểm tra đều nhận câu thông báo lỗi tiếng Việt ở tham số cuối — hãy luôn tự truyền câu lỗi thân thiện để app không bao giờ lộ dòng tiếng Anh thô kiểu <code>age must be greater than or equal to 16</code>.</p>

<table>
<thead>
<tr><th>Chuỗi luật Yup</th><th>Kiểm tra điều gì</th><th>Điểm dễ vấp trên React Native</th></tr>
</thead>
<tbody>
<tr><td><code>Yup.string().trim().required(&#39;...&#39;).min(2).max(60)</code></td><td>Chuỗi không được rỗng sau khi cắt khoảng trắng hai đầu, độ dài nằm trong giới hạn.</td><td>Nếu quên <code>.trim()</code>, gõ <code>"   "</code> (3 dấu cách) vẫn lọt qua <code>.required()</code>! Luôn đặt <code>.trim()</code> trước <code>.required()</code>, và đặt <code>.required()</code> TRƯỚC <code>.min()</code>/<code>.max()</code> vì thứ tự trong chuỗi quyết định thông báo nào hiện ra trước khi ô rỗng (trừ ô mật khẩu nếu muốn cho phép dấu cách).</td></tr>
<tr><td><code>Yup.string().trim().lowercase().required(&#39;...&#39;).email(&#39;...&#39;)</code></td><td>Chuẩn hoá chữ thường, chặn rỗng và kiểm tra định dạng email hợp lệ.</td><td>Riêng <code>.email()</code> vẫn cho phép chuỗi rỗng đi qua nếu thiếu <code>.required()</code>; đặt <code>.required()</code> trước <code>.email()</code> để ô trống báo "bắt buộc". Yup chỉ đổi chữ thường khi bạn khai báo rõ <code>.lowercase()</code>.</td></tr>
<tr><td><code>Yup.number().transform(...).typeError(&#39;...&#39;).required(&#39;...&#39;).integer().min(16).max(99)</code></td><td>Kiểm tra số hợp lệ, bắt buộc nhập, số nguyên và khoảng giá trị nhỏ nhất / lớn nhất.</td><td><code>TextInput</code> luôn trả về <code>string</code>! Chuỗi rỗng <code>""</code> bị Yup ép thành <code>NaN</code> và ném lỗi kiểu dữ liệu tiếng Anh rất xấu nếu bạn không thêm <code>.transform()</code> (biến <code>""</code> thành <code>undefined</code> và đổi dấu phẩy thập phân) kèm <code>.typeError()</code> đặt trước <code>.required()</code>.</td></tr>
<tr><td><code>Yup.string().trim().required(&#39;...&#39;).matches(regex, &#39;...&#39;)</code></td><td>Đối chiếu chuỗi với biểu thức chính quy (regex — vd số điện thoại Việt Nam, mã sinh viên FPTU, mật khẩu mạnh).</td><td>Mặc định <code>.matches()</code> báo sai với chuỗi rỗng — hãy đặt <code>.required()</code> TRƯỚC <code>.matches()</code> cho ô bắt buộc (để ô rỗng báo "Vui lòng nhập..." thay vì lỗi regex), hoặc truyền <code>{ excludeEmptyString: true }</code> nếu ô là tuỳ chọn.</td></tr>
<tr><td><code>Yup.string().required(&#39;...&#39;).oneOf([Yup.ref(&#39;password&#39;)], &#39;...&#39;)</code></td><td>Bắt buộc giá trị nằm trong danh sách cho phép hoặc khớp động với một ô khác qua <code>Yup.ref()</code>.</td><td>Đặt <code>.required()</code> trước <code>.oneOf()</code> để ô xác nhận bỏ trống báo "bắt buộc" thay vì "không khớp". Dùng cho CẢ ô "Xác nhận mật khẩu" (<code>[Yup.ref(&#39;password&#39;)]</code>) lẫn danh sách cố định dạng enum (<code>.oneOf([&#39;Residential&#39;, &#39;Commercial&#39;, &#39;Agricultural&#39;])</code>).</td></tr>
<tr><td><code>Yup.string().when(&#39;otherField&#39;, { is: true, then: (schema) =&gt; schema.required(&#39;Vui long nhap ma so thue&#39;) })</code></td><td>Luật có điều kiện: chỉ bật khi một ô khác thoả điều kiện (vd chỉ bắt nhập mã số thuế nếu người dùng bật công tắc "Xuất hoá đơn VAT").</td><td>Từ <strong>Yup v1</strong> (bản cài bằng <code>npx expo install yup</code>), <code>then</code> và <code>otherwise</code> BẮT BUỘC phải là hàm <code>(schema) =&gt; ...</code> — cú pháp cũ v0.32 <code>then: Yup.string().required()</code> sẽ báo lỗi. Giữ luật điều kiện gọn và test Node cả hai nhánh bật/tắt.</td></tr>
</tbody>
</table>

<p>Dưới đây là toàn bộ Yup schema hoàn chỉnh cho màn hình <strong>Đăng ký tài khoản sinh viên</strong> phủ đủ mọi luật trong Buổi 17:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Yup schema phủ đủ string().trim().required().email(), number().min(), matches() và oneOf(Yup.ref())</span>
import * as Yup from &#39;yup&#39;;

const VN_PHONE_REGEX = /^0[35789]&#92;d{8}$/;
const FPTU_CODE_REGEX = /^(SE|SS|SA|IA|AI)&#92;d{6}$/i;
const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*&#92;d).{8,}$/;

<span class="tok-comment">// Hàm transform số dùng chung: cắt khoảng trắng, đổi dấu phẩy thập phân ("15,5" -&gt; 15.5), đổi "" -&gt; undefined</span>
export function transformDecimalInput(_value, originalValue) {
  if (typeof originalValue === &#39;string&#39;) {
    const cleaned = originalValue.trim().replace(&#39;,&#39;, &#39;.&#39;);
    if (cleaned === &#39;&#39;) return undefined;
    if (!/^-?&#92;d+(&#92;.&#92;d+)?$/.test(cleaned)) return Number.NaN;
    return Number(cleaned);
  }
  return _value;
}

export const registerSchema = Yup.object().shape({
  fullName: Yup.string()
    .trim()
    .required(&#39;Vui long nhap ho ten&#39;)
    .min(2, &#39;Ho ten toi thieu 2 ky tu&#39;)
    .max(60, &#39;Ho ten toi da 60 ky tu&#39;),

  studentCode: Yup.string()
    .trim()
    .uppercase()
    .required(&#39;Vui long nhap ma sinh vien&#39;)
    .matches(FPTU_CODE_REGEX, &#39;Ma SV phai dang SE180123 (SE/SS/SA/IA/AI + 6 so)&#39;),

  email: Yup.string()
    .trim()
    .lowercase()
    .required(&#39;Vui long nhap email&#39;)
    .email(&#39;Email khong dung dinh dang&#39;),

  phone: Yup.string()
    .trim()
    .required(&#39;Vui long nhap so dien thoai&#39;)
    .matches(VN_PHONE_REGEX, &#39;SDT Viet Nam gom 10 so bat dau bang 03/05/07/08/09&#39;),

  age: Yup.number()
    .transform(transformDecimalInput)
    .typeError(&#39;Tuoi phai la mot so hop le&#39;)
    .required(&#39;Vui long nhap tuoi&#39;)
    .integer(&#39;Tuoi phai la so nguyen&#39;)
    .min(16, &#39;Tuoi toi thieu la 16&#39;)
    .max(99, &#39;Tuoi toi da la 99&#39;),

  password: Yup.string()
    .required(&#39;Vui long nhap mat khau&#39;)
    .min(8, &#39;Mat khau toi thieu 8 ky tu&#39;)
    .matches(
      STRONG_PASSWORD_REGEX,
      &#39;Mat khau can it nhat 1 chu hoa, 1 chu thuong va 1 chu so&#39;,
    ),

  confirmPassword: Yup.string()
    .required(&#39;Vui long nhap lai mat khau&#39;)
    .oneOf([Yup.ref(&#39;password&#39;)], &#39;Mat khau xac nhan khong khop&#39;),
});</code></pre>

<p>Hai điểm mấu chốt trong <code>registerSchema</code> ở trên: thứ nhất, <strong>thứ tự trong chuỗi quyết định thông báo nào hiện ra</strong> — Formik chỉ lấy lỗi đầu tiên mà Yup gặp trên mỗi trường, nên đặt <code>.required()</code> ngay sau <code>.trim()</code> (trước <code>.min()</code>, <code>.matches()</code>, <code>.oneOf()</code>) giúp ô bỏ trống luôn báo đúng <code>"Vui long nhap..."</code> thay vì báo lỗi độ dài hay regex. Thứ hai, <strong>Yup chỉ cắt khoảng trắng, viết hoa/thường hay đổi dấu phẩy thập phân khi schema có khai báo rõ</strong> (<code>.trim()</code>, <code>.uppercase()</code>, <code>.lowercase()</code>, <code>.transform(transformDecimalInput)</code>) — cờ <code>/i</code> trên regex chỉ cho phép khớp không phân biệt hoa thường chứ không tự đổi chữ. Và vì Formik truyền <code>values</code> thô vào <code>onSubmit</code>, hãy gọi <code>registerSchema.cast(values)</code> để áp dụng trọn bộ biến đổi này trước khi gửi API.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lỗi <code>NaN</code> tiếng Anh khó hiểu khi ghép <code>Yup.number()</code> với <code>TextInput</code> rỗng.</strong> Vì <code>TextInput</code> luôn giữ <code>""</code> lúc trống, nếu bạn viết <code>Yup.number().required(&#39;Vui long nhap tuoi&#39;)</code> mà KHÔNG có <code>.transform()</code>, Yup sẽ ép <code>""</code> thành <code>NaN</code> rồi bắn ra câu lỗi mặc định kiểu <code>age must be a &#96;number&#96; type, but the final value was: &#96;NaN&#96;</code>! Luôn thêm <code>.transform(transformDecimalInput)</code> (đổi <code>""</code> thành <code>undefined</code> và chuẩn hoá dấu phẩy thập phân như <code>"15,5"</code> thành <code>15.5</code>) CÙNG <code>.typeError(&#39;...&#39;)</code> trước <code>.required()</code> để ô trống báo đúng <code>required</code>, còn chữ bậy như <code>"twenty"</code> báo đúng <code>typeError</code>.</p></div>

<h4>Chạy thật từng ca kiểm tra bằng Node (bản hàm thuần tương đương Yup schema)</h4>
<p>Nhắc lại: máy soạn không cài gói <code>formik</code> hay <code>yup</code>, nên ta viết lại nguyên vẹn cùng bộ luật kiểm tra đó thành hàm thuần JavaScript trong <code>chay/mma301-d2-5-formik-yup/validationRules.mjs</code> (gồm cả <code>parseNumericText</code> xử lý chuỗi rỗng/dấu phẩy thập phân và mọi luật regex/biên số/<code>oneOf</code>), rồi chạy thử 5 tình huống trong <code>01-yup-rules-cases.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/mma301-d2-5-formik-yup/01-yup-rules-cases.mjs</span>
import { validateRegistration } from &#39;./validationRules.mjs&#39;;

<span class="tok-comment">// Chạy 5 ca: (1) rỗng/toàn dấu cách, (2) sai email/regex/typeError/oneOf,</span>
<span class="tok-comment">// (3a) tuổi thập phân rớt integer(), (3b) tuổi 15 rớt min(16), (4) dữ liệu sạch chuẩn hoá.</span>
for (const tc of testCases) {
  const res = validateRegistration(tc.input);
  console.log(&#39;=== &#39; + tc.name + &#39; ===&#39;);
  console.log(&#39;isValid:&#39;, res.isValid);
  <span class="tok-comment">// in [ERR] cho từng ô sai hoặc [OK] kèm object đã chuẩn hoá</span>
}</code></pre>
<p>Output chạy thật khi gõ <code>node chay/mma301-d2-5-formik-yup/01-yup-rules-cases.mjs</code>:</p>
<div class="out">=== Case 1: All empty or whitespace-only (string().trim().required()) ===
isValid: false
  [ERR] fullName: Vui long nhap ho ten
  [ERR] studentCode: Vui long nhap ma sinh vien
  [ERR] email: Vui long nhap email
  [ERR] phone: Vui long nhap so dien thoai
  [ERR] age: Vui long nhap tuoi
  [ERR] password: Vui long nhap mat khau
  [ERR] confirmPassword: Vui long nhap lai mat khau

=== Case 2: Bad formats (email, matches regex, number typeError, oneOf mismatch) ===
isValid: false
  [ERR] fullName: Ho ten toi thieu 2 ky tu
  [ERR] studentCode: Ma SV phai dang SE180123 (SE/SS/SA/IA/AI + 6 so)
  [ERR] email: Email khong dung dinh dang
  [ERR] phone: SDT Viet Nam gom 10 so bat dau bang 03/05/07/08/09
  [ERR] age: Tuoi phai la mot so hop le
  [ERR] password: Mat khau can it nhat 1 chu hoa, 1 chu thuong va 1 chu so
  [ERR] confirmPassword: Mat khau xac nhan khong khop

=== Case 3a: Decimal age fails integer() check ===
isValid: false
  [ERR] age: Tuoi phai la so nguyen

=== Case 3b: Integer age below boundary fails number().min(16) ===
isValid: false
  [ERR] age: Tuoi toi thieu la 16

=== Case 4: Valid input with outer whitespace and lowercase code (normalized) ===
isValid: true
  [OK] cleaned: {"fullName":"Nguyen Van An","studentCode":"SE180123","email":"an.nv@example.com","phone":"0912345678","age":21,"password":"***","confirmPassword":"***"}</div>

<p>Đọc kỹ từng ca từ Case 1 tới Case 4: ở Case 1, nhờ <code>.required()</code> nằm ngay sau <code>.trim()</code> (và sau <code>.typeError()</code> ở <code>age</code>), cả 7 ô rỗng/toàn dấu cách đều báo gọn <code>"Vui long nhap..."</code> thay vì lỗi độ dài/regex hay lỗi <code>NaN</code>; ở Case 2, <code>age: "twenty"</code> kích hoạt đúng <code>typeError</code>, còn đầu số <code>0123456789</code> bị regex số di động Việt Nam chặn lại; ở Case 3a và 3b, <code>15.5</code> và <code>15</code> lần lượt bị bắt bởi <code>integer()</code> và <code>min(16)</code>; còn ở Case 4, khoảng trắng thừa hai đầu tự được cắt sạch, <code>se180123</code> đổi thành <code>SE180123</code> (nhờ <code>.uppercase()</code>), <code>An.NV@Example.com</code> thành <code>an.nv@example.com</code> (nhờ <code>.lowercase()</code>) và <code>" 21 "</code> (kể cả số có dấu phẩy kiểu <code>"15,5"</code>) được ép gọn qua <code>transformDecimalInput</code>. Nhắc lại: Yup chỉ thực hiện các phép biến đổi này khi schema có khai báo rõ.</p>

<h3>4. Hiện lỗi đúng lúc: touched, handleBlur và khoá chống bấm đúp isSubmitting</h3>
<p>Không gì khiến một app di động trông nghiệp dư nhanh bằng một <strong>form "nóng tính"</strong>: người dùng vừa mở màn Đăng ký, mới chạm vào ô đầu tiên và gõ đúng chữ <code>a</code> thì cả bảy ô đồng loạt đỏ rực kêu ầm lên "Email sai! Thiếu số điện thoại! Thiếu mật khẩu!" khi họ thậm chí chưa chạm tới các ô kia.</p>
<p>Hãy tưởng tượng một giám thị phòng thi đứng sau lưng bạn và hét "SAI RỒI!" ngay khi bạn mới viết được nửa câu đầu tiên. Giám thị lịch sự sẽ chờ bạn chuyển sang câu tiếp theo (<code>onBlur</code> — rời ô) hoặc lúc bạn nộp bài (<code>onSubmit</code>) rồi mới chấm. Hành vi lịch sự đó chính là ý nghĩa của đối tượng <code>touched</code> trong Formik.</p>

<p><img src="https://media.cuongthai.com/images/academy/MMA301/mma301-d2-5-formik-yup-a1.webp" alt="So sánh hai chiếc điện thoại đặt cạnh nhau: bên trái hiện lỗi không kiểm tra touched làm cả năm ô trống đỏ rực cùng lúc; bên phải dùng touched chỉ báo lỗi ở đúng ô người dùng vừa rời đi có dữ liệu sai, còn các ô chưa chạm giữ nguyên màu trung tính"></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trạng thái 1</span><span class="lz-t">Mới mở (Pristine)</span><span class="lz-d"><code>touched.email === false</code>. Dù bên trong <code>errors.email</code> đã có lỗi bắt buộc, màn hình vẫn sạch sẽ không hiện chữ đỏ.</span></div>
<div class="lz-step"><span class="lz-k">Trạng thái 2</span><span class="lz-t">Đang gõ trong ô</span><span class="lz-d">Người dùng gõ dở <code>"an@"</code>. <code>touched.email</code> vẫn là <code>false</code> nên app im lặng chờ họ gõ hết.</span></div>
<div class="lz-step"><span class="lz-k">Trạng thái 3</span><span class="lz-t">Rời ô khi còn sai</span><span class="lz-d">Người dùng chạm sang ô khác → <code>handleBlur(&#39;email&#39;)</code> bật <code>touched.email = true</code> → CHỈ ô <code>email</code> đổi viền đỏ và hiện lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Trạng thái 4</span><span class="lz-t">Sửa đúng hoặc bấm Gửi</span><span class="lz-d">Sửa đúng <code>email</code> là lỗi biến mất ngay lập tức. Còn khi bấm Gửi, Formik đánh dấu MỌI ô <code>touched: true</code> để các ô còn bỏ trống đồng loạt hiện lỗi.</span></div>
</div>

<p>Trong JSX, toàn bộ quy tắc trên gói gọn trong một hàm nhỏ bạn nên đặt ở đầu mọi màn hình Formik:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Luôn chặn cả viền đỏ LẪN dòng lỗi &lt;Text&gt; bằng điều kiện (touched[field] &amp;&amp; errors[field])</span>
const showErr = (field) =&gt; Boolean(touched[field] &amp;&amp; errors[field]);

&lt;TextInput
  value={values.email}
  onChangeText={handleChange(&#39;email&#39;)}
  onBlur={handleBlur(&#39;email&#39;)}
  style&#61;{[styles.input, showErr(&#39;email&#39;) &amp;&amp; styles.inputError]}
/&gt;
{showErr(&#39;email&#39;) ? &lt;Text style&#61;{styles.errorText}&gt;{errors.email}&lt;/Text&gt; : null}</code></pre>

<p>Hãy xem máy trạng thái này chạy thật từng bước bằng Node qua bộ mô phỏng Formik thuần JS (<code>createFormController</code> trong <code>chay/mma301-d2-5-formik-yup/validationRules.mjs</code>, chạy bằng <code>02-touched-lifecycle.mjs</code> — ghi rõ đây là bản giả lập đúng hợp đồng của Formik để bạn nhìn tận mắt từng bước chuyển trạng thái):</p>
<div class="out">--- Step 1: Mount (touched all false) ---
internalErrors=7 | visibleErrors=0 | isSubmitting=false
  [SHOW] (none - calm UI)
--- Step 2: Typing email="an@" (focused, not blurred yet) ---
internalErrors=7 | visibleErrors=0 | isSubmitting=false
  [SHOW] (none - calm UI)
--- Step 3: After handleBlur("email") -> touched.email=true ---
internalErrors=7 | visibleErrors=1 | isSubmitting=false
  [SHOW] email: Email khong dung dinh dang
--- Step 4: User fixes email="an.nv@example.com" ---
internalErrors=6 | visibleErrors=0 | isSubmitting=false
  [SHOW] (none - calm UI)
Step 5 filled values: email="an.nv@example.com", fullName="Nguyen Van An", password="Secure123", confirmPassword="Secure999" (studentCode/phone/age empty)
Step 5 submit result: validation_failed
--- Step 5: After early Submit (all fields marked touched) ---
internalErrors=4 | visibleErrors=4 | isSubmitting=false
  [SHOW] studentCode: Vui long nhap ma sinh vien
  [SHOW] phone: Vui long nhap so dien thoai
  [SHOW] age: Vui long nhap tuoi
  [SHOW] confirmPassword: Mat khau xac nhan khong khop
--- Step 6: Valid double-tap test ---
Second tap while in flight: {"status":"blocked","reason":"already_submitting"}
First tap final result: {"status":"submitted","response":{"ok":true,"requestNo":1,"email":"an.nv@example.com"}}
Total fakeRegisterApi calls: 1
--- Step 7: After submit completes and resetForm() runs ---
internalErrors=7 | visibleErrors=0 | isSubmitting=false
  [SHOW] (none - calm UI)</div>

<p>Nhìn dấu vết chạy mô phỏng từ <code>02-touched-lifecycle.mjs</code> (Bước 1 tới Bước 7): dù <code>internalErrors</code> ngay lúc mở là 7, số lỗi hiển thị <code>visibleErrors</code> vẫn giữ bằng <code>0</code> cho tới khi người dùng rời ô (Bước 3). Trước khi bấm Gửi sớm ở Bước 5, kịch bản đã sửa xong <code>email="an.nv@example.com"</code> (Bước 4) và điền thêm <code>fullName="Nguyen Van An"</code>, <code>password="Secure123"</code>, cùng <code>confirmPassword="Secure999"</code>, còn <code>studentCode</code>, <code>phone</code> và <code>age</code> vẫn bỏ trống — vì vậy <code>internalErrors</code> giảm từ 6 xuống <strong>4</strong> (3 ô trống + 1 ô xác nhận mật khẩu lệch), và cú bấm Gửi sớm bật toàn bộ 4 lỗi thành <code>visibleErrors=4</code>. Tới Bước 6, hai cú chạm liên tiếp xảy ra sát nhau, nhưng <code>Total fakeRegisterApi calls: 1</code> vì cờ <code>isSubmitting</code> đã chặn cú bấm thứ hai. Cuối cùng ở Bước 7, <code>resetForm()</code> xoá sạch cả <code>values</code> lẫn <code>touched</code>. Lưu ý quan trọng khi đem vào app thật: <strong>Formik + Yup thật chạy kiểm tra bất đồng bộ (async)</strong> vì Yup trả về Promise, nên <code>errors</code> cập nhật trễ một nhịp render của React chứ không đổi đồng bộ ngay dòng sau <code>handleChange</code> như bản mô phỏng đồng bộ <code>createFormController</code> này.</p>

<div class="callout ok"><p><strong>Mẹo chỉnh nhịp kiểm tra của Formik:</strong> Mặc định Formik bật <code>validateOnChange={true}</code> và <code>validateOnBlur={true}</code> (còn <code>validateOnMount={false}</code>). Hãy giữ nguyên mặc định này! Vì lỗi đã bị chặn bởi <code>touched</code>, người dùng gõ lần đầu không bị làm phiền, rời ô nếu sai sẽ thấy lỗi, và nhờ <code>validateOnChange={true}</code>, ngay khi họ sửa đúng chữ đó thì dòng đỏ <em>biến mất ngay lập tức</em> mà không cần phải rời ô lần nữa.</p></div>

<h3>5. Nâng cấp form Sửa (Edit) với useFormik, enableReinitialize, setFieldValue — và góc nhìn bảo mật</h3>
<p>Còn nhớ form Thêm/Sửa <strong>Land Manager</strong> ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Bài 2.4</a> không? Khi người dùng chạm vào một thẻ lô đất có sẵn để sửa, hai nhu cầu mới lập tức xuất hiện:</p>
<ol>
<li><strong>Đổi các trường số từ CSDL sang chuỗi + bật <code>enableReinitialize: true</code>:</strong> API trả về <code>{ areaSqm: 120.5, priceBillion: 4.2 }</code> dạng <code>number</code>, trong khi <code>TextInput</code> cần <code>string</code> (<code>"120.5"</code>, <code>"4.2"</code>). Ta đưa <code>parcelToFormValues(editingParcel)</code> vào <code>initialValues</code> và bật <strong><code>enableReinitialize: true</code></strong> để Formik tự nạp lại dữ liệu mỗi khi <code>editingParcel</code> thay đổi!</li>
<li><strong>Control không phải ô chữ phải dùng <code>setFieldValue</code>:</strong> Thanh chọn loại đất dạng chip (<code>Residential</code> / <code>Commercial</code> / <code>Agricultural</code>), nút gạt <code>Switch</code> hay ảnh từ thư viện không có sự kiện <code>onChangeText</code>. Bạn gọi thẳng <code>formik.setFieldValue(&#39;category&#39;, cat)</code> trong <code>onPress</code> của chip.</li>
</ol>

<p>Dưới đây là bản nâng cấp sang <code>useFormik</code> + Yup (tệp đầy đủ lưu tại <code>chay/mma301-d2-5-formik-yup/app/LandFormikFormScreen.js</code> — mã minh hoạ):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/mma301-d2-5-formik-yup/app/LandFormikFormScreen.js</span>
import { useFormik } from &#39;formik&#39;;
import * as Yup from &#39;yup&#39;;
import { LAND_CATEGORIES, parcelToFormValues } from &#39;../validationRules.mjs&#39;;

function transformDecimalInput(_value, originalValue) {
  if (typeof originalValue === &#39;string&#39;) {
    const cleaned = originalValue.trim().replace(&#39;,&#39;, &#39;.&#39;);
    if (cleaned === &#39;&#39;) return undefined;
    if (!/^-?&#92;d+(&#92;.&#92;d+)?$/.test(cleaned)) return Number.NaN;
    return Number(cleaned);
  }
  return _value;
}

const landParcelSchema = Yup.object().shape({
  title: Yup.string().trim().required(&#39;Bat buoc&#39;).min(3, &#39;Toi thieu 3 ky tu&#39;).max(80),
  areaSqm: Yup.number()
    .transform(transformDecimalInput)
    .typeError(&#39;Dien tich phai la so hop le&#39;)
    .required(&#39;Dien tich la bat buoc&#39;)
    .min(10, &#39;Toi thieu 10 m2&#39;)
    .max(50000, &#39;Toi da 50000 m2&#39;),
  priceBillion: Yup.number()
    .transform(transformDecimalInput)
    .typeError(&#39;Gia ban phai la so hop le&#39;)
    .required(&#39;Gia ban la bat buoc&#39;)
    .moreThan(0, &#39;Gia ban phai lon hon 0&#39;)
    .max(500, &#39;Toi da 500 ty&#39;),
  contactPhone: Yup.string().trim().required(&#39;Bat buoc&#39;).matches(/^0[35789]&#92;d{8}$/, &#39;SDT khong hop le&#39;),
  category: Yup.string().required(&#39;Bat buoc&#39;).oneOf(LAND_CATEGORIES, &#39;Loai dat khong hop le&#39;),
});

<span class="tok-comment">// Bên trong component:</span>
const formik = useFormik({
  initialValues: parcelToFormValues(editingParcel),
  enableReinitialize: true,
  validationSchema: landParcelSchema,
  onSubmit: async (values, { setSubmitting, resetForm }) =&gt; {
    try {
      const castPayload = landParcelSchema.cast(values, { stripUnknown: true });
      await onSaved?.(castPayload, editingParcel?.id ?? null);
      if (!editingParcel) resetForm();
    } finally {
      <span class="tok-comment">// Formik v2 tự mở khoá khi async/Promise kết thúc; chỉ bắt buộc gọi tay nếu không trả Promise</span>
      setSubmitting(false);
    }
  },
});</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên <code>enableReinitialize: true</code> trên màn Sửa HOẶC quên <code>setSubmitting(false)</code> khi <code>onSubmit</code> không trả về Promise.</strong> Thiếu <code>enableReinitialize: true</code>, Formik chỉ đọc <code>initialValues</code> đúng một lần lúc mount — nên nếu dữ liệu lô đất tải từ API về chậm một nhịp hoặc bạn bấm sang sửa lô B, ô nhập sẽ vẫn trống trơn hoặc dính cứng dữ liệu lô A! Thứ hai, cần hiểu đúng cơ chế <code>isSubmitting</code> trong Formik v2: <strong>khi <code>onSubmit</code> là <code>async</code> hoặc trả về Promise, Formik tự đặt <code>isSubmitting = false</code> ngay khi Promise kết thúc; bạn chỉ cần gọi <code>setSubmitting(false)</code> thủ công khi <code>onSubmit</code> KHÔNG trả về Promise</strong> (ví dụ dùng callback, <code>setTimeout</code>, hoặc gọi <code>fetch(...).then(...)</code> mà quên <code>return</code>). Nếu viết kiểu không trả Promise mà quên gọi <code>setSubmitting(false)</code> (nhất là nhánh lỗi), cờ <code>isSubmitting</code> sẽ kẹt <code>true</code> mãi mãi khiến nút Gửi bị đóng băng.</p></div>

<div class="callout danger">
<p><strong>Góc kẻ xấu &amp; bảo mật — Formik + Yup bảo vệ trải nghiệm (UX), KHÔNG BAO GIỜ bảo vệ được CSDL!</strong></p>
<p>Điều gì xảy ra nếu kẻ xấu muốn đăng một lô đất giá âm <code>priceBillion: -1</code> hoặc nhét thêm trường <code>role: "admin"</code>, <code>isApproved: true</code> vào gói tin POST? Họ <strong>không hề cần phá app React Native</strong> — họ chỉ cần soi địa chỉ API (hoặc dùng <code>curl</code> / Postman) rồi bắn thẳng JSON bẩn lên server, bỏ qua hoàn toàn Formik lẫn Yup trên điện thoại!</p>
<ul>
<li><strong>Lỗ hổng Mass Assignment (ghi đè trường ngoài ý muốn):</strong> Nếu backend Express viết thẳng <code>Model.create(req.body)</code> mà không lọc trường thừa, các khoá như <code>role: "admin"</code> sẽ chui thẳng vào cơ sở dữ liệu. Hãy luôn kiểm tra lại bằng schema ở backend (xem môn <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-5-3-middleware">Node.js Bài 5.3 — Middleware Express</a>) và loại bỏ trường lạ (<code>stripUnknown: true</code> trong Yup hoặc danh sách trường được phép).</li>
<li><strong>Bẫy ReDoS (từ chối dịch vụ bằng biểu thức chính quy):</strong> Tránh viết regex lồng lượng từ kiểu <code>/^(a+)+$/</code> trong <code>.matches()</code>. Khi gặp chuỗi dài cố tình tạo ra, cơ chế quay lui (catastrophic backtracking) sẽ làm treo cứng luồng JS trên điện thoại — và nếu dùng chung regex đó trên server Node.js, nó treo luôn cả Event Loop! Luôn giới hạn độ dài chuỗi bằng <code>.max(...)</code> và viết regex tuyến tính đơn giản.</li>
<li><strong>Dữ liệu nhạy cảm:</strong> Tuyệt đối không lưu mật khẩu thô từ Formik vào <code>AsyncStorage</code> (sẽ học kỹ ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d4-3-asyncstorage">Bài 4.3</a>); chỉ gửi qua HTTPS tới API xác thực và xoá sạch state ngay sau khi đăng nhập/đăng ký.</li>
</ul>
</div>

<p>Chạy thật <code>node chay/mma301-d2-5-formik-yup/03-edit-form-and-security.mjs</code> để nhìn tận mắt CẢ cơ chế ép chuỗi chế độ Sửa LẪN lớp phòng thủ backend chặn dữ liệu bẩn và tước bỏ trường leo thang quyền:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/mma301-d2-5-formik-yup/03-edit-form-and-security.mjs</span>
import { parcelToFormValues, validateAndStripLandPayload } from &#39;./validationRules.mjs&#39;;

<span class="tok-comment">// Phần A: Chế độ Sửa đổi trường số sang string cho TextInput, chuẩn hoá "135,5" -&gt; 135.5</span>
<span class="tok-comment">// Phần B &amp; C: Kẻ xấu gửi giá âm + trường lạ (role: "admin", isApproved: true) thẳng lên API</span>
const sanitized = validateAndStripLandPayload(sneakyRequestBody);</code></pre>
<div class="out">=== PART A: Edit mode (enableReinitialize + string coercion) ===
Initial Formik values: {"title":"Lo goc Khu B","areaSqm":"120.5","priceBillion":"4.2","contactPhone":"0912345678","category":"Residential"}
Types check: areaSqm=string, priceBillion=string
Edit validation isValid: true
Clean API payload: {"title":"Lo goc Khu B","areaSqm":135.5,"priceBillion":4.8,"contactPhone":"0912345678","category":"Commercial"}

=== PART B: Attacker bypasses React Native Formik/Yup via curl ===
Backend isValid: false
Stripped unknown fields: ["role","isApproved"]
  [BACKEND ERR] areaSqm: Dien tich phai tu 10 den 50000 m2
  [BACKEND ERR] priceBillion: Gia ban phai lon hon 0 va toi da 500 ty
  [BACKEND ERR] category: Loai dat phai thuoc Residential, Commercial hoac Agricultural

=== PART C: Valid fields + hidden privilege-escalation fields ===
Backend isValid: true
Stripped unknown fields: ["role","ownerId"]
Safe payload written to DB: {"title":"Lo dat hop le","areaSqm":100,"priceBillion":3.5,"contactPhone":"0987654321","category":"Residential"}</div>

<h3>6. So sánh Formik + Yup với React Hook Form + Zod: khi nào chọn cặp nào</h3>
<p>Ở MMA301 (Buổi 17), giáo trình FPTU dạy <strong>Formik + Yup</strong> vì tư duy controlled input rất dễ nối từ những gì bạn vừa học ở Bài 2.4 và hiện vẫn có rất nhiều dự án React/React Native doanh nghiệp đang chạy nó. Song song đó, nhiều nhóm làm TypeScript hiện đại lại ưa chuộng cặp <strong>React Hook Form (RHF) + Zod</strong>. Nắm rõ bảng so sánh dưới đây giúp bạn vừa làm bài thi MMA301 chắc tay, vừa trả lời tự tin khi đi phỏng vấn OJT.</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Formik + Yup</th><th>React Hook Form + Zod</th></tr>
</thead>
<tbody>
<tr><td>Cơ chế render</td><td>Controlled state theo từng phím bấm (<code>values</code> nằm trong state React; cả component form render lại mỗi lần gõ ký tự).</td><td>Uncontrolled / đăng ký theo dõi trên web; trên React Native bọc <code>TextInput</code> trong <code>&lt;Controller&gt;</code> để khoanh vùng render lại đúng ô đang sửa.</td></tr>
<tr><td>Hỗ trợ TypeScript</td><td>Khá tốt qua <code>Yup.InferType&lt;typeof schema&gt;</code>, nhưng Yup vốn ra đời từ hệ sinh thái JavaScript thuần.</td><td>Thiết kế hướng TypeScript ngay từ đầu: <code>z.infer&lt;typeof schema&gt;</code> suy ra kiểu biên dịch và luật kiểm runtime từ đúng một schema duy nhất.</td></tr>
<tr><td>Hiệu năng với form cực lớn</td><td>Chạy mượt với đa số form di động 5–20 ô; có thể chậm nếu form lên tới 50+ ô mà không tách memo.</td><td>Ít render lại thừa hơn trên những form đồ sộ nhiều mảng động hoặc tự tính tổng theo thời gian thực.</td></tr>
<tr><td>Độ dễ học trên React Native</td><td>Rất thân thiện: <code>onChangeText={handleChange(&#39;email&#39;)}</code> + <code>onBlur={handleBlur(&#39;email&#39;)}</code> đọc vào hiểu ngay.</td><td>Cần bọc mỗi <code>TextInput</code> RN trong <code>&lt;Controller control={control} name=&quot;...&quot; render={...} /&gt;</code> và cài thêm <code>@hookform/resolvers/zod</code>.</td></tr>
<tr><td>Thường gặp ở đâu</td><td>Buổi 17 MMA301, nhiều hệ thống React/RN doanh nghiệp sẵn có, dự án Expo viết bằng JS thuần.</td><td>Dự án TypeScript mới (Next.js, Expo Router, đồ án <a href="/academy/courses/web-development-project">WDP301</a>, các đội sản phẩm hiện đại).</td></tr>
</tbody>
</table>

<p>Nhìn nhanh một ô email viết bằng <strong>React Hook Form + Zod</strong> trên React Native để sau này đọc mã ở công ty bạn nhận ra ngay (mã minh hoạ):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Đoạn so sánh: React Hook Form + Zod trên React Native (chú ý bọc bằng &lt;Controller&gt;)</span>
import { Controller, useForm } from &#39;react-hook-form&#39;;
import { zodResolver } from &#39;@hookform/resolvers/zod&#39;;
import { z } from &#39;zod&#39;;

const schema = z.object({
  email: z.string().trim().email(&#39;Email khong dung dinh dang&#39;),
});

<span class="tok-comment">// Bên trong component:</span>
const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
  resolver: zodResolver(schema),
  defaultValues: { email: &#39;&#39; },
});

&lt;Controller
  control={control}
  name=&quot;email&quot;
  render={({ field: { onChange, onBlur, value } }) =&gt; (
    &lt;TextInput value={value} onChangeText={onChange} onBlur={onBlur} /&gt;
  )}
/&gt;</code></pre>

<div class="callout ok"><p><strong>Liên kết học sâu sang khoá /courses:</strong> Muốn học thật sâu về React Hook Form + Zod (các chế độ kiểm tra, suy luận kiểu TypeScript, quản lý lỗi và chống gửi trùng), bạn học tiếp ở <a href="/courses/react/learn?lessonSlug=rx-3-2-react-hook-form">Khoá React Bài 3.2 (React Hook Form + Zod)</a> và <a href="/courses/react/learn?lessonSlug=rx-3-3-loi">Khoá React Bài 3.3 (Lỗi và trạng thái submit)</a>. Ngoài ra, phần form di động theo Expo Router có ở <a href="/courses/react-native/learn?lessonSlug=rn-4-4-form-mobile">Khoá React Native Bài 4.4</a>.</p></div>

<h3>7. Chạy thử từng bước trên điện thoại (Expo Go): màn hình Đăng ký hoàn chỉnh</h3>
<p>Gõ đúng các lệnh dưới đây trên máy tính của bạn để tự tay trải nghiệm Formik + Yup chạy thật trên điện thoại bằng Expo Go (hoặc Android Emulator / iOS Simulator):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo dự án Expo mẫu trắng mới</span>
npx create-expo-app@latest formik-yup-demo --template blank
cd formik-yup-demo

<span class="tok-comment"># 2. Cài Formik, Yup và SafeAreaContext</span>
npx expo install formik yup react-native-safe-area-context

<span class="tok-comment"># 3. Thay App.js bằng tệp chay/mma301-d2-5-formik-yup/app/RegisterFormikScreen.js</span>
<span class="tok-comment"># 4. Khởi động Metro và quét mã QR bằng Expo Go</span>
npx expo start</code></pre>

<p>Dưới đây là phần giao diện lõi của màn hình hoàn chỉnh lưu tại <code>chay/mma301-d2-5-formik-yup/app/RegisterFormikScreen.js</code> (mã minh hoạ kết hợp Formik, Yup, <code>KeyboardAvoidingView</code>, <code>ScrollView(keyboardShouldPersistTaps="handled")</code>, chuỗi <code>useRef</code> chuyển ô, nút Hiện/Ẩn mật khẩu và <code>ActivityIndicator</code> khi đang gửi):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Phần render Formik cốt lõi từ chay/mma301-d2-5-formik-yup/app/RegisterFormikScreen.js</span>
&lt;Formik
  initialValues={INITIAL_VALUES}
  validationSchema={registerSchema}
  onSubmit={handleRegisterSubmit}
&gt;
  {({ values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit }) =&gt; {
    const showErr = (field) =&gt; Boolean(touched[field] &amp;&amp; errors[field]);
    return (
      &lt;View style&#61;{styles.card}&gt;
        &lt;Text style&#61;{styles.label}&gt;Email *&lt;/Text&gt;
        &lt;TextInput
          ref={emailRef}
          value={values.email}
          onChangeText={handleChange(&#39;email&#39;)}
          onBlur={handleBlur(&#39;email&#39;)}
          placeholder=&quot;an.nv@example.com&quot;
          keyboardType=&quot;email-address&quot;
          autoCapitalize=&quot;none&quot;
          autoCorrect={false}
          returnKeyType=&quot;next&quot;
          submitBehavior=&quot;submit&quot;
          onSubmitEditing={() =&gt; phoneRef.current?.focus()}
          style&#61;{[styles.input, showErr(&#39;email&#39;) &amp;&amp; styles.inputError]}
        /&gt;
        {showErr(&#39;email&#39;) ? &lt;Text style&#61;{styles.errorText}&gt;{errors.email}&lt;/Text&gt; : null}

        <span class="tok-comment">// ... fullName, studentCode, phone, age, password, confirmPassword nối y hệt ...</span>

        &lt;Pressable
          onPress={handleSubmit}
          disabled={isSubmitting}
          style&#61;{({ pressed }) =&gt; [
            styles.submitBtn,
            pressed &amp;&amp; !isSubmitting &amp;&amp; styles.submitBtnPressed,
            isSubmitting &amp;&amp; styles.submitBtnDisabled,
          ]}
        &gt;
          {isSubmitting ? (
            &lt;ActivityIndicator color=&quot;#ffffff&quot; /&gt;
          ) : (
            &lt;Text style&#61;{styles.submitText}&gt;Dang ky&lt;/Text&gt;
          )}
        &lt;/Pressable&gt;
      &lt;/View&gt;
    );
  }}
&lt;/Formik&gt;</code></pre>

<p>Khi quét mã QR và mở app trên điện thoại thật, bạn sẽ nhìn thấy và kiểm chứng đủ bốn vùng giao diện sau:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tiêu đề &amp; thẻ form sạch lúc mới mở</div><div class="lz-nsub">Cả 7 ô nhập đều có viền xám nhẹ và không hiện một dòng chữ đỏ nào. Form không hề "quát" người dùng trước khi họ nhập.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Báo lỗi đúng một ô khi rời tiêu điểm</div><div class="lz-nsub">Gõ <code>an@</code> vào ô Email rồi chạm sang ô Số điện thoại: CHỈ ô Email đổi viền đỏ nền hồng nhạt kèm dòng báo lỗi tiếng Việt ngay bên dưới.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cặp Mật khẩu &amp; Xác nhận mật khẩu</div><div class="lz-nsub">Cả hai ô đều có nút Hiện/Ẩn bên phải; gõ sai mật khẩu xác nhận sẽ bị <code>oneOf([Yup.ref(&#39;password&#39;)])</code> bắt ngay khi rời ô hoặc bấm Đăng ký.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nút Đăng ký khoá xoay vòng khi gửi</div><div class="lz-nsub">Bấm <strong>Dang ky</strong> với dữ liệu hợp lệ sẽ hạ bàn phím, đổi chữ thành vòng xoay <code>ActivityIndicator</code> màu trắng trong 900 ms (chặn bấm đúp), bật <code>Alert</code> xác nhận rồi reset sạch form.</div></div></div>
</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong Progress Test 1 và Final Exam của MMA301 (50 câu trắc nghiệm, cổng qua môn &ge; 4 — luyện thêm tại <a href="/exam?course=MMA301">Phòng thi MMA301</a>), các câu hỏi về Formik và Yup hay đánh vào đúng cách nối prop trên React Native và quy tắc Yup. Hãy tự kiểm 5 câu dạng đề thi sau:</p>
<ol>
<li><strong>Đọc mã (Prop của TextInput với Formik):</strong> Một sinh viên viết <code>&lt;TextInput value={values.email} onChange={handleChange(&#39;email&#39;)} /&gt;</code> bên trong <code>&lt;Formik&gt;</code> trên React Native. Đoạn mã gặp lỗi gì và sửa ra sao?<br>
<strong>Đáp án:</strong> Phải đổi thành <strong><code>onChangeText={handleChange(&#39;email&#39;)}</code></strong>. <em>Vì sao:</em> Trên React Native, <code>onChange</code> truyền vào object sự kiện native chứ không có <code>e.target.value</code> kiểu web, còn <code>onChangeText</code> truyền thẳng chuỗi <code>string</code> mà <code>handleChange(&#39;email&#39;)</code> cần.</li>
<li><strong>Tình huống (Chống hiện lỗi quá sớm):</strong> Màn Đăng ký in thẳng <code>&lt;Text&gt;{errors.phone}&lt;/Text&gt;</code> khiến người dùng vừa mở app chưa chạm vào ô Số điện thoại đã thấy chữ đỏ "Thiếu số điện thoại". Cách sửa chuẩn Formik là gì?<br>
<strong>Đáp án:</strong> Dùng toán tử ba ngôi <strong><code>{touched.phone &amp;&amp; errors.phone ? &lt;Text&gt;{errors.phone}&lt;/Text&gt; : null}</code></strong> (hoặc <code>showErr(&#39;phone&#39;) ? &lt;Text&gt;{errors.phone}&lt;/Text&gt; : null</code>) VÀ gắn <code>onBlur={handleBlur(&#39;phone&#39;)}</code> vào <code>TextInput</code>. <em>Vì sao:</em> <code>touched.phone</code> chỉ chuyển thành <code>true</code> sau khi người dùng rời khỏi ô hoặc bấm Gửi; dùng <code>? ... : null</code> thay cho <code>&amp;&amp;</code> tránh việc chuỗi rỗng <code>""</code> bị render trần ngoài <code>&lt;Text&gt;</code> (gây crash <code>"Text strings must be rendered within a &lt;Text&gt; component"</code> trên React Native).</li>
<li><strong>Quy tắc Yup (Xác nhận mật khẩu):</strong> Luật Yup nào kiểm tra đúng việc ô <code>confirmPassword</code> phải giống hệt ô <code>password</code>?<br>
<strong>Đáp án:</strong> <strong><code>Yup.string().required(&#39;Bat buoc&#39;).oneOf([Yup.ref(&#39;password&#39;)], &#39;Mat khau khong khop&#39;)</code></strong>. <em>Vì sao:</em> Đặt <code>.required()</code> trước để ô trống báo "Bat buoc", còn <code>Yup.ref(&#39;password&#39;)</code> tham chiếu động tới giá trị hiện tại của ô anh em trong cùng object lúc kiểm tra; không thể viết <code>values.password</code> bên trong schema tĩnh vì lúc khai báo schema chưa hề có <code>values</code>.</li>
<li><strong>Bẫy số (<code>Yup.number()</code> + <code>TextInput</code> rỗng):</strong> Người dùng bỏ trống ô <code>age</code> (<code>""</code>) rồi bấm Gửi. Với luật <code>age: Yup.number().required(&#39;Bat buoc&#39;).min(16)</code>, vì sao app lại hiện câu lỗi tiếng Anh nhắc <code>NaN</code> thay vì chữ <code>"Bat buoc"</code>?<br>
<strong>Đáp án:</strong> Vì Yup ép chuỗi rỗng <code>""</code> thành <code>NaN</code> rồi ném lỗi kiểu dữ liệu mặc định trước khi kịp chạy tới <code>required()</code>. <em>Cách sửa:</em> Thêm <code>.transform(transformDecimalInput)</code> (đổi <code>""</code> thành <code>undefined</code>) và <code>.typeError(&#39;...&#39;)</code> trước <code>.required()</code>.</li>
<li><strong>Lỗi nộp form (Đóng băng nút Gửi):</strong> Bạn khoá nút Gửi bằng <code>disabled={isSubmitting}</code>. Bên trong hàm <code>onSubmit</code> không trả về Promise (vd dùng callback hoặc gọi <code>fetch(...).then(...)</code> mà quên <code>return</code>), khi gặp lỗi mạng nút Gửi bị mờ và không bấm lại được nữa. Nguyên nhân là gì?<br>
<strong>Đáp án:</strong> Khi <code>onSubmit</code> là <code>async</code> hoặc trả về Promise, Formik v2 tự mở khoá (<code>isSubmitting = false</code>) lúc Promise kết thúc. Vì hàm này <strong>không</strong> trả về Promise, Formik chờ bạn gọi <strong><code>setSubmitting(false)</code></strong> thủ công nhưng nhánh lỗi đã bỏ sót. <em>Cách sửa:</em> Hoặc viết <code>onSubmit</code> dạng <code>async</code> / <code>return</code> Promise để Formik tự mở khoá, hoặc gọi <code>setSubmitting(false)</code> thủ công ở cả nhánh thành công lẫn nhánh lỗi (vd trong <code>.finally()</code>).</li>
</ol>
<div class="callout warn"><p><strong>Mẹo ăn điểm Practical Exam (85 phút) &amp; Project:</strong> Khi thi PE 85 phút (xem <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d6-3-giai-de-pe">Bài 6.3</a>), hãy xem đề có yêu cầu form thêm/sửa không (như đề Land Manager) — nếu chỉ 3–4 ô và gấp giờ, dùng hàm kiểm tra thuần ở Bài 2.4 sẽ đỡ mất thời gian cài gói. Ngược lại, trong <strong>Project cuối khoá (20%)</strong> và <strong>Assignment 1/2</strong>, áp dụng Formik + Yup (đủ <code>touched</code> + vòng xoay <code>isSubmitting</code>) sẽ ghi điểm rất mạnh với giảng viên lúc bảo vệ và chặn sạch lỗi dữ liệu bẩn khi demo.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tách component bọc <code>&lt;FormField&gt;</code> dùng lại:</strong> Trong dự án thật, không ai chép lặp 7 lần cụm <code>label + TextInput + (showErr ? errorText : null)</code>. Đội ngũ viết một component chung <code>&lt;FormTextInput name="email" label="Email" /&gt;</code> dùng hook <code>useField(name)</code> của Formik (hoặc <code>Controller</code> của RHF) để mọi màn hình đồng nhất khoảng cách, viền đỏ và nhãn trợ năng.</li>
<li><strong>Đổ lỗi 400 từ backend ngược về đúng ô nhập:</strong> Dù client đã kiểm hợp lệ, server vẫn có thể báo "Email này đã được đăng ký". Bên trong <code>onSubmit</code>, lập trình viên bắt phản hồi <code>400</code>/<code>409</code> và gọi <code>actions.setFieldError(&#39;email&#39;, serverError.message)</code> để câu báo lỗi hiện gọn ngay dưới ô Email thay vì bật hộp thoại <code>Alert</code> chung chung.</li>
<li><strong>Một hợp đồng schema dùng chung giữa Mobile và Backend Node.js:</strong> Ở các công ty làm full-stack TypeScript, schema kiểm tra được đặt trong gói dùng chung để cả app di động lẫn API Express cùng import — tránh cảnh app cho đặt mật khẩu 6 ký tự trong khi server đòi 8 ký tự.</li>
<li><strong>Chọn Formik + Yup hay React Hook Form + Zod:</strong> Công ty tiếp tục duy trì Formik + Yup trên các dự án đã chạy ổn định, và thường chọn React Hook Form + Zod cho dự án TypeScript mới để tận dụng tự động suy luận kiểu và giảm render lại thừa.</li>
</ul>
<div class="note-ct"><p><strong>Ghi chú dự án thật (hệ sinh thái cuongthai.com):</strong> Trên <strong>cuongthai.com</strong> (frontend Next.js, backend Node.js + Express + TypeScript, PostgreSQL qua Prisma cùng app iOS CT Language), kiểm tra form không bao giờ dừng ở giao diện người dùng: phía client kiểm trước để báo lỗi tiếng Việt tức thì và khoá nút khi đang gửi, còn backend Express luôn kiểm tra lại lần hai toàn bộ dữ liệu đầu vào trước khi Prisma chạm vào PostgreSQL.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Vì sao phải viết <code>touched.email &amp;&amp; errors.email</code> thay vì chỉ kiểm <code>errors.email</code>?"</strong><br>
<em>Gợi ý trả lời ngắn:</em> Formik chạy schema kiểm tra liên tục nên các ô bắt buộc đang trống đã có sẵn mục trong <code>errors</code> ngay khi người dùng chưa kịp gõ xong. Kiểm thêm <code>touched</code> giúp trì hoãn hiển thị lỗi cho tới khi họ rời khỏi ô (<code>handleBlur</code>) hoặc bấm Gửi (<code>handleSubmit</code> tự bật <code>touched</code> cho tất cả các ô), vừa thân thiện vừa không bỏ sót lỗi lúc nộp.</li>
<li><strong>"Dùng Formik trên React Native khác gì so với React web?"</strong><br>
<em>Gợi ý trả lời ngắn:</em> Có ba khác biệt chính: React Native không có thẻ <code>&lt;form onSubmit&gt;</code> (phải gắn <code>handleSubmit</code> vào <code>onPress</code> của <code>Pressable</code>), <code>TextInput</code> dùng <code>onChangeText={handleChange(&#39;field&#39;)}</code> thay vì <code>onChange</code>, và ô số luôn trả chuỗi nên <code>Yup.number()</code> cần thêm <code>.transform()</code> và <code>.typeError()</code> để xử lý chuỗi rỗng không bị ra lỗi <code>NaN</code>.</li>
<li><strong>"Nếu app di động đã kiểm rất kỹ bằng Formik và Yup thì backend có cần kiểm lại không?"</strong><br>
<em>Gợi ý trả lời ngắn:</em> Bắt buộc vẫn phải kiểm lại ở backend. Validate ở client chỉ phục vụ trải nghiệm người dùng; kẻ xấu có thể bỏ qua hoàn toàn app di động bằng <code>curl</code> hoặc proxy để gửi số âm, sai định dạng hoặc chèn thêm trường leo thang quyền (như <code>role: &#39;admin&#39;</code>). Backend phải luôn xác thực lại và tước bỏ các trường không nằm trong danh sách cho phép.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy cả ba tệp demo Node thuần từ thư mục làm việc để nhìn tận mắt từng luật kiểm và vòng đời trạng thái: <code>node chay/mma301-d2-5-formik-yup/01-yup-rules-cases.mjs</code>, <code>node chay/mma301-d2-5-formik-yup/02-touched-lifecycle.mjs</code> và <code>node chay/mma301-d2-5-formik-yup/03-edit-form-and-security.mjs</code>.</li>
<li>Tạo một dự án Expo trắng (<code>npx create-expo-app@latest formik-yup-demo --template blank</code>), cài gói bằng <code>npx expo install formik yup react-native-safe-area-context</code>, chép <code>chay/mma301-d2-5-formik-yup/app/RegisterFormikScreen.js</code> vào <code>App.js</code> và mở chạy trên điện thoại với Expo Go.</li>
<li>Tự tay kiểm bốn tình huống thật trên điện thoại: (a) mới mở màn hình không có một lỗi đỏ nào; (b) gõ <code>an@</code> vào ô Email rồi chạm sang ô Số điện thoại để xác nhận CHỈ ô Email đỏ; (c) nhập hai mật khẩu lệch nhau để thấy <code>oneOf([Yup.ref(&#39;password&#39;)])</code> chặn lại; (d) điền hợp lệ rồi bấm đúp nhanh nút <strong>Dang ky</strong> để thấy vòng xoay khoá cú bấm thứ hai và reset sạch form.</li>
<li>Nâng cấp một màn hình Thêm/Sửa hoặc Đăng ký trong dự án xuyên suốt của bạn từ <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-9-lab">Lab 1</a> / <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Bài 2.4</a> sang Formik + Yup (thêm ít nhất một luật <code>matches</code> regex và một luật số <code>min</code>/<code>max</code> có <code>.transform()</code>) để sẵn sàng bước vào <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-6-lab">Lab 2</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 script Node chạy thoát sạch với <code>Total fakeRegisterApi calls: 1</code> và lọc sạch trường thừa <code>["role","ownerId"]</code>; trên Expo Go, các ô chưa chạm giữ màu trung tính, rời ô sai chỉ báo đúng ô đó, <code>confirmPassword</code> chặn được mật khẩu lệch, và bấm Gửi hợp lệ chỉ chạy vòng xoay đúng một lần rồi reset form.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Formik (thư viện quản lý state form)</span><span class="v">Thư viện cho React/React Native quản lý tập trung <code>values</code>, <code>errors</code>, <code>touched</code> và <code>isSubmitting</code> thay vì tự viết tay nhiều <code>useState</code>.</span></div>
<div class="kv"><span class="k">Yup schema (lược đồ kiểm tra khai báo)</span><span class="v">Đối tượng khai báo kiểu dữ liệu, phép biến đổi và ràng buộc (<code>required</code>, <code>email</code>, <code>min</code>, <code>matches</code>, <code>oneOf</code>) truyền vào <code>validationSchema</code> của Formik.</span></div>
<div class="kv"><span class="k">touched (trạng thái đã rời ô)</span><span class="v">Bản đồ boolean ghi nhận ô nào người dùng đã rời khỏi (<code>handleBlur</code>) hoặc đã bấm Gửi, giúp không báo lỗi quá sớm.</span></div>
<div class="kv"><span class="k">handleChange / handleBlur (hàm gắn ô nhập)</span><span class="v">Hàm Formik tạo sẵn theo tên trường để gắn vào <code>onChangeText</code> và <code>onBlur</code> của từng <code>TextInput</code> trên React Native.</span></div>
<div class="kv"><span class="k">isSubmitting (cờ đang gửi form)</span><span class="v">Giá trị boolean bật <code>true</code> trong lúc <code>onSubmit</code> chạy, dùng để khoá nút gửi, hiện vòng xoay tải và chặn bấm đúp.</span></div>
<div class="kv"><span class="k">Yup.ref() + oneOf() (đối chiếu chéo giữa hai ô)</span><span class="v">So sánh giá trị của một ô (như <code>confirmPassword</code>) với giá trị hiện thời của một ô khác (<code>password</code>) trong cùng schema.</span></div>
<div class="kv"><span class="k">enableReinitialize (nạp lại giá trị gốc khi sửa)</span><span class="v">Tuỳ chọn của Formik (<code>true</code>) giúp cập nhật lại toàn bộ ô khi <code>initialValues</code> đổi sau lúc tải dữ liệu ở chế độ Edit.</span></div>
<div class="kv"><span class="k">stripUnknown (loại bỏ trường lạ ở server)</span><span class="v">Bước lọc bỏ các thuộc tính không khai báo trong schema (như <code>role: "admin"</code>) do kẻ xấu chèn vào request gửi thẳng lên API.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Dùng <strong>Formik + Yup</strong> (Buổi 17 FLM) khi form lớn hơn vài ô nhập để gom gọn <code>values</code>, <code>errors</code>, <code>touched</code> và <code>isSubmitting</code> vào một vòng đời rõ ràng, ít lỗi vặt.</li>
<li>Trên React Native, luôn nối <code>onChangeText={handleChange(&#39;field&#39;)}</code> (không dùng <code>onChange</code>), <code>onBlur={handleBlur(&#39;field&#39;)}</code>, <code>Pressable onPress={handleSubmit}</code> và <code>setFieldValue</code> cho các nút chọn không phải ô chữ.</li>
<li>Nắm chắc bộ luật Yup cốt lõi và thứ tự chuỗi: đặt <code>.required()</code> ngay sau <code>.trim()</code>/<code>.typeError()</code> (<code>string().trim().required().email()</code>, <code>number().transform(...).typeError(...).required().min()</code>, <code>matches(regex, msg)</code>, <code>oneOf([Yup.ref(&#39;password&#39;)], msg)</code>), khai báo rõ <code>.uppercase()</code>/<code>.lowercase()</code> khi muốn chuẩn hoá chữ, và dùng hàm <code>then: (schema) =&gt; ...</code> trong <code>when()</code> của Yup v1.</li>
<li>Luôn hiện viền đỏ và câu lỗi theo dạng toán tử ba ngôi <code>touched[field] &amp;&amp; errors[field] ? &lt;Text&gt;...&lt;/Text&gt; : null</code>, khoá nút bằng <code>disabled={isSubmitting}</code>, trả về Promise từ <code>async onSubmit</code> (hoặc gọi <code>setSubmitting(false)</code> thủ công nếu không trả Promise) và bật <code>enableReinitialize</code> trên màn hình Sửa.</li>
<li>Đừng nhầm validate client là bảo mật: kẻ xấu có thể gọi API trực tiếp bỏ qua app di động, nên backend phải luôn kiểm tra lại và loại bỏ trường thừa.</li>
<li>Hiểu bức tranh hệ sinh thái: Formik + Yup rất hợp cho MMA301 và nhiều dự án doanh nghiệp, còn <strong>React Hook Form + Zod</strong> là lựa chọn TypeScript hiện đại phổ biến (học sâu ở <a href="/courses/react/learn?lessonSlug=rx-3-2-react-hook-form">Khoá React Bài 3.2</a>).</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://formik.org/docs/overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Formik — Overview</span><span class="lc-sub">Tổng quan kiến trúc Formik: values, errors, touched, vòng đời nộp form và so sánh useFormik với &lt;Formik&gt;.</span></span>
</a>
<a class="link-card" href="https://formik.org/docs/guides/react-native" target="_blank" rel="noopener">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn chính thức Formik — React Native</span><span class="lc-sub">Cách nối đúng onChangeText={handleChange(...)}, onBlur={handleBlur(...)} và handleSubmit trên React Native.</span></span>
</a>
<a class="link-card" href="https://formik.org/docs/guides/validation" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn chính thức Formik — Validation &amp; Yup</span><span class="lc-sub">Cách gắn validationSchema của Yup vào Formik cùng validateOnBlur, validateOnChange và hiển thị lỗi theo touched.</span></span>
</a>
<a class="link-card" href="https://github.com/jquense/yup" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kho mã &amp; tài liệu API chính thức của Yup</span><span class="lc-sub">Tra cứu đầy đủ string, number, matches, oneOf, ref, transform, when và tuỳ chọn stripUnknown.</span></span>
</a>
<a class="link-card" href="https://react-hook-form.com/get-started" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">React Hook Form — Bắt đầu (gồm React Native)</span><span class="lc-sub">So sánh trực tiếp Formik với mẫu &lt;Controller&gt; của React Hook Form trên React Native.</span></span>
</a>
<a class="link-card" href="https://zod.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Zod — Kiểm tra schema ưu tiên TypeScript</span><span class="lc-sub">Tài liệu chính thức của Zod, giải pháp thay thế Yup phổ biến khi dùng chung schema client/server bằng TypeScript.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Biểu thức chính quy JavaScript</span><span class="lc-sub">Tài liệu nền tảng để viết regex chính xác và an toàn cho luật matches() của Yup.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/react-native-course" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Meta Coursera — React Native (học liệu chính FLM)</span><span class="lc-sub">Khoá Coursera trong giáo trình FLM MMA301 hướng dẫn nhập liệu người dùng, form và component React Native.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — 🧪 Lab 2: DeskGear Navigation & Formik + 🛠 Project Milestone 2|||2.6 — 🧪 Lab 2: Điều hướng & Form DeskGear + 🛠 Mốc dự án 2",
      slug: "mma301-d2-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp toàn bộ Chương 2 (Buổi 9, 16–17 FLM · CLO4): nâng cấp DeskGear Catalog thành app 3 tab + Stack Detail + Formik/Yup, kiểm bằng Node và hoàn thiện Mốc dự án 2.",
      content: `
<div class="ml-en">
<span class="eyebrow">MMA301 · Chapter 2 · Lesson 2.6 · Lab 2 &amp; Project Milestone 2 (FLM Sessions 9, 16–17 · CLO4)</span>
<h2>Upgrade a single-screen catalog into a 3-tab + Stack + Formik/Yup mobile app verified with Node</h2>
<p class="lead">Reading about nested navigators, <code>useFocusEffect</code>, or Formik and Yup only sticks once you wire real screens together, feel the keyboard push inputs up on a phone, and watch a red test suite turn green. This lab synthesizes all of Chapter 2 (aligned with <strong>FLM Sessions 9 and 16–17, CLO4</strong>): first you fix a broken multi-screen upgrade of <strong>DeskGear Catalog</strong> until 6/6 Node checks pass and it runs smoothly on Expo Go; then you deliver <strong>Project Milestone 2</strong> on the capstone topic you chose in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d0-7-bat-dau-tai-day">Lesson 0.7</a>.</p>

<h3>1. Real-world brief: upgrade DeskGear Catalog into a multi-screen app with validated forms</h3>
<p>Picture Week 2 of your <strong>OJT</strong> (On-the-Job Training) internship at FPT Software. In <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-9-lab">Lab 1</a>, you shipped a clean single-screen <strong>DeskGear Catalog</strong> with responsive Flexbox cards and Light/Dark Design Tokens. Now the Product Manager asks for version 2: ditch the temporary quick-view Modal and upgrade the app to the standard 3-tab-inside-Stack mobile architecture (<strong>Home</strong>, <strong>Favorites</strong>, <strong>AddGear</strong> + full <strong>Detail</strong> and <strong>Edit</strong> screens) with keyboard-safe forms, Formik + Yup validation, and long-press quick favorite.</p>
<p>A teammate rushed a draft before lunch and broke six core Chapter 2 mechanics — one for each requirement below:</p>
<ul>
<li><strong>R1 (Navigation &amp; Params):</strong> The active tab icon never switches to filled, shows a noisy <code>0</code> badge when favorites are empty, and opening a broken deep link without <code>route.params</code> crashes the Detail screen.</li>
<li><strong>R2 (Focus Lifecycle):</strong> The Favorites tab stays stale after you toggle a heart on Detail.</li>
<li><strong>R3 (Keyboard &amp; Numbers):</strong> Typing spaces into the price box silently turns into <code>0</code>, Vietnamese comma decimals like <code>94,5</code> break, and opening Edit mode passes raw JavaScript numbers straight into <code>TextInput</code>.</li>
<li><strong>R4 (Declarative Validation):</strong> Bad SKUs, insecure <code>http://</code> image URLs, malformed emails, and out-of-range numbers slip past unchecked.</li>
<li><strong>R5 (Error Timing &amp; Touch):</strong> The form screams red validation errors before the user even touches an input, and rapid double-taps can submit twice.</li>
<li><strong>R6 (Whitelisting &amp; Immutability):</strong> Submitting accepts untrusted extra fields like <code>role: "admin"</code> while mutating the catalog array directly in place.</li>
</ul>
<p>Think of this upgrade like <strong>turning a one-room showroom into a real multi-room store</strong>: <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">Lesson 2.3 (React Navigation)</a> builds the hallway signs and room doors (Bottom Tabs + Native Stack + <code>useFocusEffect</code>); <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Lesson 2.4 (TextInput &amp; Touch)</a> designs an ergonomic counter where the keyboard never hides the clipboard and customers can jump from box to box; and <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">Lesson 2.5 (Formik &amp; Yup)</a> stations a calm receptionist who checks every rule on blur, blocks double submissions, and strips unauthorized stickers before filing the record. Again, <strong>DeskGear Catalog</strong> sits deliberately outside the six suggested capstone topics from Lesson 0.7 so you master every move here before building Milestone 2 for your own project.</p>

<p><img src="https://media.cuongthai.com/images/academy/MMA301/mma301-d2-6-lab-a1.webp" alt="Diagram showing a three-tab mobile catalog screen flowing into a stack detail screen and a keyboard-safe validated form screen with a security shield"></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1 · 2.1 &amp; 2.3</span><span class="lz-t">Nested Nav &amp; Params</span><span class="lz-d">Root <code>NativeStack</code> wraps <code>MainTabs</code> (<code>headerShown: false</code>) + <code>Detail</code> + <code>GearForm</code>; defensive <code>route.params</code> parsing and filled/outline tab icons.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2 · 2.3</span><span class="lz-t">Focus Lifecycle</span><span class="lz-d"><code>useFocusEffect</code> wrapped in <code>useCallback</code> refreshes <code>Favorites</code> and <code>Detail</code> every time the screen gains focus, avoiding stale tab state.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3 · 2.2 &amp; 2.4</span><span class="lz-t">Keyboard &amp; Touch</span><span class="lz-d"><code>KeyboardAvoidingView</code> + <code>ScrollView</code>, strict number/comma parsing, string drafts for Edit mode, <code>ref.focus()</code> chain, and <code>Pressable</code> with <code>onLongPress</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4 · 2.5</span><span class="lz-t">Formik, Yup &amp; Safety</span><span class="lz-d">Declarative rules, <code>touched &amp;&amp; errors</code> timing, <code>isSubmitting</code> double-tap lock, <code>enableReinitialize</code>, and strict payload whitelisting.</span></div>
</div>

<p><strong>Scope boundary:</strong> Chapter 2 focuses strictly on navigation, touch events, keyboards, and form validation. You do <em>not</em> need Context API, Redux Toolkit, <code>AsyncStorage</code>, or remote MockAPI calls yet — we intentionally use a clean temporary in-memory store here, then upgrade reducer state in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-3-usestate-usereducer">Lesson 3.3</a>, shared state in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-4-context-api">Lessons 3.4</a>–<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-5-redux-toolkit">3.5 (Context API / Redux Toolkit)</a>, and real persistence/APIs in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d4-3-asyncstorage">Chapter 4 (Lessons 4.3 &amp; 4.5)</a>.</p>

<h3>2. Six required tasks (R1–R6)</h3>
<p>This lab covers all of <strong>FLM Sessions 9, 16, and 17</strong> and <strong>CLO4</strong> (review <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-1-navigation">Lesson 2.1</a> and <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-2-input-touch">Lesson 2.2</a> if you want a quick refresher on base syntax). Use the map table below first so you see which function and file belong to each requirement before diving into the details:</p>

<table>
<thead><tr><th>Requirement</th><th>Functions / key props to build</th><th>File(s)</th><th>Lesson</th></tr></thead>
<tbody>
<tr><td><strong>R1 · Nested Nav &amp; Params</strong></td><td><code>resolveGearTabIcon</code>, <code>parseGearDetailParams</code>, <code>headerShown: false</code>, <code>setOptions</code></td><td><code>lab2Logic.mjs</code>, <code>app/App.js</code></td><td>2.3</td></tr>
<tr><td><strong>R2 · Focus Refresh</strong></td><td><code>simulateFocusRefreshComparison</code>, <code>useFocusEffect</code> + <code>useCallback</code></td><td><code>lab2Logic.mjs</code>, <code>app/App.js</code></td><td>2.3</td></tr>
<tr><td><strong>R3 · Keyboard &amp; Numbers</strong></td><td><code>parseGearNumber</code>, <code>createGearFormDraft</code>, <code>KeyboardAvoidingView</code>, <code>ref.focus()</code></td><td><code>lab2Logic.mjs</code>, <code>app/App.js</code></td><td>2.4</td></tr>
<tr><td><strong>R4 · Form Validation</strong></td><td><code>validateGearForm</code> (8 rules) + <code>createGearValidationSchema</code> (Yup mirror)</td><td><code>lab2Logic.mjs</code>, <code>app/gearValidationSchema.js</code></td><td>2.5</td></tr>
<tr><td><strong>R5 · Error Timing &amp; Touch</strong></td><td><code>shouldShowFieldError</code>, <code>createGearFormController</code>, <code>touched</code>, <code>isSubmitting</code>, <code>Pressable</code></td><td><code>lab2Logic.mjs</code>, <code>app/App.js</code></td><td>2.4–2.5</td></tr>
<tr><td><strong>R6 · Whitelist &amp; Edit Reload</strong></td><td><code>sanitizeGearPayload</code> (<code>stripUnknown</code>), <code>applyGearFormSubmit</code>, <code>enableReinitialize</code></td><td><code>lab2Logic.mjs</code>, <code>app/App.js</code></td><td>2.3–2.5</td></tr>
</tbody>
</table>

<p><em>Quick Lesson 2.5 refresher on three Formik/Yup terms used in R5–R6:</em> in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">Lesson 2.5</a>, <code>touched</code> is Formik's object tracking which inputs the user has already blurred (left) or submitted so errors stay quiet on first paint; <code>stripUnknown</code> is Yup's whitelisting option that strips unexpected keys not declared in the schema; and <code>enableReinitialize</code> is a Formik prop that reloads form values whenever <code>initialValues</code> changes (essential when reusing one Edit screen across different items).</p>

<ol>
<li><strong>R1 — Nested 3-Tab-inside-Stack Navigation &amp; Defensive Params (FLM Session 9 · CLO4 · Lesson 2.3):</strong><br>
• Nest <code>MainTabs</code> (<code>Home</code>, <code>Favorites</code>, <code>AddGear</code>) inside a Root <code>NativeStack</code> alongside <code>Detail</code> and <code>GearForm</code>, setting <code>headerShown: false</code> on <code>MainTabs</code> to prevent a Double Header.<br>
• Implement <code>resolveGearTabIcon(routeName, focused, favoriteCount)</code> for filled vs <code>-outline</code> Ionicons (<code>home</code>, <code>heart</code>, <code>add-circle</code>) and return <code>undefined</code> for <code>tabBarBadge</code> when <code>favoriteCount === 0</code>.<br>
• Implement <code>parseGearDetailParams(params)</code> so missing/malformed <code>route.params</code> never throws and falls back to <code>"Gear Detail"</code>; set the Detail header dynamically via <code>navigation.setOptions</code> in <code>useLayoutEffect</code>.</li>
<li><strong>R2 — Screen Focus Refresh vs Stale Tabs (FLM Session 9 · CLO4 · Lesson 2.3):</strong><br>
• Bottom Tabs keep visited screens mounted in RAM, so <code>useEffect(..., [])</code> runs only once and misses heart toggles made on <code>Home</code> or <code>Detail</code>.<br>
• Use <code>useFocusEffect</code> wrapped in <code>useCallback</code> with a cleanup guard on <code>Favorites</code> and <code>Detail</code>, and prove the difference in Node with <code>simulateFocusRefreshComparison(initialFavs, mutatedFavs)</code>.</li>
<li><strong>R3 — Keyboard-Safe TextInput, Strict Number Parsing &amp; Focus Chain (FLM Session 16 · CLO4 · Lesson 2.4):</strong><br>
• Implement <code>parseGearNumber(raw)</code> to reject blank/whitespace strings (<code>"   " -&gt; null</code>, never <code>0</code>), trailing garbage (<code>"2150k" -&gt; null</code>), and <code>Infinity</code>, while normalizing Vietnamese comma decimals (<code>"94,5" -&gt; 94.5</code>).<br>
• Implement <code>createGearFormDraft(item)</code> so Edit mode converts numeric fields (<code>priceVnd</code>, <code>deliveryDays</code>, <code>ratingPercent</code>) to <code>string</code> for <code>TextInput</code>.<br>
• Wrap the form in <code>KeyboardAvoidingView</code> + <code>ScrollView</code> (<code>keyboardShouldPersistTaps="handled"</code>) and wire a <code>ref.focus()</code> chain (noting Android Next vs iOS numeric pads without a Next key).</li>
<li><strong>R4 — Declarative Form Validation (Yup Schema + Pure Node Mirror) (FLM Session 17 · CLO4 · Lesson 2.5):</strong><br>
• Implement <code>validateGearForm(values, existingItems, editingId)</code> and the matching Yup schema in <code>app/gearValidationSchema.js</code> covering 8 rules: trimmed/uppercased <code>sku</code> matching <code>/^DG-[0-9]{2,4}$/</code> and unique (allowing the item's own SKU in Edit mode); <code>itemName</code> 3–60 chars; <code>category</code> in the 4 allowed values; integer <code>priceVnd</code> in <code>50,000–50,000,000</code>; integer <code>deliveryDays</code> in <code>0–60</code>; <code>ratingPercent</code> in <code>0–100</code>; strict HTTPS <code>imageUri</code>; and valid <code>contactEmail</code>.</li>
<li><strong>R5 — Touched Error Timing, Anti-Double-Submit &amp; Rich Touch Events (FLM Sessions 16–17 · CLO4 · Lessons 2.4–2.5):</strong><br>
• Implement <code>shouldShowFieldError(touched, errors, fieldName)</code> so red errors appear only when <code>touched[fieldName] &amp;&amp; errors[fieldName]</code> is true (recall <code>touched</code> from Lesson 2.5).<br>
• Implement <code>createGearFormController()</code> proving errors stay hidden before blur, early submit marks all fields touched, and <code>isSubmitting</code> locks rapid double-taps until <code>finally</code> runs.<br>
• On cards, use <code>Pressable</code> with <code>style={({ pressed }) =&gt; ...}</code>, <code>onLongPress</code> quick-favorite (which suppresses <code>onPress</code>), and <code>hitSlop</code> on the heart button.</li>
<li><strong>R6 — Security Whitelisting (<code>stripUnknown</code>), Immutable Submit &amp; Edit Reinitialize (FLM Sessions 9, 16–17 · CLO4 · Lessons 2.3–2.5):</strong><br>
• Implement <code>sanitizeGearPayload(rawPayload)</code> using an explicit 10-field whitelist (mirroring Yup's <code>stripUnknown</code> from Lesson 2.5) so injected keys like <code>role: "admin"</code> or <code>isVerified: true</code> are dropped.<br>
• Implement <code>applyGearFormSubmit(catalog, values, editingItem)</code> immutably (returning a new array for Add/Edit without mutating the original array).<br>
• Enable Formik's <code>enableReinitialize</code> (Lesson 2.5) in React Native so switching Edit mode from item A to item B updates inputs immediately.</li>
</ol>

<div class="callout danger"><p><strong>What if… and the attacker's angle:</strong> What happens if a developer treats mobile navigation and Yup validation as their only security wall?</p>
<ul>
<li><strong>Hiding a screen is not authorization:</strong> hiding an Admin tab in React Navigation only hides a button on the phone — anyone with a proxy or <code>curl</code> can still call your backend endpoints directly.</li>
<li><strong>Mass Assignment:</strong> an attack where raw incoming JSON is copied straight into a record without a whitelist, letting an attacker bypass Formik/Yup and inject privileged fields like <code>{"role": "admin", "isVerified": true}</code> even though the mobile form never showed those inputs.</li>
<li><strong>ReDoS (Regular Expression Denial of Service) &amp; catastrophic backtracking:</strong> when a regex contains nested quantifiers — for example <code>/(a+)+$/</code> — feeding a crafted mismatching string like <code>"aaaaaaaaaaaaaaaaaaaaaaaaaaaa!"</code> forces the regex engine to try exponentially many backtracking paths, freezing JavaScript's single thread for seconds or minutes. That is why we stick to simple linear regexes like <code>/^DG-[0-9]{2,4}$/</code>.</li>
<li><strong>Untrusted deep links:</strong> malformed external links can pass missing or invalid <code>route.params</code> and crash screens if you do not parse them defensively.</li>
</ul>
<p>Whitelisting fields in <code>sanitizeGearPayload</code> (mirroring Yup's <code>stripUnknown</code>), using simple linear regexes, validating <code>route.params</code> defensively, and ALWAYS repeating validation on your Express/Node backend (see <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a>) close all four holes.</p></div>

<h3>3. Starter code and the first red run (0/6 passing)</h3>
<p>Open <code>chay/mma301-d2-6-lab/starterLab2Logic.mjs</code>. It contains six classic Chapter 2 bugs lifted straight from real student submissions — read through the snippet before running the audit script:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/mma301-d2-6-lab/starterLab2Logic.mjs (6 deliberate bugs)</span>
export function resolveGearTabIcon(routeName, _focused) {
  <span class="tok-comment">// BUG 1: ignores focused state and returns badge 0 instead of undefined</span>
  const map = { Home: 'home-outline', Favorites: 'heart-outline', AddGear: 'add-circle-outline' };
  return { iconName: map[routeName] || 'ellipse-outline', badge: 0 };
}

export function parseGearDetailParams(params) {
  <span class="tok-comment">// BUG 1b: throws TypeError when params is undefined</span>
  return { itemId: params.itemId, title: params.title };
}

export function shouldShowFieldError(touched, errors, fieldName) {
  <span class="tok-comment">// BUG 2: ignores touched — screams red errors on mount</span>
  return Boolean(errors[fieldName]);
}

export function parseGearNumber(raw) {
  <span class="tok-comment">// BUG 3: Number("   ") === 0 and Number("94,5") === NaN</span>
  const n = Number(raw);
  return Number.isNaN(n) ? null : n;
}

export function createGearFormDraft(item) {
  <span class="tok-comment">// BUG 4 (Edit branch): leaves priceVnd/deliveryDays/ratingPercent as numbers, not strings</span>
  return { ...item, ratingPercent: Math.round(item.ratingRatio * 100) };
}

export function sanitizeGearPayload(rawPayload) {
  <span class="tok-comment">// BUG 6: spreads untrusted input directly — leaks role="admin"</span>
  return { ...rawPayload };
}</code></pre>

<p>Run the starter audit script from the workspace root using Node (no emulator needed yet):</p>

<pre><code class="language-bash">node chay/mma301-d2-6-lab/01-starter-audit.mjs</code></pre>

<div class="out">=== STARTER CODE AUDIT (LAB 2) ===
[FAIL] C1 — Active tab icon must be filled, badge undefined at 0, and undefined params must not crash
       Got: icon=heart-outline, badge=0, crashedOnUndefinedParams=true
[FAIL] C2 — shouldShowFieldError must hide errors while touched[field] is false
       Got: shownBeforeBlur=true (screams red error on mount)
[FAIL] C3 — parseGearNumber must return null for "   " and 94.5 for "94,5"
       Got: parseGearNumber("   ")=0, parseGearNumber("94,5")=null
[FAIL] C4 — createGearFormDraft must convert numeric fields to string for TextInput
       Got types: priceVnd=number, deliveryDays=number, ratingPercent=number
[FAIL] C5 — validateGearForm must catch bad SKU, http:// image, invalid email, and price range
       Got error keys: []
[FAIL] C6 — sanitizeGearPayload must drop unknown keys and applyGearFormSubmit must not mutate
       Got: leakedRole=true, leakedIsVerified=true, mutatedSameRef=true
--- STARTER AUDIT SUMMARY: 0/6 passed ---</div>

<p>Every <code>[FAIL]</code> pinpoints a concrete failure mode you will meet in PE and real projects: look at <code>C3</code> turning blank spaces into price <code>0</code>, <code>C4</code> handing raw numbers to <code>TextInput</code>, and <code>C6</code> leaking both <code>role</code> and <code>isVerified</code> while mutating the original array in place.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "Triple Chapter 2 Bug": Double Header, infinite <code>useFocusEffect</code> loop, and web <code>onChange</code> on Formik.</strong> Three mistakes account for most Chapter 2 debugging hours: (1) forgetting <code>options={{ headerShown: false }}</code> on the <code>MainTabs</code> screen inside <code>RootStack</code> causes two stacked top bars on every tab; (2) passing an unwrapped inline function that triggers state updates (for example, calling <code>setFavorites</code> inside <code>useFocusEffect(() =&gt; { loadFavorites(); })</code>) without <code>useCallback</code> gives React Navigation a new callback reference on every render ⇒ the effect re-runs after every render ⇒ <code>setState</code> triggers another render ⇒ infinite loop (and passing an <code>async</code> function directly returns a Promise instead of a cleanup function); and (3) copying web FER202 code with <code>onChange={handleChange('sku')}</code> instead of <code>onChangeText={handleChange('sku')}</code> breaks typing silently on React Native because <code>TextInput</code> emits a raw string through <code>onChangeText</code>.</p></div>

<h3>4. Progressive hints — read one tier at a time</h3>
<p>Try fixing a draft copy of <code>starterLab2Logic.mjs</code> yourself before reading Tier 2 and Tier 3. Each tier narrows the design without spoiling the thinking too early:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v">For <code>resolveGearTabIcon</code>, pick filled vs <code>-outline</code> icon names using <code>focused</code>, and return <code>favoriteCount &gt; 0 ? favoriteCount : undefined</code> for the badge. For <code>parseGearNumber</code>, test the trimmed string against <code>/^[+-]?&#92;d+(?:[.,]&#92;d+)?$/</code> BEFORE replacing <code>,</code> with <code>.</code> and calling <code>Number()</code>. Wrap every numeric field in <code>String(item.field ?? '')</code> inside <code>createGearFormDraft</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 2 · Structure</span><span class="lz-v">Check uniqueness of <code>sku</code> with <code>existingItems.some((it) =&gt; it.sku.toUpperCase() === skuNorm &amp;&amp; it.id !== editingId)</code> so Edit mode does not reject the item's own SKU. In <code>sanitizeGearPayload</code>, construct a brand-new object literal listing only the 10 allowed keys — never spread <code>...rawPayload</code>. For immutable submit, use <code>catalog.map(...)</code> on Edit and <code>[newRecord, ...catalog]</code> on Add.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 3 · Code skeleton</span><span class="lz-v">Compare your edge-case handling against the helper skeletons below before reading the full reference solution.</span></div>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Tier 3 hint skeleton — handle edge cases cleanly, then run 02-solution-verify.mjs</span>
const STRICT_DECIMAL_RE = /^[+-]?&#92;d+(?:[.,]&#92;d+)?$/;

export function parseGearNumber(raw) {
  if (raw === null || raw === undefined) return null;
  const text = String(raw).trim();
  if (!text || !STRICT_DECIMAL_RE.test(text)) return null;
  const num = Number(text.replace(',', '.'));
  return Number.isFinite(num) ? num : null;
}

export function resolveGearTabIcon(routeName, focused, favoriteCount = 0) {
  const icons = {
    Home: focused ? 'home' : 'home-outline',
    Favorites: focused ? 'heart' : 'heart-outline',
    AddGear: focused ? 'add-circle' : 'add-circle-outline',
  };
  const badge = routeName === 'Favorites' &amp;&amp; favoriteCount &gt; 0 ? favoriteCount : undefined;
  return { iconName: icons[routeName] ?? 'ellipse-outline', badge };
}

export function shouldShowFieldError(touched, errors, fieldName) {
  return Boolean(touched?.[fieldName] &amp;&amp; errors?.[fieldName]);
}</code></pre>

<h3>5. Self-grading rubric (10 points total)</h3>
<p>Grade your completed lab against the exact 10-point rubric below — structured like MMA301's Practical Exam and Assignment checklists:</p>

<table>
<thead><tr><th>Grading criterion</th><th>FLM Session / CLO</th><th>How to verify</th><th>Points</th></tr></thead>
<tbody>
<tr><td><strong>1. Nested 3-Tab-in-Stack &amp; safe params (R1)</strong></td><td>Session 9 · CLO4</td><td><code>MainTabs</code> uses <code>headerShown: false</code>; icons toggle filled/outline; <code>tabBarBadge</code> hides at 0; <code>parseGearDetailParams(undefined)</code> never crashes</td><td>2.0</td></tr>
<tr><td><strong>2. Focus lifecycle refresh (R2)</strong></td><td>Session 9 · CLO4</td><td><code>Favorites</code> and <code>Detail</code> use <code>useFocusEffect</code> + <code>useCallback</code>; toggling heart on Detail updates Favorites immediately without stale state</td><td>1.5</td></tr>
<tr><td><strong>3. Keyboard UX, strict numbers &amp; Edit strings (R3)</strong></td><td>Session 16 · CLO4</td><td><code>KeyboardAvoidingView</code> + <code>ScrollView</code> (<code>keyboardShouldPersistTaps="handled"</code>); <code>parseGearNumber</code> rejects <code>"   "</code>/<code>"2150k"</code> and parses <code>"94,5"</code>; Edit draft passes strings</td><td>1.5</td></tr>
<tr><td><strong>4. Formik + Yup validation parity (R4)</strong></td><td>Session 17 · CLO4</td><td>All 8 rules pass in Node &amp; Yup (SKU regex + unique check allowing self on Edit, HTTPS image, email, ranges)</td><td>2.0</td></tr>
<tr><td><strong>5. Touched timing, double-tap lock &amp; Pressable (R5)</strong></td><td>Sessions 16–17 · CLO4</td><td>Errors stay hidden until blur; early submit shows all; <code>isSubmitting</code> blocks double-tap; <code>onLongPress</code> toggles favorite with <code>hitSlop</code></td><td>1.5</td></tr>
<tr><td><strong>6. Security whitelist, immutable submit &amp; Expo Go run (R6)</strong></td><td>Sessions 9, 16–17 · CLO4</td><td><code>sanitizeGearPayload</code> drops <code>role</code>/<code>isVerified</code>; catalog updates immutably; <code>enableReinitialize</code> works cleanly on Expo Go</td><td>1.5</td></tr>
</tbody>
</table>
<p><em>Table note:</em> <strong>FLM Session</strong> refers to the official MMA301 syllabus schedule (Sessions 9, 16, and 17 belong to Chapter 2); <strong>CLO4</strong> covers mobile components, navigation, and user input.</p>

<div class="callout warn"><p><strong>Direct link to the 85-minute Practical Exam and Progress Test 1:</strong> In recent MMA301 PE papers on <a href="/exam?course=MMA301">/exam?course=MMA301</a> (such as Fruit Catalog and Origami Model Catalog), the common pattern uses 3 bottom tabs plus a Favorites screen, so the Favorites screen must refresh itself whenever it gains focus — forgetting <code>useFocusEffect</code> is a frequent reason the Favorite tab looks empty or stale until you restart the app. Meanwhile, FE and PT1 love testing <code>useIsFocused</code>, <code>useRoute</code>, <code>useNavigation</code>, <code>onChangeText</code>, and <code>TouchableNativeFeedback</code> (Android-only). Mastering this rubric locks in both exams at once.</p></div>

<h3>✅ Reference solution (read after trying)</h3>
<p>The complete pure logic module lives in <code>chay/mma301-d2-6-lab/lab2Logic.mjs</code>. It uses only standard ECMAScript operations (zero Node-only APIs and zero <code>new URL()</code> polyfill quirks), so copying it into Expo as <code>lab2Logic.js</code> works identically. Below are the core validation, sanitization, and immutable submit functions followed by two real Node verification runs:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/mma301-d2-6-lab/lab2Logic.mjs</span>
const SKU_RE = /^DG-[0-9]{2,4}$/;
const HTTPS_URI_RE = /^https:&#92;/&#92;/[^&#92;s/?#@]+(?:[/?#]|$)/i;
const SIMPLE_EMAIL_RE = /^[^&#92;s@]+@[^&#92;s@]+&#92;.[^&#92;s@]{2,}$/;

<span class="tok-comment">// Run ONLY after validateGearForm() passes. Invalid numeric fields stay null</span>
<span class="tok-comment">// (never silently coerced to 0); a real backend must reject invalid payloads with HTTP 400.</span>
export function sanitizeGearPayload(rawPayload) {
  const src = rawPayload &amp;&amp; typeof rawPayload === 'object' ? rawPayload : {};
  const ratingNum = parseGearNumber(src.ratingPercent);
  const priceNum = parseGearNumber(src.priceVnd);
  const daysNum = parseGearNumber(src.deliveryDays);

  <span class="tok-comment">// Strict whitelist — drops unknown/injected keys like role, isAdmin, isVerified</span>
  return {
    sku: trimCollapse(String(src.sku ?? '')).toUpperCase(),
    itemName: trimCollapse(String(src.itemName ?? '')),
    category: trimCollapse(String(src.category ?? 'Keyboard')),
    priceVnd: priceNum !== null ? Math.round(priceNum) : null,
    deliveryDays: daysNum !== null ? Math.round(daysNum) : null,
    ratingRatio: ratingNum !== null ? Number((ratingNum / 100).toFixed(4)) : null,
    imageUri: typeof src.imageUri === 'string' ? src.imageUri.trim() : '',
    contactEmail: trimCollapse(String(src.contactEmail ?? '')).toLowerCase(),
    isWireless: Boolean(src.isWireless),
    summary: trimCollapse(String(src.summary ?? '')),
  };
}

export function applyGearFormSubmit(catalog, values, editingItem = null) {
  const safeCatalog = Array.isArray(catalog) ? catalog : [];
  const cleanFields = sanitizeGearPayload(values);
  if (editingItem &amp;&amp; editingItem.id) {
    return safeCatalog.map((item) =&gt;
      item.id === editingItem.id ? { ...item, ...cleanFields, id: editingItem.id } : item
    );
  }
  <span class="tok-comment">// Lab-only temporary ID (length+1 collides after deletes/reloads);</span>
  <span class="tok-comment">// real apps use a backend-issued ID or Date.now()/UUID.</span>
  const newId = &#96;dg-&#36;{String(safeCatalog.length + 1).padStart(2, '0')}&#96;;
  return [{ id: newId, ...cleanFields }, ...safeCatalog];
}</code></pre>

<p><strong>Two important production caveats:</strong> (1) <code>sanitizeGearPayload</code> must run <em>only after</em> <code>validateGearForm</code> passes — returning <code>null</code> for invalid numbers ensures bad prices never silently become <code>0</code> VND, and a real backend API must reject invalid/<code>null</code> fields with HTTP <code>400 Bad Request</code>; (2) the <code>dg-&#36;{length + 1}</code> generator in <code>applyGearFormSubmit</code> is temporary for this Lab (it would collide after deletes or reloads) — in real apps, use a backend-generated ID or <code>Date.now()</code>/UUID.</p>

<p>Run <code>node chay/mma301-d2-6-lab/02-solution-verify.mjs</code> — all 6 verification checks turn green:</p>

<div class="out">=== REFERENCE SOLUTION VERIFY (LAB 2) ===
[PASS] C1 — Nested Tab icons, safe tabBarBadge, and defensive route.params parsing
       active=heart/badge:undefined | inactive=heart-outline/badge:2 | fallbackTitle="Gear Detail"
[PASS] C2 — useFocusEffect refreshes Favorites tab + touched gate hides premature errors
       useEffect([])=[dg-01] (stale) | useFocusEffect=[dg-01,dg-03] (fresh) | beforeBlur=hidden, afterBlur=shown
[PASS] C3 — parseGearNumber rejects blank/garbage/Infinity and normalizes comma decimals
       "   "-&gt;null | "94,5"-&gt;94.5 | "2150k"-&gt;null | "Infinity"-&gt;null | " 2150000 "-&gt;2150000
[PASS] C4 — createGearFormDraft converts all numeric fields to strings for TextInput
       priceVnd="2150000" (string) | deliveryDays="10" | ratingPercent="94"
[PASS] C5 — Declarative validation catches 8 dirty fields, blocks duplicate SKU, and allows self-SKU on Edit
       dirtyCount=8 | dupSkuBlocked=true | editOwnSkuErrors=0
[PASS] C6 — Payload whitelist strips injected keys, keeps bad numbers null, and updates immutably
       leakedRole=false | badPrice=null | sku=DG-205 | ratingRatio=0.955 | origLen=4 -&gt; afterAdd=5
--- SOLUTION SUMMARY: 6/6 passed ---</div>

<p>Next, run the end-to-end user journey simulation <code>node chay/mma301-d2-6-lab/03-nav-and-form-flow.mjs</code>. Note clearly that this Node script simulates React Navigation's back stack, focus refresh, keyboard focus chain, and Formik's <code>touched</code>/<code>isSubmitting</code>/<code>enableReinitialize</code> controller using pure JavaScript so you can inspect every transition deterministically:</p>

<div class="out">=== PART 1: NESTED TAB-IN-STACK &amp; FOCUS REFRESH ===
1. Launch      : MainTabs(Home)
2. Open Detail : MainTabs(Home) -&gt; Detail(dg-03)
3. Tap Heart   : favorites = ["dg-01","dg-03"]
4. Back + Tab  : MainTabs(Favorites)
5. Focus check : useEffect([]) = ["dg-01"] | useFocusEffect = ["dg-01","dg-03"]

=== PART 2: KEYBOARD FOCUS CHAIN (ANDROID VS IOS) ===
Android sku-&gt;next     : {"action":"focus_next","nextField":"itemName","note":"Call refs.itemName.current?.focus()"}
Android priceVnd-&gt;next: {"action":"focus_next","nextField":"deliveryDays","note":"Call refs.deliveryDays.current?.focus()"}
iOS priceVnd-&gt;next    : {"action":"tap_or_accessory","nextField":"deliveryDays","note":"iOS numeric pad has no Next key; user taps next input or uses InputAccessoryView"}
Multiline summary     : {"action":"newline_multiline","nextField":null,"note":"Multiline TextInput inserts newline; user submits via Save button"}

=== PART 3: FORMIK TOUCHED, DOUBLE-SUBMIT LOCK &amp; EDIT REINITIALIZE ===
1. Mount (untouched)  : visibleErrors = {}
2. Type bad SKU       : visibleErrors = {}
3. Blur SKU           : visibleErrors = {"sku":"Mã SKU phải theo mẫu DG-101 (2–4 chữ số)"}
4. Early submit       : status = validation_failed | visibleCount = 7
5. Double-tap submit  : tap1 = submitted | tap2 = blocked_double_submit | submitCount = 1
6. Saved clean record : id = dg-05 | sku = DG-209 | hasRoleKey = false | catalogLen = 5
7. Edit reinitialize  : sku = DG-102 | priceVndType = string | visibleErrors = {}</div>

<h4>Complete Expo React Native reference app (no .out — run on your phone with Expo Go)</h4>
<p>The complete Expo screens live in <code>chay/mma301-d2-6-lab/app/App.js</code> and <code>chay/mma301-d2-6-lab/app/gearValidationSchema.js</code>. Notice how the app imports the <em>exact same function names</em> you just verified with Node (<code>resolveGearTabIcon</code>, <code>parseGearDetailParams</code>, <code>createGearFormDraft</code>, <code>shouldShowFieldError</code>, <code>applyGearFormSubmit</code>):</p>

<pre><code class="language-jsx"><span class="tok-comment">// Excerpt from chay/mma301-d2-6-lab/app/App.js (full file in chay/mma301-d2-6-lab/app/)</span>
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Alert, FlatList, Image, Keyboard, KeyboardAvoidingView,
  Platform, Pressable, ScrollView, Switch, Text, TextInput, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer, useFocusEffect } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Formik } from 'formik';
import {
  applyGearFormSubmit, createGearFormDraft, parseGearDetailParams,
  resolveGearTabIcon, shouldShowFieldError, toggleFavoriteIdImmutable,
} from './lab2Logic';
import { createGearValidationSchema } from './gearValidationSchema';

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

<span class="tok-comment">// Inside GearFormScreen: Formik + Yup + KeyboardAvoidingView + ref.focus() + enableReinitialize</span>
&lt;KeyboardAvoidingView
  style&#61;{styles.flex1}
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
&gt;
  &lt;ScrollView contentContainerStyle={styles.formWrap} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"&gt;
    &lt;Formik
      initialValues={initialValues}
      enableReinitialize
      validationSchema={validationSchema}
      onSubmit={async (values, { resetForm }) =&gt; {
        Keyboard.dismiss();
        await new Promise((resolve) =&gt; setTimeout(resolve, 250));
        memoryStore.catalog = applyGearFormSubmit(memoryStore.catalog, values, editingItem);
        if (editingItem) navigation.goBack();
        else { resetForm(); navigation.navigate('Home'); }
      }}
    &gt;
      {({ values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit }) =&gt; {
        const showErr = (name) =&gt; shouldShowFieldError(touched, errors, name);
        return (
          &lt;View&gt;
            &lt;TextInput
              value={values.sku}
              onChangeText={handleChange('sku')}
              onBlur={handleBlur('sku')}
              autoCapitalize="characters"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() =&gt; nameRef.current?.focus()}
            /&gt;
            {showErr('sku') ? &lt;Text style&#61;{styles.errText}&gt;{errors.sku}&lt;/Text&gt; : null}
            <span class="tok-comment">{/* Remaining inputs + Switch + multiline summary + disabled={isSubmitting} Pressable */}</span>
          &lt;/View&gt;
        );
      }}
    &lt;/Formik&gt;
  &lt;/ScrollView&gt;
&lt;/KeyboardAvoidingView&gt;

<span class="tok-comment">// Root App: 3 Bottom Tabs nested cleanly inside Root NativeStack (no Double Header)</span>
export default function App() {
  return (
    &lt;SafeAreaProvider&gt;
      &lt;NavigationContainer&gt;
        &lt;RootStack.Navigator&gt;
          &lt;RootStack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} /&gt;
          &lt;RootStack.Screen name="Detail" component={DetailScreen} options={{ title: 'Chi tiết' }} /&gt;
          &lt;RootStack.Screen name="GearForm" component={GearFormScreen} options={{ title: 'Chỉnh sửa' }} /&gt;
        &lt;/RootStack.Navigator&gt;
      &lt;/NavigationContainer&gt;
    &lt;/SafeAreaProvider&gt;
  );
}</code></pre>

<h4>Run step by step on your phone with Expo Go</h4>
<p>Type these commands in order on your machine (use <code>--template blank</code> so React Navigation does not conflict with Expo Router's <code>app/</code> folder, and add <code>--tunnel</code> if campus Wi-Fi blocks LAN traffic):</p>

<pre><code class="language-bash">npx create-expo-app@latest deskgear-lab2 --template blank
cd deskgear-lab2
<span class="tok-comment"># 1. Check the exact Expo SDK &amp; React Native versions installed in your package.json</span>
cat package.json
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context formik yup @expo/vector-icons
<span class="tok-comment"># 2. Copy and rename .mjs -&gt; .js (adjust ../chay/... to your workspace path; on Windows CMD use copy)</span>
cp ../chay/mma301-d2-6-lab/gearCatalogData.mjs ./gearCatalogData.js
cp ../chay/mma301-d2-6-lab/lab2Logic.mjs ./lab2Logic.js
cp ../chay/mma301-d2-6-lab/app/gearValidationSchema.js ./gearValidationSchema.js
cp ../chay/mma301-d2-6-lab/app/App.js ./App.js
<span class="tok-comment"># In lab2Logic.js line 5, change './gearCatalogData.mjs' to './gearCatalogData'</span>
npx expo start</code></pre>

<ul>
<li><strong>Rename <code>.mjs</code> -&gt; <code>.js</code> cleanly:</strong> after running the <code>cp</code> commands above (or <code>Copy-Item</code> in PowerShell), open <code>lab2Logic.js</code> line 5 and change <code>'./gearCatalogData.mjs'</code> to <code>'./gearCatalogData'</code> so Metro bundles both files without a module-not-found error.</li>
<li><strong>Inspect <code>package.json</code> versions:</strong> right after <code>create-expo-app@latest</code> and <code>npx expo install</code>, check the exact <code>expo</code>, <code>react-native</code>, <code>react-native-screens</code>, and <code>react-native-safe-area-context</code> versions in your own <code>package.json</code> instead of relying on memorized version numbers.</li>
<li><strong>Fix Expo Go SDK mismatch errors:</strong> Expo Go only runs projects built on the exact SDK major version it supports. If scanning the QR code shows an "Incompatible Expo SDK" banner, first update the Expo Go app on your phone from the App Store / Google Play; if the phone app is still on a different SDK version shown in the banner, align your project with <code>npx expo install expo@&lt;sdk-major&gt;</code> followed by <code>npx expo install --fix</code>.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Home tab with Pressable cards &amp; long-press</div><div class="lz-nsub">Single header at the top (no Double Header), 3 bottom tabs with filled active icons, and a red badge on Favorites only when the count is above 0. Long-pressing a card toggles favorite with an Alert instead of opening Detail.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Stack Detail screen covering the tab bar</div><div class="lz-nsub">Tapping a card pushes <code>Detail</code> over <code>MainTabs</code> with the item's title set dynamically via <code>useLayoutEffect</code>, showing hero image, SKU, price, rating %, favorite toggle, and an Edit button.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Favorites tab synced by useFocusEffect</div><div class="lz-nsub">Toggling a heart on <code>Detail</code>, pressing Back, and tapping the <code>Favorites</code> tab shows the updated list and updated badge immediately without reloading the app.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Keyboard-safe Formik + Yup Add &amp; Edit flow</div><div class="lz-nsub">Opening <code>AddGear</code> shows zero red errors until blur or submit; tapping Save while saving locks double-taps; opening Edit from Detail pre-fills every <code>TextInput</code> with strings and returns updated data to Detail on Save.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting <code>.mjs</code> -&gt; <code>.js</code> rename, skipping <code>enableReinitialize</code>, or using <code>npm install</code> instead of <code>npx expo install</code>.</strong> When copying <code>lab2Logic.mjs</code> and <code>gearCatalogData.mjs</code> into your Expo project, rename them to <code>.js</code> so extensionless imports (<code>'./lab2Logic'</code>) resolve cleanly. Always install <code>react-native-screens</code> and <code>react-native-safe-area-context</code> via <code>npx expo install</code> so native modules match your Expo Go SDK version. Finally, if your Edit form reuses the same screen instance for different items, omitting <code>enableReinitialize</code> in Formik leaves the previous item's values stuck in the inputs.</p></div>

<h3>🚀 Stretch challenges (for learners going further)</h3>
<ul>
<li><strong>Wrap <code>MainTabs</code> inside a Drawer navigator:</strong> Add <code>@react-navigation/drawer</code> around <code>MainTabs</code> (using Lesson 2.3's pattern) with quick filters ("All Gear", "Wireless Only") and a top-left menu button calling <code>navigation.toggleDrawer()</code>.</li>
<li><strong>Cross-field Yup rule with <code>.when()</code>:</strong> Add a <code>batteryHours</code> field that becomes <code>required().min(2)</code> only when <code>isWireless</code> is toggled on, using Yup v1's callback form <code>.when('isWireless', { is: true, then: (schema) =&gt; schema.required() })</code>.</li>
<li><strong>iOS numeric keyboard toolbar:</strong> Add an iOS-only <code>&lt;InputAccessoryView&gt;</code> with "Next" and "Done" buttons linked to <code>priceVnd</code>, <code>deliveryDays</code>, and <code>ratingPercent</code> via <code>inputAccessoryViewID</code> so iPhone users get the same smooth focus chain as Android.</li>
<li><strong>Rebuild the form with React Hook Form + Zod:</strong> Clone <code>GearFormScreen</code> into a second file using <code>useForm</code>, <code>&lt;Controller&gt;</code>, and <code>zodResolver</code> from <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">Lesson 2.5</a>, then write three lines comparing render counts and TypeScript ergonomics.</li>
</ul>

<h3>🛠 Project Milestone 2 — Add 3-tab navigation, Detail screen, and a Formik/Yup form to your own capstone</h3>
<p>Now move from the sample DeskGear Catalog back to <strong>your own capstone project from <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d0-7-bat-dau-tai-day">Lesson 0.7</a></strong> (building directly on top of your <code>milestone-1</code> commit). The table below translates Milestone 2 for all six suggested topics; if you registered a self-chosen topic, apply the same three deliverables (3-Tab-in-Stack + <code>useFocusEffect</code> Favorites + Formik/Yup Add &amp; Edit form with at least 6 validated fields):</p>

<table>
<thead><tr><th>Capstone topic (Lesson 0.7)</th><th>What you build in Project Milestone 2</th></tr></thead>
<tbody>
<tr><td><strong>1. Study Café Catalog</strong></td><td>3 tabs (Home / Favorites / Add Café) + Stack Detail &amp; Edit; Formik + Yup form validating café name, district, hourly price, Wi-Fi speed/rating %, HTTPS photo URL, and contact email; long-press quick favorite.</td></tr>
<tr><td><strong>2. Indoor Plant Guide</strong></td><td>3 tabs (Home / Saved Plants / Add Plant) + Stack Detail &amp; Edit; Formik + Yup form validating plant code, light level, watering cycle days, care score %, pet-safe switch, and HTTPS photo URL.</td></tr>
<tr><td><strong>3. Campus Meal Explorer</strong></td><td>3 tabs (Home / Favorites / Add Dish) + Stack Detail &amp; Edit; Formik + Yup form validating dish name, region/category, price VNĐ, cook minutes, rating %, vegetarian switch, and HTTPS image URL.</td></tr>
<tr><td><strong>4. Home Workout Catalog</strong></td><td>3 tabs (Home / Saved / Add Workout) + Stack Detail &amp; Edit; Formik + Yup form validating workout code, muscle group, duration minutes, intensity %, no-equipment switch, and HTTPS cover URL.</td></tr>
<tr><td><strong>5. Tech Book Tracker</strong></td><td>3 tabs (Home / Reading List / Add Book) + Stack Detail &amp; Edit; Formik + Yup form validating ISBN/code, title, track (JS/Backend/Mobile), estimated read days, rating %, and author/publisher email.</td></tr>
<tr><td><strong>6. Weekend Trip Explorer</strong></td><td>3 tabs (Home / Bucket List / Add Spot) + Stack Detail &amp; Edit; Formik + Yup form validating spot code, province/area, travel minutes, budget VNĐ, motorbike-friendly switch, and HTTPS photo URL.</td></tr>
</tbody>
</table>

<h4>Required folder layout upgrade for Project Milestone 2</h4>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">src/navigation/RootNavigator.js</span><span class="lz-v">Root <code>NativeStack</code> wrapping <code>MainTabs</code> (<code>headerShown: false</code>) + <code>Detail</code> + <code>ItemForm</code>, using <code>@expo/vector-icons</code> and safe <code>tabBarBadge</code>.</span></div>
<div class="lz-layer"><span class="lz-k">src/screens/HomeScreen.js &amp; FavoritesScreen.js</span><span class="lz-v">Both subscribe to focus with <code>useFocusEffect</code> + <code>useCallback</code>; cards support tap-to-Detail and <code>onLongPress</code> quick favorite.</span></div>
<div class="lz-layer"><span class="lz-k">src/screens/DetailScreen.js</span><span class="lz-v">Defensive <code>route.params</code> parser, dynamic header via <code>useLayoutEffect</code> + <code>setOptions</code>, favorite button, and Edit button.</span></div>
<div class="lz-layer"><span class="lz-k">src/screens/ItemFormScreen.js</span><span class="lz-v">Reusable Add/Edit form wrapped in <code>KeyboardAvoidingView</code> + <code>ScrollView</code> (<code>keyboardShouldPersistTaps="handled"</code>), <code>ref.focus()</code> chain, Formik + <code>enableReinitialize</code>, and <code>isSubmitting</code> lock.</span></div>
<div class="lz-layer"><span class="lz-k">src/validation/itemSchema.js &amp; src/logic/lab2Logic.js</span><span class="lz-v">Yup validation schema paired with pure Node-testable rules, strict decimal parser, and payload whitelist (<code>stripUnknown</code>).</span></div>
<div class="lz-layer"><span class="lz-k">scripts/verify-m2.mjs &amp; docs/ai-prompts.md</span><span class="lz-v">Node verification script testing nav params, number parsing, validation rules, and payload sanitization; updated AI prompt log if you used ChatGPT/Gemini/V0 (FLM rule).</span></div>
</div>

<div class="note-ct"><strong>Production habit from cuongthai.com:</strong> On cuongthai.com's web (Next.js) and iOS (CT Language) ecosystem, keeping navigation param parsers and form validation rules as pure modules means one fast Node script catches broken edge cases before you ever open a simulator or run a cloud build — and the exact same validation contract is mirrored on the Express/Node backend so client-side checks never stand alone. To go deeper into Expo Router (file-based navigation) and production mobile forms in our separate React Native &amp; Expo course (not MMA301), read <a href="/courses/react-native/learn?lessonSlug=rn-3-2-tab-stack">/courses/react-native Lesson 3.2</a>, <a href="/courses/react-native/learn?lessonSlug=rn-3-3-dynamic-route">Lesson 3.3</a>, <a href="/courses/react-native/learn?lessonSlug=rn-4-4-form-mobile">Lesson 4.4</a> (separate React Native course, not MMA301 Lesson 4.4 SQLite), and compare with <a href="/courses/react/learn?lessonSlug=rx-moc-3">/courses/react Project Milestone 3</a>.</div>

<div class="callout ok"><p><strong>🎯 Project Milestone 2 — Done when:</strong></p>
<ul>
<li>Your Git repo contains a clean commit/tag (<code>milestone-2</code>) upgrading your Milestone 1 project with the 6-layer structure above.</li>
<li>Running <code>node scripts/verify-m2.mjs</code> passes 100% of checks: active/inactive tab icons, defensive params, focus refresh simulation, strict number/comma parsing, string Edit drafts, all validation rules, and Mass Assignment stripping.</li>
<li>On Expo Go (phone or emulator), all 3 tabs work with no Double Header, toggling a favorite on Detail refreshes Favorites immediately on return, Add creates a new item that appears on Home, and Edit pre-fills inputs cleanly without keyboard overlap.</li>
<li>Any AI prompts used (ChatGPT, Gemini, V0) are logged with your own edits in <code>docs/ai-prompts.md</code> per FLM policy.</li>
</ul>
<p><strong>📤 Submit / record in your repo README:</strong> Git repo link + <code>milestone-2</code> tag, 3 screenshots (Home tab, Detail screen, Formik validation in action), and terminal output of <code>node scripts/verify-m2.mjs</code>.</p>
</div>

<h3>🎯 What the exam asks</h3>
<p>Chapter 2 synthesis questions show up heavily in both the Final Exam (FE — 50 MCQs) and Progress Test 1, as well as the Practical Exam 85-minute build. Use these five scenario questions as a quick self-check before taking the interactive 8-question Chapter 2 Quiz in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-7-quiz">Lesson 2.7</a>:</p>

<ol>
  <li><strong>Question 1 (Double Header when nesting Tabs inside a Stack):</strong> You nest <code>MainTabs</code> (a Bottom Tab Navigator) as a screen inside <code>RootStack</code> (a Native Stack Navigator). When opening the app, two stacked headers appear at the top of the Home screen. What is the cleanest fix?<br>
  A. Remove <code>NavigationContainer</code> from <code>App.js</code><br>
  B. Add <code>options={{ headerShown: false }}</code> on the <code>RootStack.Screen</code> that renders <code>MainTabs</code><br>
  C. Wrap every tab screen in a second <code>NavigationContainer</code><br>
  D. Switch <code>createBottomTabNavigator</code> to <code>createDrawerNavigator</code><br>
  <strong>Answer: B.</strong> Both the outer Stack and inner Tab render headers by default; hiding the outer Stack header on the nested tab container eliminates the Double Header while keeping native back headers on pushed screens like <code>Detail</code>.</li>

  <li><strong>Question 2 (<code>useFocusEffect</code> infinite loop):</strong> A student wants the Favorites tab to reload whenever it comes into focus and writes <code>useFocusEffect(() =&gt; { loadFavorites(); });</code> without <code>useCallback</code>, where <code>loadFavorites()</code> calls <code>setFavorites(...)</code>. As soon as the tab opens, the app freezes in an infinite re-render loop. Why?<br>
  A. <code>useFocusEffect</code> cannot be used inside a Bottom Tab screen<br>
  B. Passing an unwrapped inline function changes the callback reference on every render ⇒ <code>useFocusEffect</code> re-runs after every render ⇒ <code>loadFavorites()</code> calls <code>setFavorites</code> ⇒ triggers another render ⇒ infinite loop<br>
  C. <code>useFocusEffect</code> requires a second dependency array parameter like <code>useEffect</code><br>
  D. <code>loadFavorites</code> must be wrapped inside <code>StyleSheet.create</code><br>
  <strong>Answer: B.</strong> An inline callback changes reference on every render ⇒ <code>useFocusEffect</code> re-runs after every render ⇒ calling <code>setFavorites</code> triggers another render ⇒ infinite loop. React Navigation explicitly requires wrapping the callback passed to <code>useFocusEffect</code> inside <code>useCallback(..., [deps])</code> so it runs only on focus transitions and real dependency changes.</li>

  <li><strong>Question 3 (Edit form numeric <code>TextInput</code> &amp; whitespace trap):</strong> In Edit mode, a screen initializes <code>priceVnd</code> with the raw number <code>2150000</code> and validates it with <code>Number(value) &gt;= 0</code>. What two bugs happen?<br>
  A. <code>TextInput</code> rejects non-string <code>value</code> (warning/crash or empty display), AND clearing the box to spaces <code>"   "</code> evaluates <code>Number("   ") === 0</code>, silently passing the <code>&gt;= 0</code> check<br>
  B. <code>TextInput</code> automatically converts numbers to formatted currency strings<br>
  C. <code>Number("   ")</code> returns <code>NaN</code>, so whitespace is always rejected safely<br>
  D. React Native blocks <code>keyboardType="number-pad"</code> in Edit mode<br>
  <strong>Answer: A.</strong> Always pass strings (<code>String(item.priceVnd)</code>) into <code>TextInput</code> and trim/regex-validate before converting to numbers.</li>

  <li><strong>Question 4 (Formik handler on React Native + error timing):</strong> A developer migrates a web Formik form to React Native by writing <code>&lt;TextInput value={values.sku} onChange={handleChange('sku')} /&gt;</code> and renders <code>{errors.sku &amp;&amp; &lt;Text&gt;{errors.sku}&lt;/Text&gt;}</code>. What goes wrong?<br>
  A. Nothing — <code>onChange</code> and <code>onChangeText</code> are identical in Formik on React Native<br>
  B. Typing does not update <code>values.sku</code> cleanly because React Native expects <code>onChangeText={handleChange('sku')}</code>, AND checking only <code>errors.sku</code> without <code>touched.sku</code> shows red errors before the user touches the field<br>
  C. Formik disables Yup whenever <code>TextInput</code> has a <code>placeholder</code><br>
  D. <code>handleChange</code> only works with uncontrolled refs<br>
  <strong>Answer: B.</strong> On React Native, bind <code>onChangeText={handleChange('field')}</code> + <code>onBlur={handleBlur('field')}</code> and gate errors with <code>touched.field &amp;&amp; errors.field</code>.</li>

  <li><strong>Question 5 (Hooks &amp; touch events in React Navigation / RN):</strong> Inside a deeply nested button component inside <code>DetailScreen</code> (which does not receive <code>route</code> as a prop), which hook reads the current screen's route parameters, and what happens if a <code>Pressable</code> has both <code>onPress</code> and <code>onLongPress</code> when the user holds down past <code>delayLongPress</code>?<br>
  A. <code>useNavigation()</code> reads params; both <code>onLongPress</code> and <code>onPress</code> fire back-to-back<br>
  B. <code>useRoute()</code> reads <code>route.params</code>; firing <code>onLongPress</code> suppresses <code>onPress</code> for that gesture<br>
  C. <code>useIsFocused()</code> reads <code>route.params</code>; <code>onPress</code> fires first then cancels <code>onLongPress</code><br>
  D. <code>useFocusEffect()</code> returns <code>route.params</code>; <code>Pressable</code> ignores <code>onLongPress</code> on iOS<br>
  <strong>Answer: B.</strong> <code>useRoute()</code> gives any descendant access to <code>route.name</code> and <code>route.params</code>, and <code>Pressable</code> cancels <code>onPress</code> once <code>onLongPress</code> triggers so a long-press quick favorite does not accidentally open Detail.</li>
</ol>

<h3>How companies do this</h3>
<ul>
  <li><strong>Typed route parameter maps &amp; defensive deep-link guards:</strong> Production teams define a single TypeScript <code>RootStackParamList</code> and validate incoming deep-link params (just like <code>parseGearDetailParams</code>) so malformed push notifications or marketing links show a polite fallback screen instead of crashing.</li>
  <li><strong>Shared validation contracts across mobile and backend:</strong> Teams using TypeScript on both React Native and Node.js/Express (see <a href="/academy/courses/web-development-project">WDP301</a> and <a href="/courses/react/learn?lessonSlug=rx-3-2-react-hook-form">/courses/react Lesson 3.2</a>) often share Zod or Yup schemas in a shared package so client UX and server security rules stay 100% in sync — while keeping server-side validation mandatory.</li>
  <li><strong>Real-device keyboard QA matrix:</strong> Because <code>KeyboardAvoidingView</code>, <code>windowSoftInputMode</code>, and iOS numeric keyboards behave differently across physical iPhones and Android OEMs, mobile QA checklists explicitly test scrolling to the bottom submit button on small screens with the keyboard open, and larger apps often adopt dedicated libraries like <code>react-native-keyboard-controller</code>.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Why would you nest a Bottom Tab Navigator inside a Root Native Stack instead of putting Tabs at the very top?"</strong><br>
  <em>Concise answer:</em> Putting <code>MainTabs</code> inside a Root Stack lets screens like <code>Detail</code>, <code>Edit</code>, or <code>Checkout</code> push full-screen over the bottom tab bar cleanly (matching standard mobile UX and MMA301 PE layouts). You set <code>headerShown: false</code> on the nested tab screen to avoid a Double Header.</li>
  <li><strong>"Why does a Bottom Tab screen show stale data if you only fetch inside <code>useEffect(..., [])</code>, and how do you fix it?"</strong><br>
  <em>Concise answer:</em> React Navigation keeps visited tab screens mounted in memory so switching tabs feels instant, meaning <code>useEffect(..., [])</code> runs only on the first visit. Wrapping the reload logic in <code>useFocusEffect(useCallback(() =&gt; { ... }, []))</code> guarantees the screen refreshes every time the user returns to it.</li>
  <li><strong>"If you already validate a mobile form with Formik and Yup, why do you still need server-side validation and field whitelisting?"</strong><br>
  <em>Concise answer:</em> Formik and Yup run on the user's device to give fast, friendly UX — not to enforce security. Anyone can inspect network calls and hit the API directly with <code>curl</code> or Postman, sending invalid values or extra fields like <code>role: "admin"</code> (Mass Assignment). The backend must always validate and whitelist fields independently.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/mma301-d2-6-lab/01-starter-audit.mjs</code> and inspect every <code>[FAIL]</code> line from C1 to C6.</li>
<li>Copy <code>starterLab2Logic.mjs</code> to a scratch file and fix all 6 bugs yourself without peeking at <code>lab2Logic.mjs</code>; then verify against <code>node chay/mma301-d2-6-lab/02-solution-verify.mjs</code>.</li>
<li>Run <code>node chay/mma301-d2-6-lab/03-nav-and-form-flow.mjs</code> and trace the difference between <code>useEffect([])</code> and <code>useFocusEffect</code>, the Android vs iOS focus chain, and double-tap blocking.</li>
<li>Create a fresh Expo blank app (<code>npx create-expo-app@latest deskgear-lab2 --template blank</code>), install the navigation and Formik/Yup packages with <code>npx expo install</code>, copy the files from <code>chay/mma301-d2-6-lab/</code> (renaming <code>.mjs</code> to <code>.js</code>), and test Add, Edit, Detail, Favorites refresh, and long-press on Expo Go.</li>
<li>Upgrade your own capstone repo to <strong>Project Milestone 2</strong>, pass <code>node scripts/verify-m2.mjs</code>, and tag <code>milestone-2</code>.</li>
</ol><p><strong>Done when:</strong> <code>02-solution-verify.mjs</code> prints <code>6/6 passed</code>, your capstone's <code>scripts/verify-m2.mjs</code> passes cleanly, and Expo Go runs your 3-tab + Detail + Formik/Yup Edit flow with zero Double Header and zero keyboard overlap.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Nested Navigators</span><span class="v">Placing one navigator inside another (such as Bottom Tabs inside a Root Native Stack) to control which screens display or hide the tab bar.</span></div>
<div class="kv"><span class="k">Double Header</span><span class="v">A layout bug where both an outer Stack and an inner Tab/Stack draw navigation bars; fixed by setting <code>headerShown: false</code> on the parent container screen.</span></div>
<div class="kv"><span class="k">useFocusEffect</span><span class="v">A React Navigation hook (always paired with <code>useCallback</code>) that runs side effects every time a screen becomes focused rather than only on initial mount.</span></div>
<div class="kv"><span class="k">KeyboardAvoidingView</span><span class="v">A React Native container that adjusts padding or height when the on-screen keyboard appears so inputs and submit buttons remain visible.</span></div>
<div class="kv"><span class="k">Focus Chain (ref.focus)</span><span class="v">Linking sequential <code>TextInput</code> components via <code>useRef</code>, <code>returnKeyType="next"</code>, and <code>onSubmitEditing</code> so users advance smoothly across fields.</span></div>
<div class="kv"><span class="k">Touched State</span><span class="v">Formik's map tracking which fields the user has visited (blurred) or attempted to submit, ensuring red errors appear at the right moment.</span></div>
<div class="kv"><span class="k">enableReinitialize</span><span class="v">A Formik prop that resets form values whenever <code>initialValues</code> changes — essential when reusing one form screen to edit different records.</span></div>
<div class="kv"><span class="k">Mass Assignment</span><span class="v">A security vulnerability where untrusted extra fields (like <code>role: "admin"</code>) are copied straight into saved records; prevented by explicit field whitelisting.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Chapter 2 turns a static screen into a real multi-screen mobile app by combining React Navigation (Session 9), keyboard-safe <code>TextInput</code> &amp; touch events (Session 16), and Formik + Yup validation (Session 17) under CLO4.</li>
<li>Nesting 3 Bottom Tabs inside a Root Native Stack (<code>headerShown: false</code>) with defensive <code>route.params</code> parsing and <code>useFocusEffect</code> + <code>useCallback</code> mirrors the exact Practical Exam architecture and kills stale Favorites bugs.</li>
<li>Every <code>TextInput</code> requires string state (including Edit drafts via <code>String(...)</code>), strict whitespace/comma number parsing, and <code>KeyboardAvoidingView</code> + <code>ScrollView</code> (<code>keyboardShouldPersistTaps="handled"</code>).</li>
<li>Formik + Yup delivers calm UX only when paired with <code>onChangeText={handleChange(...)}</code>, <code>touched &amp;&amp; errors</code> error gating, <code>isSubmitting</code> double-tap protection, and <code>enableReinitialize</code> for Edit mode.</li>
<li>Client-side validation is UX, never a security boundary: always whitelist fields (<code>stripUnknown</code>), use linear regexes, and repeat validation on the backend.</li>
<li>Next step: lock in Chapter 2 with <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-7-quiz">Lesson 2.7 — Chapter 2 Quiz</a>, then move to <code>useState</code>/<code>useReducer</code> in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-3-usestate-usereducer">Lesson 3.3</a> and real shared state in <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-4-context-api">Lessons 3.4</a>–<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-5-redux-toolkit">3.5 (Context API / Redux Toolkit)</a>.</li>
</ul>

<a class="link-card" href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-7-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Lesson 2.7 — Chapter 2 Quiz (8 exam-style questions)</span><span class="lc-sub">Test your mastery of React Navigation, keyboards, touch events, and Formik/Yup before starting Chapter 3.</span></span>
</a>
<a class="link-card" href="/exam?course=MMA301">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MMA301 Exam Room — Real PE &amp; FE papers</span><span class="lc-sub">Compare your 3-tab-in-Stack layout and form validation directly against real Practical Exam tasks and FE questions.</span></span>
</a>
<a class="link-card" href="/courses/react-native/learn?lessonSlug=rn-4-4-form-mobile">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">/courses/react-native · Lesson 4.4 — Forms and keyboards (separate React Native course, not MMA301)</span><span class="lc-sub">Want production-level depth with Expo Router and TypeScript forms? Continue with this deep-dive lesson in the separate React Native &amp; Expo course.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/nesting-navigators" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Nesting navigators</span><span class="lc-sub">Official guide on hiding duplicate headers, navigating to nested screens, and structuring Tab-in-Stack apps.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/use-focus-effect" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — useFocusEffect</span><span class="lc-sub">Official reference explaining why useCallback is mandatory and how to clean up async side effects on blur.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/keyboardavoidingview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — KeyboardAvoidingView</span><span class="lc-sub">Official API reference for behavior, keyboardVerticalOffset, and iOS/Android layout adjustments.</span></span>
</a>
<a class="link-card" href="https://formik.org/docs/guides/react-native" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Formik Docs — React Native Guide</span><span class="lc-sub">Official guide to wiring handleChange, handleBlur, handleSubmit, and validationSchema with TextInput.</span></span>
</a>
<a class="link-card" href="https://github.com/jquense/yup" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Yup Official Repository &amp; Schema API</span><span class="lc-sub">Complete reference for string, number, transform, matches, test, when, and stripUnknown rules.</span></span>
</a>
<a class="link-card" href="https://www.youtube.com/watch?v=0-S5a0eXPoc" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">YouTube — React Native Tutorial for Beginners (Programming with Mosh)</span><span class="lc-sub">English-subtitled walkthrough reinforcing React Native components, input handling, and clean screen organization.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MMA301 · Chương 2 · Bài 2.6 · Lab 2 &amp; Mốc dự án 2 (Buổi 9, 16–17 FLM · CLO4)</span>
<h2>Nâng cấp ứng dụng một màn hình thành app 3 tab + Stack + Formik/Yup kiểm chứng bằng Node</h2>
<p class="lead">Đọc lý thuyết về navigator lồng nhau (nested navigator), <code>useFocusEffect</code> hay Formik và Yup sẽ trôi rất nhanh nếu bạn chưa tự tay nối nhiều màn hình thật, cảm nhận bàn phím ảo đẩy ô nhập trên điện thoại và sửa một bộ kiểm đỏ rực thành xanh hết. Bài Lab này tổng hợp toàn bộ Chương 2 (ứng với <strong>Buổi 9 và 16–17 của FLM, CLO4</strong>): bước 1 bạn sửa bản nâng cấp nhiều màn hình đang lỗi của <strong>DeskGear Catalog</strong> cho tới khi 6/6 phép kiểm Node báo xanh và chạy mượt trên Expo Go; bước 2 bạn hoàn thiện <strong>Mốc dự án 2</strong> cho chính đề tài dự án xuyên suốt bạn đã chọn ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d0-7-bat-dau-tai-day">Bài 0.7</a>.</p>

<h3>1. Bối cảnh và đề bài thực tế: nâng cấp DeskGear Catalog thành app nhiều màn hình có form chuẩn</h3>
<p>Hãy hình dung tuần thứ hai kỳ thực tập <strong>OJT</strong> (On-the-Job Training — thực tập doanh nghiệp một học kỳ của sinh viên ĐH FPT) tại FPT Software. Ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d1-9-lab">Lab 1</a>, bạn đã hoàn thiện màn hình đơn <strong>DeskGear Catalog</strong> (Sổ tay Thiết bị Bàn học) với lưới thẻ Flexbox co giãn và bảng màu Sáng/Tối. Tuần này Quản lý sản phẩm (Product Manager) yêu cầu nâng cấp lên phiên bản 2: bỏ hộp thoại Modal xem nhanh tạm thời, chuyển sang kiến trúc chuẩn di động 3 tab nằm trong Stack (<strong>Home</strong>, <strong>Favorites</strong>, <strong>AddGear</strong> + màn hình <strong>Detail</strong> và <strong>Edit</strong> đầy đủ), có form tránh bàn phím ảo, kiểm tra hợp lệ bằng Formik + Yup và nhấn giữ thẻ để yêu thích nhanh.</p>
<p>Một bạn cùng nhóm dựng vội bản nháp trước giờ ăn trưa và làm hỏng trọn 6 cơ chế cốt lõi của Chương 2 — mỗi lỗi ứng với một yêu cầu R1–R6 bên dưới:</p>
<ul>
<li><strong>R1 (Điều hướng &amp; Params):</strong> Icon tab đang mở không đổi sang dạng tô đặc, hiện huy hiệu số <code>0</code> thừa thãi khi danh sách yêu thích rỗng, và mở đường dẫn sâu (deep link) thiếu <code>route.params</code> làm sập màn hình Detail.</li>
<li><strong>R2 (Vòng đời Focus):</strong> Tab Yêu thích (Favorites) bị cũ dữ liệu dù bạn vừa bấm tim ở màn Detail.</li>
<li><strong>R3 (Bàn phím &amp; Kiểu số):</strong> Gõ toàn dấu cách vào ô giá bán lại lặng lẽ biến thành số <code>0</code>, số thập phân dấu phẩy kiểu Việt Nam như <code>94,5</code> bị hỏng, và mở chế độ Sửa (Edit) truyền thẳng kiểu số vào <code>TextInput</code>.</li>
<li><strong>R4 (Kiểm tra khai báo):</strong> Mã SKU sai mẫu, ảnh <code>http://</code> kém an toàn, email sai định dạng và số ngoài miền vẫn lọt qua không bị chặn.</li>
<li><strong>R5 (Hiện lỗi đúng lúc &amp; Cảm ứng):</strong> Form vừa mở đã hét lỗi đỏ rực khi người dùng chưa chạm vào ô nào, và bấm đúp nhanh có thể nộp trùng hai lần.</li>
<li><strong>R6 (Danh sách trắng &amp; Bất biến):</strong> Nút Lưu nhận luôn trường lạ kiểu <code>role: "admin"</code> đồng thời sửa trực tiếp (mutate) mảng danh mục gốc.</li>
</ul>
<p>Hãy liên tưởng đợt nâng cấp này giống việc <strong>biến một căn phòng trưng bày đơn thành một cửa hàng nhiều phòng chuyên nghiệp</strong>: <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">Bài 2.3 (React Navigation)</a> lắp bảng chỉ dẫn và cửa thông phòng (Bottom Tabs + Native Stack + <code>useFocusEffect</code>); <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Bài 2.4 (TextInput &amp; Touch)</a> thiết kế quầy ghi phiếu gọn tay để bàn phím không bao giờ che tờ phiếu và khách nhảy mượt từ ô này sang ô kia; còn <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">Bài 2.5 (Formik &amp; Yup)</a> bố trí nhân viên lễ tân điềm tĩnh chỉ nhắc lỗi khi khách rời ô, khoá nút tránh nộp trùng và bóc sạch nhãn dán lạ trước khi lưu sổ. Giống Lab 1, <strong>DeskGear Catalog</strong> cố ý nằm <em>ngoài</em> 6 đề tài gợi ý ở Bài 0.7 để bạn luyện chắc tay nghề rồi tự áp dụng sang đề tài riêng ở Mốc dự án 2.</p>

<p><img src="https://media.cuongthai.com/images/academy/MMA301/mma301-d2-6-lab-a1.webp" alt="Minh hoạ kiến trúc app di động 3 tab ở đáy nối sang màn hình chi tiết trên ngăn xếp và màn hình form tránh bàn phím có kiểm tra hợp lệ kèm lá chắn bảo mật"></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1 · 2.1 &amp; 2.3</span><span class="lz-t">Navigator lồng &amp; Params</span><span class="lz-d"><code>NativeStack</code> gốc bọc <code>MainTabs</code> (<code>headerShown: false</code>) + <code>Detail</code> + <code>GearForm</code>; đọc <code>route.params</code> phòng thủ và đổi icon tab tô đặc/viền mảnh.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2 · 2.3</span><span class="lz-t">Vòng đời Focus</span><span class="lz-d"><code>useFocusEffect</code> bọc trong <code>useCallback</code> tải lại <code>Favorites</code> và <code>Detail</code> mỗi lần màn hình được quay lại, triệt tiêu dữ liệu cũ trên tab.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3 · 2.2 &amp; 2.4</span><span class="lz-t">Bàn phím &amp; Cảm ứng</span><span class="lz-d"><code>KeyboardAvoidingView</code> + <code>ScrollView</code>, ép kiểu số/dấu phẩy chặt, chuyển số sang chuỗi ở chế độ Sửa, chuỗi <code>ref.focus()</code> và <code>Pressable</code> kèm <code>onLongPress</code>.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 4 · 2.5</span><span class="lz-t">Formik, Yup &amp; An toàn</span><span class="lz-d">Luật kiểm khai báo, hiện lỗi đúng lúc với <code>touched &amp;&amp; errors</code>, khoá bấm đúp <code>isSubmitting</code>, <code>enableReinitialize</code> và lọc danh sách trường cho phép.</span></div>
</div>

<p><strong>Ranh giới phạm vi:</strong> Chương 2 tập trung trọn vào điều hướng, sự kiện chạm, bàn phím và kiểm tra form. Bạn <em>chưa cần</em> dùng Context API, Redux Toolkit, <code>AsyncStorage</code> hay gọi MockAPI từ xa — ở đây ta cố ý dùng một kho tạm trong bộ nhớ (in-memory store) gọn gàng, rồi nâng cấp state reducer ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-3-usestate-usereducer">Bài 3.3</a>, state dùng chung ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-4-context-api">Bài 3.4</a>–<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-5-redux-toolkit">3.5 (Context API / Redux Toolkit)</a> và lưu trữ bền vững/API thật ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d4-3-asyncstorage">Chương 4 (Bài 4.3 &amp; 4.5)</a>.</p>

<h3>2. 6 yêu cầu bắt buộc (R1–R6)</h3>
<p>Bài Lab này bao phủ trọn <strong>Buổi 9, 16 và 17 của FLM</strong> cùng <strong>CLO4</strong> (bạn có thể xem lướt lại <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-1-navigation">Bài 2.1</a> và <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-2-input-touch">Bài 2.2</a> nếu muốn ôn nhanh cú pháp nền). Xem nhanh bảng ánh xạ bên dưới trước để nắm rõ mỗi yêu cầu cần viết hàm nào và đặt ở tệp nào:</p>

<table>
<thead><tr><th>Yêu cầu</th><th>Hàm cần viết / prop chính</th><th>Tệp</th><th>Bài liên quan</th></tr></thead>
<tbody>
<tr><td><strong>R1 · Điều hướng lồng &amp; Params</strong></td><td><code>resolveGearTabIcon</code>, <code>parseGearDetailParams</code>, <code>headerShown: false</code>, <code>setOptions</code></td><td><code>lab2Logic.mjs</code>, <code>app/App.js</code></td><td>2.3</td></tr>
<tr><td><strong>R2 · Làm mới theo Focus</strong></td><td><code>simulateFocusRefreshComparison</code>, <code>useFocusEffect</code> + <code>useCallback</code></td><td><code>lab2Logic.mjs</code>, <code>app/App.js</code></td><td>2.3</td></tr>
<tr><td><strong>R3 · Bàn phím &amp; Kiểu số</strong></td><td><code>parseGearNumber</code>, <code>createGearFormDraft</code>, <code>KeyboardAvoidingView</code>, <code>ref.focus()</code></td><td><code>lab2Logic.mjs</code>, <code>app/App.js</code></td><td>2.4</td></tr>
<tr><td><strong>R4 · Kiểm tra Form</strong></td><td><code>validateGearForm</code> (8 luật) + <code>createGearValidationSchema</code> (bản Yup)</td><td><code>lab2Logic.mjs</code>, <code>app/gearValidationSchema.js</code></td><td>2.5</td></tr>
<tr><td><strong>R5 · Hiện lỗi &amp; Cảm ứng</strong></td><td><code>shouldShowFieldError</code>, <code>createGearFormController</code>, <code>touched</code>, <code>isSubmitting</code>, <code>Pressable</code></td><td><code>lab2Logic.mjs</code>, <code>app/App.js</code></td><td>2.4–2.5</td></tr>
<tr><td><strong>R6 · Danh sách trắng &amp; Sửa</strong></td><td><code>sanitizeGearPayload</code> (<code>stripUnknown</code>), <code>applyGearFormSubmit</code>, <code>enableReinitialize</code></td><td><code>lab2Logic.mjs</code>, <code>app/App.js</code></td><td>2.3–2.5</td></tr>
</tbody>
</table>

<p><em>Nhắc nhanh 3 thuật ngữ Formik/Yup mới gặp ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">Bài 2.5</a> (dùng trong R5–R6):</em> <code>touched</code> là đối tượng của Formik đánh dấu ô nào người dùng đã rời khỏi (blur) hoặc bấm nộp để lỗi không bật sớm khi vừa mở màn; <code>stripUnknown</code> là tuỳ chọn lọc danh sách trắng của Yup tự cắt bỏ mọi khoá lạ không khai báo trong schema; còn <code>enableReinitialize</code> là prop của Formik giúp nạp lại dữ liệu form mỗi khi <code>initialValues</code> thay đổi (bắt buộc khi dùng chung một màn Sửa cho nhiều thiết bị khác nhau).</p>

<ol>
<li><strong>R1 — Lồng 3 Bottom Tab trong Root Stack &amp; đọc tham số phòng thủ (Buổi 9 FLM · CLO4 · Bài 2.3):</strong><br>
• Đặt <code>MainTabs</code> (<code>Home</code>, <code>Favorites</code>, <code>AddGear</code>) bên trong <code>NativeStack</code> gốc cùng với <code>Detail</code> và <code>GearForm</code>, đặt <code>headerShown: false</code> cho <code>MainTabs</code> để tránh thanh tiêu đề kép (Double Header).<br>
• Viết <code>resolveGearTabIcon(routeName, focused, favoriteCount)</code> chọn icon Ionicons tô đặc hay viền mảnh (<code>home</code>, <code>heart</code>, <code>add-circle</code>) và trả <code>undefined</code> cho <code>tabBarBadge</code> khi <code>favoriteCount === 0</code>.<br>
• Viết <code>parseGearDetailParams(params)</code> để thiếu hoặc sai <code>route.params</code> không ném lỗi và rơi về <code>"Gear Detail"</code>; đổi tiêu đề màn Detail bằng <code>navigation.setOptions</code> trong <code>useLayoutEffect</code>.</li>
<li><strong>R2 — Làm mới theo vòng đời focus thay vì để tab bị cũ dữ liệu (Buổi 9 FLM · CLO4 · Bài 2.3):</strong><br>
• Bottom Tabs giữ các màn hình đã mở sống sẵn trong RAM nên <code>useEffect(..., [])</code> chỉ chạy một lần lúc mount và bỏ lỡ thay đổi yêu thích ở <code>Home</code> hay <code>Detail</code>.<br>
• Dùng <code>useFocusEffect</code> bọc <code>useCallback</code> kèm cờ dọn dẹp trên <code>Favorites</code> và <code>Detail</code>, đồng thời chứng minh sự khác biệt bằng Node qua <code>simulateFocusRefreshComparison(initialFavs, mutatedFavs)</code>.</li>
<li><strong>R3 — TextInput tránh bàn phím, ép kiểu số chặt và chuỗi chuyển ô (Buổi 16 FLM · CLO4 · Bài 2.4):</strong><br>
• Viết <code>parseGearNumber(raw)</code> chặn chuỗi rỗng/dấu cách (<code>"   " -&gt; null</code>, không bao giờ trả <code>0</code>), chặn ký tự rác (<code>"2150k" -&gt; null</code>) và <code>Infinity</code>, đồng thời chuẩn hoá dấu phẩy thập phân tiếng Việt (<code>"94,5" -&gt; 94.5</code>).<br>
• Viết <code>createGearFormDraft(item)</code> để chế độ Sửa đổi các trường số (<code>priceVnd</code>, <code>deliveryDays</code>, <code>ratingPercent</code>) sang <code>string</code> cho <code>TextInput</code>.<br>
• Bọc form trong <code>KeyboardAvoidingView</code> + <code>ScrollView</code> (<code>keyboardShouldPersistTaps="handled"</code>) và nối chuỗi <code>ref.focus()</code> (lưu ý Android có phím Next còn bàn phím số iOS thì không).</li>
<li><strong>R4 — Kiểm tra form kiểu khai báo (Yup schema + bản đối chiếu thuần chạy Node) (Buổi 17 FLM · CLO4 · Bài 2.5):</strong><br>
• Viết <code>validateGearForm(values, existingItems, editingId)</code> khớp 1-1 với lược đồ Yup trong <code>app/gearValidationSchema.js</code> cho đủ 8 luật: <code>sku</code> cắt khoảng trắng/viết hoa khớp <code>/^DG-[0-9]{2,4}$/</code> và không trùng (cho phép giữ mã của chính mình lúc Sửa); <code>itemName</code> 3–60 ký tự; <code>category</code> thuộc 4 danh mục hợp lệ; <code>priceVnd</code> nguyên từ <code>50.000–50.000.000</code>; <code>deliveryDays</code> nguyên <code>0–60</code>; <code>ratingPercent</code> <code>0–100</code>; <code>imageUri</code> HTTPS chuẩn; và <code>contactEmail</code> đúng định dạng.</li>
<li><strong>R5 — Hiện lỗi đúng lúc (<code>touched</code>), khoá chống bấm đúp &amp; cảm ứng nâng cao (Buổi 16–17 FLM · CLO4 · Bài 2.4–2.5):</strong><br>
• Viết <code>shouldShowFieldError(touched, errors, fieldName)</code> để chỉ hiện thông báo đỏ khi <code>touched[fieldName] &amp;&amp; errors[fieldName]</code> đều đúng (nhắc lại <code>touched</code> từ Bài 2.5).<br>
• Viết <code>createGearFormController()</code> chứng minh lỗi ẩn trước khi blur, bấm nộp sớm bật toàn bộ <code>touched</code>, và <code>isSubmitting</code> khoá bấm đúp tới khi <code>finally</code> chạy xong.<br>
• Trên thẻ thiết bị, dùng <code>Pressable</code> với <code>style={({ pressed }) =&gt; ...}</code>, <code>onLongPress</code> yêu thích nhanh (tự triệt tiêu <code>onPress</code>) và <code>hitSlop</code> trên nút tim.</li>
<li><strong>R6 — Danh sách trắng bảo mật (<code>stripUnknown</code>), cập nhật bất biến &amp; <code>enableReinitialize</code> (Buổi 9, 16–17 FLM · CLO4 · Bài 2.3–2.5):</strong><br>
• Viết <code>sanitizeGearPayload(rawPayload)</code> chỉ nhặt đúng 10 trường hợp lệ (tương đương <code>stripUnknown</code> của Yup ở Bài 2.5) để loại sạch khoá chèn trái phép như <code>role: "admin"</code> hay <code>isVerified: true</code>.<br>
• Viết <code>applyGearFormSubmit(catalog, values, editingItem)</code> bất biến (trả mảng mới cho cả Thêm và Sửa, không sửa mảng gốc).<br>
• Bật <code>enableReinitialize</code> của Formik (Bài 2.5) trên React Native để chuyển Sửa từ thiết bị A sang B cập nhật ngay ô nhập.</li>
</ol>

<div class="callout danger"><p><strong>Nếu… thì sao và góc kẻ xấu:</strong> Chuyện gì xảy ra nếu lập trình viên coi thanh điều hướng và Yup trên điện thoại là hàng rào bảo mật duy nhất?</p>
<ul>
<li><strong>Ẩn màn hình không phải là phân quyền (authorization):</strong> ẩn một tab Quản trị trong React Navigation chỉ là giấu nút trên giao diện — bất kỳ ai dùng proxy hay <code>curl</code> đều có thể gọi thẳng API backend.</li>
<li><strong>Mass Assignment (gán hàng loạt trường lạ):</strong> lỗ hổng xảy ra khi chương trình chép thẳng JSON đầu vào vào bản ghi mà không qua danh sách trắng, cho phép kẻ xấu bỏ qua Formik/Yup và lén chèn thêm trường đặc quyền như <code>{"role": "admin", "isVerified": true}</code> dù trên app không hề có ô nhập cho chúng.</li>
<li><strong>ReDoS (Regular Expression Denial of Service) &amp; quay lui bùng nổ (catastrophic backtracking):</strong> khi biểu thức chính quy chứa lượng từ lồng nhau — ví dụ <code>/(a+)+$/</code> — kẻ tấn công chỉ cần gửi chuỗi cố ý không khớp như <code>"aaaaaaaaaaaaaaaaaaaaaaaaaaaa!"</code> khiến bộ máy regex phải thử theo cấp số nhân các nhánh quay lui, làm treo cứng luồng JS đơn trong nhiều giây đến nhiều phút. Đó là lý do ta chỉ dùng regex tuyến tính đơn giản như <code>/^DG-[0-9]{2,4}$/</code>.</li>
<li><strong>Đường dẫn sâu (deep link) không đáng tin:</strong> liên kết ngoài có thể truyền <code>route.params</code> rỗng hoặc sai kiểu làm sập màn hình nếu bạn không kiểm phòng thủ.</li>
</ul>
<p>Chỉ nhận đúng danh sách trường cho phép trong <code>sanitizeGearPayload</code> (tương đương <code>stripUnknown</code> của Yup), viết regex tuyến tính đơn giản, kiểm <code>route.params</code> phòng thủ, và LUÔN kiểm tra lại ở backend Express/Node (xem <a href="/academy/courses/server-side-development-nodejs-express-mongodb">SDN302</a>) sẽ bịt kín cả bốn lỗ hổng.</p></div>

<h3>3. Mã khởi đầu và lần chạy kiểm tra đầu tiên (0/6 đạt)</h3>
<p>Hãy mở tệp <code>chay/mma301-d2-6-lab/starterLab2Logic.mjs</code>. Tệp này cài sẵn 6 lỗi kinh điển trích từ bài làm thật của sinh viên Chương 2 — bạn đọc kỹ trước khi chạy kịch bản kiểm tra:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/mma301-d2-6-lab/starterLab2Logic.mjs (6 lỗi cài sẵn)</span>
export function resolveGearTabIcon(routeName, _focused) {
  <span class="tok-comment">// LỖI 1: bỏ qua trạng thái focused và trả badge 0 thay vì undefined</span>
  const map = { Home: 'home-outline', Favorites: 'heart-outline', AddGear: 'add-circle-outline' };
  return { iconName: map[routeName] || 'ellipse-outline', badge: 0 };
}

export function parseGearDetailParams(params) {
  <span class="tok-comment">// LỖI 1b: ném TypeError khi params bị undefined</span>
  return { itemId: params.itemId, title: params.title };
}

export function shouldShowFieldError(touched, errors, fieldName) {
  <span class="tok-comment">// LỖI 2: bỏ qua touched — hét lỗi đỏ ngay khi vừa mở form</span>
  return Boolean(errors[fieldName]);
}

export function parseGearNumber(raw) {
  <span class="tok-comment">// LỖI 3: Number("   ") === 0 và Number("94,5") === NaN</span>
  const n = Number(raw);
  return Number.isNaN(n) ? null : n;
}

export function createGearFormDraft(item) {
  <span class="tok-comment">// LỖI 4 (nhánh Sửa): giữ nguyên priceVnd/deliveryDays/ratingPercent là number thay vì string</span>
  return { ...item, ratingPercent: Math.round(item.ratingRatio * 100) };
}

export function sanitizeGearPayload(rawPayload) {
  <span class="tok-comment">// LỖI 6: spread thẳng dữ liệu đầu vào — để lọt role="admin"</span>
  return { ...rawPayload };
}</code></pre>

<p>Chạy kịch bản kiểm tra mã khởi đầu ngay bằng Node ở thư mục gốc (chưa cần mở máy ảo điện thoại):</p>

<pre><code class="language-bash">node chay/mma301-d2-6-lab/01-starter-audit.mjs</code></pre>

<div class="out">=== STARTER CODE AUDIT (LAB 2) ===
[FAIL] C1 — Active tab icon must be filled, badge undefined at 0, and undefined params must not crash
       Got: icon=heart-outline, badge=0, crashedOnUndefinedParams=true
[FAIL] C2 — shouldShowFieldError must hide errors while touched[field] is false
       Got: shownBeforeBlur=true (screams red error on mount)
[FAIL] C3 — parseGearNumber must return null for "   " and 94.5 for "94,5"
       Got: parseGearNumber("   ")=0, parseGearNumber("94,5")=null
[FAIL] C4 — createGearFormDraft must convert numeric fields to string for TextInput
       Got types: priceVnd=number, deliveryDays=number, ratingPercent=number
[FAIL] C5 — validateGearForm must catch bad SKU, http:// image, invalid email, and price range
       Got error keys: []
[FAIL] C6 — sanitizeGearPayload must drop unknown keys and applyGearFormSubmit must not mutate
       Got: leakedRole=true, leakedIsVerified=true, mutatedSameRef=true
--- STARTER AUDIT SUMMARY: 0/6 passed ---</div>

<p>Mỗi dòng <code>[FAIL]</code> chỉ thẳng một lỗi sống còn bạn sẽ gặp trong phòng thi PE lẫn dự án thật: để ý <code>C3</code> biến chuỗi dấu cách thành giá <code>0</code>, <code>C4</code> đẩy kiểu <code>number</code> vào <code>TextInput</code>, còn <code>C6</code> để lọt cả <code>role</code> lẫn <code>isVerified</code> đồng thời sửa trực tiếp mảng gốc.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Bộ ba lỗi Chương 2": Thanh tiêu đề kép (Double Header), vòng lặp vô hạn với <code>useFocusEffect</code> và dùng nhầm <code>onChange</code> của web trên Formik.</strong> Ba sai sót này chiếm phần lớn thời gian sửa lỗi của sinh viên Chương 2: (1) quên đặt <code>options={{ headerShown: false }}</code> trên màn <code>MainTabs</code> bên trong <code>RootStack</code> khiến đầu màn hình hiện chồng hai thanh tiêu đề; (2) truyền thẳng hàm mũi tên có cập nhật state (ví dụ gọi <code>setFavorites</code> trong <code>useFocusEffect(() =&gt; { loadFavorites(); })</code>) mà không bọc <code>useCallback</code> làm callback đổi tham chiếu sau mỗi lần render ⇒ effect chạy lại sau mỗi render ⇒ <code>setState</code> kích hoạt render lại ⇒ lặp vô hạn (còn truyền hàm <code>async</code> trực tiếp sẽ trả về Promise thay vì hàm dọn dẹp cleanup); và (3) bê nguyên thói quen FER202 web viết <code>onChange={handleChange('sku')}</code> thay vì <code>onChangeText={handleChange('sku')}</code> khiến gõ chữ trên React Native không cập nhật đúng state vì <code>TextInput</code> phát ra chuỗi trần qua <code>onChangeText</code>.</p></div>

<h3>4. Gợi ý theo 3 bậc (tự làm trước, kẹt mới đọc tiếp)</h3>
<p>Hãy chép <code>starterLab2Logic.mjs</code> sang bản nháp và tự tay sửa trước khi đọc sang Bậc 2 và Bậc 3. Ba tầng gợi ý dưới đây thu hẹp dần hướng giải để bạn tự suy luận:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v">Trong <code>resolveGearTabIcon</code>, dựa vào <code>focused</code> để chọn icon tô đặc hoặc đuôi <code>-outline</code>, và trả <code>favoriteCount &gt; 0 ? favoriteCount : undefined</code> cho huy hiệu. Trong <code>parseGearNumber</code>, kiểm chuỗi đã <code>trim()</code> bằng <code>/^[+-]?&#92;d+(?:[.,]&#92;d+)?$/</code> TRƯỚC khi đổi dấu <code>,</code> sang <code>.</code> và gọi <code>Number()</code>. Bọc mọi trường số bằng <code>String(item.field ?? '')</code> trong <code>createGearFormDraft</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 2 · Cấu trúc</span><span class="lz-v">Kiểm tra trùng mã <code>sku</code> bằng <code>existingItems.some((it) =&gt; it.sku.toUpperCase() === skuNorm &amp;&amp; it.id !== editingId)</code> để chế độ Sửa không tự báo trùng chính mình. Trong <code>sanitizeGearPayload</code>, tạo object mới liệt kê rõ đúng 10 khoá được phép — tuyệt đối không spread <code>...rawPayload</code>. Khi nộp form bất biến, dùng <code>catalog.map(...)</code> lúc Sửa và <code>[newRecord, ...catalog]</code> lúc Thêm.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 3 · Khung hàm</span><span class="lz-v">Đối chiếu cách xử lý ca biên của bạn với bộ khung gợi ý dưới đây trước khi mở lời giải đầy đủ.</span></div>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Khung gợi ý Bậc 3 — xử lý đủ ca biên rồi chạy 02-solution-verify.mjs</span>
const STRICT_DECIMAL_RE = /^[+-]?&#92;d+(?:[.,]&#92;d+)?$/;

export function parseGearNumber(raw) {
  if (raw === null || raw === undefined) return null;
  const text = String(raw).trim();
  if (!text || !STRICT_DECIMAL_RE.test(text)) return null;
  const num = Number(text.replace(',', '.'));
  return Number.isFinite(num) ? num : null;
}

export function resolveGearTabIcon(routeName, focused, favoriteCount = 0) {
  const icons = {
    Home: focused ? 'home' : 'home-outline',
    Favorites: focused ? 'heart' : 'heart-outline',
    AddGear: focused ? 'add-circle' : 'add-circle-outline',
  };
  const badge = routeName === 'Favorites' &amp;&amp; favoriteCount &gt; 0 ? favoriteCount : undefined;
  return { iconName: icons[routeName] ?? 'ellipse-outline', badge };
}

export function shouldShowFieldError(touched, errors, fieldName) {
  return Boolean(touched?.[fieldName] &amp;&amp; errors?.[fieldName]);
}</code></pre>

<h3>5. Rubric tự chấm (tổng 10 điểm)</h3>
<p>Hãy tự chấm bài Lab của bạn theo đúng bảng tiêu chí 10 điểm dưới đây — sát cấu trúc chấm Practical Exam và Assignment của môn MMA301:</p>

<table>
<thead><tr><th>Tiêu chí đánh giá</th><th>Buổi FLM / CLO</th><th>Cách kiểm chứng</th><th>Điểm</th></tr></thead>
<tbody>
<tr><td><strong>1. Lồng 3 Tab trong Stack &amp; params an toàn (R1)</strong></td><td>Buổi 9 · CLO4</td><td><code>MainTabs</code> đặt <code>headerShown: false</code>; icon đổi tô đặc/viền mảnh; ẩn badge lúc bằng 0; <code>parseGearDetailParams(undefined)</code> không crash</td><td>2.0</td></tr>
<tr><td><strong>2. Làm mới theo vòng đời focus (R2)</strong></td><td>Buổi 9 · CLO4</td><td><code>Favorites</code> và <code>Detail</code> dùng <code>useFocusEffect</code> + <code>useCallback</code>; bấm tim ở Detail cập nhật tab Yêu thích ngay lập tức</td><td>1.5</td></tr>
<tr><td><strong>3. Bàn phím mượt, ép kiểu số chặt &amp; chuỗi khi Sửa (R3)</strong></td><td>Buổi 16 · CLO4</td><td><code>KeyboardAvoidingView</code> + <code>ScrollView</code> (<code>keyboardShouldPersistTaps="handled"</code>); <code>parseGearNumber</code> chặn <code>"   "</code>/<code>"2150k"</code>, đọc <code>"94,5"</code>; Edit truyền string</td><td>1.5</td></tr>
<tr><td><strong>4. Khớp luật kiểm Formik + Yup và Node (R4)</strong></td><td>Buổi 17 · CLO4</td><td>Đủ 8 luật kiểm trên cả Node lẫn Yup (regex SKU + chống trùng nhưng cho giữ mã riêng lúc Sửa, ảnh HTTPS, email, miền số)</td><td>2.0</td></tr>
<tr><td><strong>5. Hiện lỗi theo touched, khoá bấm đúp &amp; Pressable (R5)</strong></td><td>Buổi 16–17 · CLO4</td><td>Lỗi ẩn trước khi blur; nộp sớm hiện đủ lỗi; <code>isSubmitting</code> chặn bấm đúp; <code>onLongPress</code> yêu thích nhanh kèm <code>hitSlop</code></td><td>1.5</td></tr>
<tr><td><strong>6. Lọc danh sách trắng, nộp bất biến &amp; chạy Expo Go (R6)</strong></td><td>Buổi 9, 16–17 · CLO4</td><td><code>sanitizeGearPayload</code> loại bỏ <code>role</code>/<code>isVerified</code>; danh mục cập nhật bất biến; <code>enableReinitialize</code> chạy mượt trên Expo Go</td><td>1.5</td></tr>
</tbody>
</table>
<p><em>Chú thích bảng:</em> <strong>Buổi FLM</strong> là số buổi theo đề cương chính thức MMA301 trên hệ thống FLM (Buổi 9, 16, 17 thuộc Chương 2); <strong>CLO4</strong> bao phủ component di động, điều hướng và nhập liệu người dùng.</p>

<div class="callout warn"><p><strong>Mối nối trực tiếp với đề Practical Exam 85 phút và Progress Test 1:</strong> Trong các đề PE gần đây của MMA301 trên <a href="/exam?course=MMA301">/exam?course=MMA301</a> (như Fruit Catalog hay Origami Model Catalog), khuôn chung thường có 3 bottom tab kèm màn Yêu thích (Favorite), nên màn Favorite phải tự làm mới mỗi khi nhận focus — quên <code>useFocusEffect</code> là nguyên nhân hay gặp khiến tab Favorite trông trống hoặc cũ dữ liệu cho đến khi khởi động lại app. Trong khi đó, đề FE và PT1 rất hay hỏi <code>useIsFocused</code>, <code>useRoute</code>, <code>useNavigation</code>, <code>onChangeText</code> và <code>TouchableNativeFeedback</code> (chỉ Android). Chốt chắc bảng rubric này giúp bạn giữ trọn điểm ở cả hai kỳ thi.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Toàn bộ mô-đun logic thuần nằm trong tệp <code>chay/mma301-d2-6-lab/lab2Logic.mjs</code>. Tệp chỉ dùng các phép toán chuẩn của ECMAScript (không phụ thuộc API riêng của Node lẫn polyfill <code>new URL()</code> hay lệch trên Hermes), nên khi chép sang dự án Expo thành <code>lab2Logic.js</code> là chạy khớp 100%. Dưới đây là các hàm cốt lõi về lọc bảo mật và cập nhật bất biến kèm hai lần chạy kiểm chứng thật bằng Node:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/mma301-d2-6-lab/lab2Logic.mjs</span>
const SKU_RE = /^DG-[0-9]{2,4}$/;
const HTTPS_URI_RE = /^https:&#92;/&#92;/[^&#92;s/?#@]+(?:[/?#]|$)/i;
const SIMPLE_EMAIL_RE = /^[^&#92;s@]+@[^&#92;s@]+&#92;.[^&#92;s@]{2,}$/;

<span class="tok-comment">// Chỉ chạy SAU khi validateGearForm() hợp lệ. Trường số sai trả null</span>
<span class="tok-comment">// (tuyệt đối không ép lặng lẽ thành 0); backend thật phải từ chối bằng HTTP 400.</span>
export function sanitizeGearPayload(rawPayload) {
  const src = rawPayload &amp;&amp; typeof rawPayload === 'object' ? rawPayload : {};
  const ratingNum = parseGearNumber(src.ratingPercent);
  const priceNum = parseGearNumber(src.priceVnd);
  const daysNum = parseGearNumber(src.deliveryDays);

  <span class="tok-comment">// Danh sách trắng nghiêm ngặt — loại sạch khoá lạ như role, isAdmin, isVerified</span>
  return {
    sku: trimCollapse(String(src.sku ?? '')).toUpperCase(),
    itemName: trimCollapse(String(src.itemName ?? '')),
    category: trimCollapse(String(src.category ?? 'Keyboard')),
    priceVnd: priceNum !== null ? Math.round(priceNum) : null,
    deliveryDays: daysNum !== null ? Math.round(daysNum) : null,
    ratingRatio: ratingNum !== null ? Number((ratingNum / 100).toFixed(4)) : null,
    imageUri: typeof src.imageUri === 'string' ? src.imageUri.trim() : '',
    contactEmail: trimCollapse(String(src.contactEmail ?? '')).toLowerCase(),
    isWireless: Boolean(src.isWireless),
    summary: trimCollapse(String(src.summary ?? '')),
  };
}

export function applyGearFormSubmit(catalog, values, editingItem = null) {
  const safeCatalog = Array.isArray(catalog) ? catalog : [];
  const cleanFields = sanitizeGearPayload(values);
  if (editingItem &amp;&amp; editingItem.id) {
    return safeCatalog.map((item) =&gt;
      item.id === editingItem.id ? { ...item, ...cleanFields, id: editingItem.id } : item
    );
  }
  <span class="tok-comment">// ID tạm cho bài Lab (length+1 sẽ trùng sau khi xoá hoặc reload);</span>
  <span class="tok-comment">// dự án thật dùng id do backend cấp hoặc Date.now()/UUID.</span>
  const newId = &#96;dg-&#36;{String(safeCatalog.length + 1).padStart(2, '0')}&#96;;
  return [{ id: newId, ...cleanFields }, ...safeCatalog];
}</code></pre>

<p><strong>Hai lưu ý quan trọng khi đi làm:</strong> (1) <code>sanitizeGearPayload</code> chỉ được chạy <em>sau</em> <code>validateGearForm</code> — trả <code>null</code> khi gặp số không hợp lệ giúp giá sai không bao giờ bị ép lặng lẽ thành <code>0</code> đồng, và trên backend thật bắt buộc phải trả lỗi HTTP <code>400 Bad Request</code> thay vì ép về <code>0</code>; (2) cách sinh <code>dg-&#36;{length + 1}</code> trong <code>applyGearFormSubmit</code> chỉ là ID tạm cho bài Lab (sẽ bị trùng ngay khi có thao tác xoá hoặc thêm rồi tải lại) — dự án thật luôn dùng ID do backend cấp hoặc <code>Date.now()</code>/UUID.</p>

<p>Chạy <code>node chay/mma301-d2-6-lab/02-solution-verify.mjs</code> — cả 6 phép kiểm đều xanh:</p>

<div class="out">=== REFERENCE SOLUTION VERIFY (LAB 2) ===
[PASS] C1 — Nested Tab icons, safe tabBarBadge, and defensive route.params parsing
       active=heart/badge:undefined | inactive=heart-outline/badge:2 | fallbackTitle="Gear Detail"
[PASS] C2 — useFocusEffect refreshes Favorites tab + touched gate hides premature errors
       useEffect([])=[dg-01] (stale) | useFocusEffect=[dg-01,dg-03] (fresh) | beforeBlur=hidden, afterBlur=shown
[PASS] C3 — parseGearNumber rejects blank/garbage/Infinity and normalizes comma decimals
       "   "-&gt;null | "94,5"-&gt;94.5 | "2150k"-&gt;null | "Infinity"-&gt;null | " 2150000 "-&gt;2150000
[PASS] C4 — createGearFormDraft converts all numeric fields to strings for TextInput
       priceVnd="2150000" (string) | deliveryDays="10" | ratingPercent="94"
[PASS] C5 — Declarative validation catches 8 dirty fields, blocks duplicate SKU, and allows self-SKU on Edit
       dirtyCount=8 | dupSkuBlocked=true | editOwnSkuErrors=0
[PASS] C6 — Payload whitelist strips injected keys, keeps bad numbers null, and updates immutably
       leakedRole=false | badPrice=null | sku=DG-205 | ratingRatio=0.955 | origLen=4 -&gt; afterAdd=5
--- SOLUTION SUMMARY: 6/6 passed ---</div>

<p>Tiếp theo, chạy kịch bản mô phỏng trọn luồng người dùng <code>node chay/mma301-d2-6-lab/03-nav-and-form-flow.mjs</code>. Lưu ý rõ rằng kịch bản Node này <em>giả lập bằng JavaScript thuần</em> ngăn xếp của React Navigation, vòng đời focus, chuỗi chuyển ô bàn phím và bộ điều khiển Formik (<code>touched</code>/<code>isSubmitting</code>/<code>enableReinitialize</code>) để bạn nhìn tận mắt từng bước đổi trạng thái mà chưa cần máy ảo:</p>

<div class="out">=== PART 1: NESTED TAB-IN-STACK &amp; FOCUS REFRESH ===
1. Launch      : MainTabs(Home)
2. Open Detail : MainTabs(Home) -&gt; Detail(dg-03)
3. Tap Heart   : favorites = ["dg-01","dg-03"]
4. Back + Tab  : MainTabs(Favorites)
5. Focus check : useEffect([]) = ["dg-01"] | useFocusEffect = ["dg-01","dg-03"]

=== PART 2: KEYBOARD FOCUS CHAIN (ANDROID VS IOS) ===
Android sku-&gt;next     : {"action":"focus_next","nextField":"itemName","note":"Call refs.itemName.current?.focus()"}
Android priceVnd-&gt;next: {"action":"focus_next","nextField":"deliveryDays","note":"Call refs.deliveryDays.current?.focus()"}
iOS priceVnd-&gt;next    : {"action":"tap_or_accessory","nextField":"deliveryDays","note":"iOS numeric pad has no Next key; user taps next input or uses InputAccessoryView"}
Multiline summary     : {"action":"newline_multiline","nextField":null,"note":"Multiline TextInput inserts newline; user submits via Save button"}

=== PART 3: FORMIK TOUCHED, DOUBLE-SUBMIT LOCK &amp; EDIT REINITIALIZE ===
1. Mount (untouched)  : visibleErrors = {}
2. Type bad SKU       : visibleErrors = {}
3. Blur SKU           : visibleErrors = {"sku":"Mã SKU phải theo mẫu DG-101 (2–4 chữ số)"}
4. Early submit       : status = validation_failed | visibleCount = 7
5. Double-tap submit  : tap1 = submitted | tap2 = blocked_double_submit | submitCount = 1
6. Saved clean record : id = dg-05 | sku = DG-209 | hasRoleKey = false | catalogLen = 5
7. Edit reinitialize  : sku = DG-102 | priceVndType = string | visibleErrors = {}</div>

<h4>Ứng dụng Expo React Native tham khảo đầy đủ (không có .out — chạy trên điện thoại bằng Expo Go)</h4>
<p>Mã giao diện đầy đủ nằm ở hai tệp <code>chay/mma301-d2-6-lab/app/App.js</code> và <code>chay/mma301-d2-6-lab/app/gearValidationSchema.js</code>. Hãy để ý cách màn hình gọi <em>đúng tên các hàm thuần</em> bạn vừa kiểm chứng bằng Node (<code>resolveGearTabIcon</code>, <code>parseGearDetailParams</code>, <code>createGearFormDraft</code>, <code>shouldShowFieldError</code>, <code>applyGearFormSubmit</code>):</p>

<pre><code class="language-jsx"><span class="tok-comment">// Trích chay/mma301-d2-6-lab/app/App.js (tệp đầy đủ nằm trong chay/mma301-d2-6-lab/app/)</span>
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Alert, FlatList, Image, Keyboard, KeyboardAvoidingView,
  Platform, Pressable, ScrollView, Switch, Text, TextInput, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer, useFocusEffect } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Formik } from 'formik';
import {
  applyGearFormSubmit, createGearFormDraft, parseGearDetailParams,
  resolveGearTabIcon, shouldShowFieldError, toggleFavoriteIdImmutable,
} from './lab2Logic';
import { createGearValidationSchema } from './gearValidationSchema';

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

<span class="tok-comment">// Trong GearFormScreen: Formik + Yup + KeyboardAvoidingView + ref.focus() + enableReinitialize</span>
&lt;KeyboardAvoidingView
  style&#61;{styles.flex1}
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
&gt;
  &lt;ScrollView contentContainerStyle={styles.formWrap} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"&gt;
    &lt;Formik
      initialValues={initialValues}
      enableReinitialize
      validationSchema={validationSchema}
      onSubmit={async (values, { resetForm }) =&gt; {
        Keyboard.dismiss();
        await new Promise((resolve) =&gt; setTimeout(resolve, 250));
        memoryStore.catalog = applyGearFormSubmit(memoryStore.catalog, values, editingItem);
        if (editingItem) navigation.goBack();
        else { resetForm(); navigation.navigate('Home'); }
      }}
    &gt;
      {({ values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit }) =&gt; {
        const showErr = (name) =&gt; shouldShowFieldError(touched, errors, name);
        return (
          &lt;View&gt;
            &lt;TextInput
              value={values.sku}
              onChangeText={handleChange('sku')}
              onBlur={handleBlur('sku')}
              autoCapitalize="characters"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() =&gt; nameRef.current?.focus()}
            /&gt;
            {showErr('sku') ? &lt;Text style&#61;{styles.errText}&gt;{errors.sku}&lt;/Text&gt; : null}
            <span class="tok-comment">{/* Các ô nhập còn lại + Switch + mô tả nhiều dòng + nút Pressable disabled={isSubmitting} */}</span>
          &lt;/View&gt;
        );
      }}
    &lt;/Formik&gt;
  &lt;/ScrollView&gt;
&lt;/KeyboardAvoidingView&gt;

<span class="tok-comment">// App gốc: 3 Bottom Tab lồng gọn trong Root NativeStack (không bị Double Header)</span>
export default function App() {
  return (
    &lt;SafeAreaProvider&gt;
      &lt;NavigationContainer&gt;
        &lt;RootStack.Navigator&gt;
          &lt;RootStack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} /&gt;
          &lt;RootStack.Screen name="Detail" component={DetailScreen} options={{ title: 'Chi tiết' }} /&gt;
          &lt;RootStack.Screen name="GearForm" component={GearFormScreen} options={{ title: 'Chỉnh sửa' }} /&gt;
        &lt;/RootStack.Navigator&gt;
      &lt;/NavigationContainer&gt;
    &lt;/SafeAreaProvider&gt;
  );
}</code></pre>

<h4>Chạy thử từng bước trên điện thoại với Expo Go</h4>
<p>Gõ lần lượt các lệnh sau trên máy của bạn (dùng <code>--template blank</code> để React Navigation không đụng thư mục <code>app/</code> của Expo Router; thêm cờ <code>--tunnel</code> nếu mạng Wi-Fi trường chặn LAN):</p>

<pre><code class="language-bash">npx create-expo-app@latest deskgear-lab2 --template blank
cd deskgear-lab2
<span class="tok-comment"># 1. Kiểm tra chính xác phiên bản Expo SDK và React Native trong package.json của bạn</span>
cat package.json
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context formik yup @expo/vector-icons
<span class="tok-comment"># 2. Chép và đổi đuôi .mjs -&gt; .js (sửa đường dẫn ../chay/... theo máy bạn; trên Windows CMD dùng lệnh copy)</span>
cp ../chay/mma301-d2-6-lab/gearCatalogData.mjs ./gearCatalogData.js
cp ../chay/mma301-d2-6-lab/lab2Logic.mjs ./lab2Logic.js
cp ../chay/mma301-d2-6-lab/app/gearValidationSchema.js ./gearValidationSchema.js
cp ../chay/mma301-d2-6-lab/app/App.js ./App.js
<span class="tok-comment"># Ở dòng 5 của lab2Logic.js, sửa './gearCatalogData.mjs' thành './gearCatalogData'</span>
npx expo start</code></pre>

<ul>
<li><strong>Đổi đuôi <code>.mjs</code> sang <code>.js</code> đúng cách:</strong> sau khi chạy các lệnh <code>cp</code> trên (hoặc <code>Copy-Item</code> trên PowerShell), nhớ mở dòng 5 của <code>lab2Logic.js</code> và đổi <code>'./gearCatalogData.mjs'</code> thành <code>'./gearCatalogData'</code> để Metro đóng gói mượt mà, không báo thiếu module.</li>
<li><strong>Kiểm tra phiên bản trong <code>package.json</code>:</strong> ngay sau <code>create-expo-app@latest</code> và <code>npx expo install</code>, mở <code>package.json</code> để xem đúng phiên bản <code>expo</code>, <code>react-native</code>, <code>react-native-screens</code> và <code>react-native-safe-area-context</code> vừa cài trên máy bạn thay vì nhớ cứng một số phiên bản cũ.</li>
<li><strong>Xử lý lỗi lệch SDK Expo Go (lỗi rất hay gặp):</strong> ứng dụng Expo Go trên điện thoại chỉ chạy được dự án đúng phiên bản SDK mà nó hỗ trợ. Nếu quét QR báo lỗi lệch SDK ("Incompatible Expo SDK"), trước tiên hãy cập nhật app Expo Go mới nhất trên App Store / Google Play; nếu Expo Go trên máy vẫn dùng bản SDK khác như dòng thông báo hiện ra, chỉnh dự án cho khớp bằng <code>npx expo install expo@&lt;so-sdk&gt;</code> rồi chạy <code>npx expo install --fix</code>.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tab Home với thẻ Pressable &amp; nhấn giữ</div><div class="lz-nsub">Chỉ một thanh tiêu đề duy nhất ở trên (không bị Double Header), thanh 3 tab đáy đổi icon tô đặc khi chọn, huy hiệu đỏ chỉ hiện ở tab Yêu thích khi có ít nhất 1 mục. Nhấn giữ thẻ bật ngay Alert yêu thích nhanh thay vì mở Detail.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Màn Detail nằm trên Stack che thanh tab</div><div class="lz-nsub">Chạm một thẻ sẽ đẩy màn <code>Detail</code> đè lên <code>MainTabs</code> với tiêu đề đổi động nhờ <code>useLayoutEffect</code>, hiển thị ảnh lớn, SKU, giá bán, điểm %, nút Lưu yêu thích và nút Chỉnh sửa.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tab Yêu thích đồng bộ bằng useFocusEffect</div><div class="lz-nsub">Bấm tim ở màn <code>Detail</code>, bấm Back rồi chạm tab <code>Yêu thích</code> sẽ thấy danh sách và con số trên huy hiệu tab cập nhật tức thì mà không cần khởi động lại app.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Luồng Thêm &amp; Sửa Formik + Yup tránh bàn phím</div><div class="lz-nsub">Mở tab <code>Thêm thiết bị</code> hoàn toàn sạch bóng lỗi đỏ cho tới khi rời ô hoặc bấm nộp; bấm Lưu khi đang gửi sẽ khoá bấm đúp; bấm Chỉnh sửa từ Detail điền sẵn đủ chuỗi vào từng <code>TextInput</code> và quay lại Detail với dữ liệu mới sau khi lưu.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên đổi đuôi <code>.mjs</code> -&gt; <code>.js</code>, quên <code>enableReinitialize</code> hoặc gõ <code>npm install</code> thay vì <code>npx expo install</code>.</strong> Khi chép <code>lab2Logic.mjs</code> và <code>gearCatalogData.mjs</code> sang dự án Expo, hãy đổi đuôi thành <code>.js</code> để các câu import không đuôi (<code>'./lab2Logic'</code>) phân giải trơn tru. Luôn cài <code>react-native-screens</code> và <code>react-native-safe-area-context</code> bằng <code>npx expo install</code> để khớp chính xác bản SDK của Expo Go. Cuối cùng, nếu cùng một màn form Sửa được mở lại cho thiết bị khác mà quên bật <code>enableReinitialize</code> trên Formik, các ô nhập sẽ bị kẹt lại giá trị của thiết bị cũ.</p></div>

<h3>🚀 Thử thách thêm (dành cho người muốn đi xa hơn)</h3>
<ul>
<li><strong>Bọc <code>MainTabs</code> thêm một ngăn kéo Drawer:</strong> Cài <code>@react-navigation/drawer</code> bọc ngoài <code>MainTabs</code> (theo mẫu Bài 2.3) chứa hai bộ lọc nhanh ("Tất cả thiết bị", "Chỉ đồ không dây") và nút menu góc trái trên gọi <code>navigation.toggleDrawer()</code>.</li>
<li><strong>Luật kiểm chéo nhiều ô với <code>.when()</code> của Yup:</strong> Thêm trường <code>batteryHours</code> (số giờ pin) chỉ bắt buộc <code>required().min(2)</code> khi công tắc <code>isWireless</code> được bật, dùng đúng cú pháp hàm Yup v1: <code>.when('isWireless', { is: true, then: (schema) =&gt; schema.required() })</code>.</li>
<li><strong>Thanh phụ kiện bàn phím số cho iOS:</strong> Gắn thêm <code>&lt;InputAccessoryView&gt;</code> (chỉ chạy trên iOS) có nút "Tiếp theo" và "Xong" liên kết qua <code>inputAccessoryViewID</code> cho ba ô <code>priceVnd</code>, <code>deliveryDays</code>, <code>ratingPercent</code> để người dùng iPhone nhảy ô mượt như Android.</li>
<li><strong>Viết lại form bằng React Hook Form + Zod:</strong> Nhân bản <code>GearFormScreen</code> sang tệp thứ hai dùng <code>useForm</code>, <code>&lt;Controller&gt;</code> và <code>zodResolver</code> từ <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">Bài 2.5</a>, rồi viết 3 dòng trong README so sánh số lần render lại và độ tiện với TypeScript.</li>
</ul>

<h3>🛠 Mốc dự án 2 — Thêm điều hướng 3 tab, màn Detail và form Formik/Yup cho đề tài của bạn</h3>
<p>Giờ là lúc rời đề tài mẫu DeskGear Catalog để nâng cấp chính <strong>đề tài dự án xuyên suốt bạn đã chọn ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d0-7-bat-dau-tai-day">Bài 0.7</a></strong> (xây tiếp ngay trên commit <code>milestone-1</code> của bạn). Bảng dưới đây quy đổi Mốc 2 cho cả 6 đề tài gợi ý; nếu bạn làm đề tài tự chọn thì giữ nguyên đúng 3 đầu ra bắt buộc (3 Tab nằm trong Stack + tab Yêu thích dùng <code>useFocusEffect</code> + form Thêm/Sửa dùng Formik/Yup kiểm ít nhất 6 trường):</p>

<table>
<thead><tr><th>Đề tài dự án (Bài 0.7)</th><th>Phần bạn xây ở Mốc dự án 2</th></tr></thead>
<tbody>
<tr><td><strong>1. Sổ tay Quán Cà phê Học bài (Study Café Catalog)</strong></td><td>3 tab (Trang chủ / Yêu thích / Thêm quán) + Stack Detail &amp; Sửa; form Formik + Yup kiểm tên quán, quận, giá đồ uống/giờ, điểm Wi-Fi %, URL ảnh HTTPS và email liên hệ; nhấn giữ thẻ để lưu nhanh.</td></tr>
<tr><td><strong>2. Cẩm nang Cây cảnh Trong nhà (Indoor Plant Guide)</strong></td><td>3 tab (Trang chủ / Cây đã lưu / Thêm cây) + Stack Detail &amp; Sửa; form Formik + Yup kiểm mã cây, mức sáng, chu kỳ tưới theo ngày, độ dễ chăm %, công tắc an toàn thú cưng và URL ảnh HTTPS.</td></tr>
<tr><td><strong>3. Khám phá Món ăn Sinh viên (Campus Meal Explorer)</strong></td><td>3 tab (Trang chủ / Yêu thích / Thêm món) + Stack Detail &amp; Sửa; form Formik + Yup kiểm tên món, vùng/loại món, giá VNĐ, phút nấu, điểm đánh giá %, công tắc món chay và URL ảnh HTTPS.</td></tr>
<tr><td><strong>4. Kho Bài tập Tại nhà (Home Workout Catalog)</strong></td><td>3 tab (Trang chủ / Đã lưu / Thêm bài tập) + Stack Detail &amp; Sửa; form Formik + Yup kiểm mã bài, nhóm cơ, thời lượng phút, cường độ %, công tắc không cần dụng cụ và URL ảnh bìa HTTPS.</td></tr>
<tr><td><strong>5. Sổ tay Sách Công nghệ (Tech Book Tracker)</strong></td><td>3 tab (Trang chủ / Danh sách đọc / Thêm sách) + Stack Detail &amp; Sửa; form Formik + Yup kiểm mã ISBN/sách, tựa sách, mảng (JS/Backend/Mobile), số ngày đọc ước tính, điểm % và email nhà xuất bản.</td></tr>
<tr><td><strong>6. Điểm đến Cuối tuần (Weekend Trip Explorer)</strong></td><td>3 tab (Trang chủ / Muốn đi / Thêm điểm đến) + Stack Detail &amp; Sửa; form Formik + Yup kiểm mã điểm, khu vực, phút di chuyển, ngân sách VNĐ, công tắc đi xe máy và URL ảnh HTTPS.</td></tr>
</tbody>
</table>

<h4>Cấu trúc thư mục nâng cấp cho Mốc dự án 2</h4>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">src/navigation/RootNavigator.js</span><span class="lz-v"><code>NativeStack</code> gốc bọc <code>MainTabs</code> (<code>headerShown: false</code>) + <code>Detail</code> + <code>ItemForm</code>, gắn icon <code>@expo/vector-icons</code> và <code>tabBarBadge</code> an toàn.</span></div>
<div class="lz-layer"><span class="lz-k">src/screens/HomeScreen.js &amp; FavoritesScreen.js</span><span class="lz-v">Cả hai đăng ký làm mới bằng <code>useFocusEffect</code> + <code>useCallback</code>; thẻ hỗ trợ chạm mở Detail và <code>onLongPress</code> lưu yêu thích nhanh.</span></div>
<div class="lz-layer"><span class="lz-k">src/screens/DetailScreen.js</span><span class="lz-v">Đọc <code>route.params</code> phòng thủ, đặt tiêu đề động bằng <code>useLayoutEffect</code> + <code>setOptions</code>, nút Yêu thích và nút Chỉnh sửa.</span></div>
<div class="lz-layer"><span class="lz-k">src/screens/ItemFormScreen.js</span><span class="lz-v">Form Thêm/Sửa dùng chung bọc <code>KeyboardAvoidingView</code> + <code>ScrollView</code> (<code>keyboardShouldPersistTaps="handled"</code>), chuỗi <code>ref.focus()</code>, Formik + <code>enableReinitialize</code> và khoá <code>isSubmitting</code>.</span></div>
<div class="lz-layer"><span class="lz-k">src/validation/itemSchema.js &amp; src/logic/lab2Logic.js</span><span class="lz-v">Lược đồ kiểm tra Yup song hành cùng các hàm thuần chạy được bằng Node, bộ ép kiểu số/dấu phẩy chặt và hàm lọc danh sách trắng (<code>stripUnknown</code>).</span></div>
<div class="lz-layer"><span class="lz-k">scripts/verify-m2.mjs &amp; docs/ai-prompts.md</span><span class="lz-v">Kịch bản Node kiểm tham số điều hướng, ép kiểu số, luật validate và lọc trường lạ; cập nhật nhật ký prompt AI nếu có dùng ChatGPT/Gemini/V0 (đúng quy định FLM).</span></div>
</div>

<div class="note-ct"><strong>Thói quen đi làm rút từ cuongthai.com:</strong> Trên hệ sinh thái web (Next.js) và app iOS (CT Language) của cuongthai.com, việc tách hàm phân tích tham số điều hướng và bộ luật kiểm tra form thành mô-đun thuần giúp một lệnh Node bắt sạch lỗi ca biên trước khi phải mở máy ảo hay build cloud — đồng thời đúng hợp đồng kiểm tra đó được nhân bản sang backend Express/Node để lớp client không bao giờ đứng một mình. Nếu muốn học sâu thêm về Expo Router (định tuyến theo tệp) và form di động chuẩn đi làm ở khoá React Native &amp; Expo riêng (không phải MMA301), bạn xem tiếp <a href="/courses/react-native/learn?lessonSlug=rn-3-2-tab-stack">/courses/react-native Bài 3.2</a>, <a href="/courses/react-native/learn?lessonSlug=rn-3-3-dynamic-route">Bài 3.3</a>, <a href="/courses/react-native/learn?lessonSlug=rn-4-4-form-mobile">Bài 4.4</a> (khoá React Native khác, không phải Bài 4.4 SQLite của MMA301) và đối chiếu với <a href="/courses/react/learn?lessonSlug=rx-moc-3">/courses/react Mốc dự án 3</a>.</div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 2 — Đạt khi:</strong></p>
<ul>
<li>Kho Git có commit hoặc tag rõ ràng (<code>milestone-2</code>) nâng cấp trực tiếp từ Mốc dự án 1 theo đúng kiến trúc 6 tầng ở trên.</li>
<li>Chạy <code>node scripts/verify-m2.mjs</code> báo <code>PASS</code> 100%: icon tab chọn/chưa chọn, đọc params phòng thủ, mô phỏng làm mới focus, ép kiểu số/dấu phẩy chặt, nháp Sửa dạng chuỗi, đủ luật kiểm tra và lọc sạch khoá chèn trái phép (Mass Assignment).</li>
<li>Mở bằng Expo Go trên điện thoại thật hoặc máy ảo: cả 3 tab chạy mượt không bị Double Header, bấm tim ở Detail làm mới tab Yêu thích ngay khi quay về, Thêm mới hiện ngay trên Home, và Sửa điền sẵn dữ liệu gọn gàng không bị bàn phím che khuất.</li>
<li>Nếu có dùng công cụ AI (ChatGPT, Gemini, V0), toàn bộ prompt cùng phần bạn tự chỉnh sửa được ghi đầy đủ vào <code>docs/ai-prompts.md</code> đúng quy định FLM.</li>
</ul>
<p><strong>📤 Đầu ra nộp/lưu trong README kho mã:</strong> đường dẫn kho Git + tag <code>milestone-2</code>, 3 ảnh chụp màn hình (tab Home, màn Detail, form Formik đang kiểm lỗi) và kết quả terminal của lệnh <code>node scripts/verify-m2.mjs</code>.</p>
</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Kiến thức tổng hợp Chương 2 xuất hiện rất dày trong cả đề Final Exam (FE — 50 câu trắc nghiệm), Progress Test 1 lẫn đề Practical Exam 85 phút. Hãy dùng 5 câu tình huống sau để tự khởi động trước khi làm bài Quiz tương tác 8 câu ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-7-quiz">Bài 2.7</a>:</p>

<ol>
  <li><strong>Câu 1 (Lỗi Thanh tiêu đề kép — Double Header khi lồng Tab trong Stack):</strong> Bạn lồng <code>MainTabs</code> (Bottom Tab Navigator) làm một màn hình bên trong <code>RootStack</code> (Native Stack Navigator). Khi mở app, trên đầu màn hình Home hiện chồng hai thanh tiêu đề. Cách sửa gọn và chuẩn nhất là gì?<br>
  A. Xoá <code>NavigationContainer</code> khỏi <code>App.js</code><br>
  B. Thêm <code>options={{ headerShown: false }}</code> vào đúng <code>RootStack.Screen</code> đang chứa <code>MainTabs</code><br>
  C. Bọc từng màn hình tab trong một <code>NavigationContainer</code> riêng<br>
  D. Đổi <code>createBottomTabNavigator</code> sang <code>createDrawerNavigator</code><br>
  <strong>Đáp án: B.</strong> Cả Stack ngoài lẫn Tab trong đều mặc định vẽ thanh tiêu đề; tắt thanh tiêu đề của Stack ngoài ở riêng màn bọc Tab sẽ hết Double Header mà vẫn giữ nguyên nút Back native ở các màn đẩy lên như <code>Detail</code>.</li>

  <li><strong>Câu 2 (Vòng lặp vô hạn với <code>useFocusEffect</code>):</strong> Một sinh viên muốn tab Yêu thích tự tải lại mỗi khi mở nên viết <code>useFocusEffect(() =&gt; { loadFavorites(); });</code> mà không bọc <code>useCallback</code>, trong đó <code>loadFavorites()</code> gọi <code>setFavorites(...)</code>. Vừa bấm sang tab đó thì ứng dụng treo cứng vì re-render liên tục. Vì sao?<br>
  A. <code>useFocusEffect</code> không dùng được trong màn hình của Bottom Tab<br>
  B. Hàm inline đổi tham chiếu callback sau mỗi lần render ⇒ <code>useFocusEffect</code> chạy lại sau mỗi render ⇒ <code>loadFavorites()</code> gọi <code>setFavorites</code> ⇒ render lại ⇒ lặp vô hạn<br>
  C. <code>useFocusEffect</code> bắt buộc truyền thêm mảng phụ thuộc làm tham số thứ hai giống <code>useEffect</code><br>
  D. Hàm <code>loadFavorites</code> phải đặt bên trong <code>StyleSheet.create</code><br>
  <strong>Đáp án: B.</strong> Callback inline đổi tham chiếu sau mỗi lần render ⇒ <code>useFocusEffect</code> chạy lại sau mỗi render ⇒ gọi <code>setFavorites</code> làm component render lại ⇒ lặp vô hạn. Tài liệu React Navigation yêu cầu luôn bọc callback truyền vào <code>useFocusEffect</code> trong <code>useCallback(..., [deps])</code> để hiệu ứng chỉ chạy khi màn hình thật sự đổi trạng thái focus hoặc phụ thuộc thay đổi.</li>

  <li><strong>Câu 3 (Bẫy <code>TextInput</code> kiểu số ở chế độ Sửa &amp; chuỗi dấu cách):</strong> Ở màn hình Sửa, một bạn gán giá trị khởi tạo <code>priceVnd</code> bằng số <code>2150000</code> và kiểm hợp lệ bằng <code>Number(value) &gt;= 0</code>. Hai lỗi nào xảy ra?<br>
  A. <code>TextInput</code> từ chối <code>value</code> không phải chuỗi (gây cảnh báo/crash hoặc hiển thị rỗng), VÀ khi người dùng gõ vài dấu cách <code>"   "</code> thì <code>Number("   ") === 0</code> lặng lẽ vượt qua điều kiện <code>&gt;= 0</code><br>
  B. <code>TextInput</code> tự động định dạng số thành chuỗi tiền tệ<br>
  C. <code>Number("   ")</code> trả về <code>NaN</code> nên chuỗi dấu cách luôn bị chặn an toàn<br>
  D. React Native khoá <code>keyboardType="number-pad"</code> ở chế độ Sửa<br>
  <strong>Đáp án: A.</strong> Luôn chuyển dữ liệu sang chuỗi (<code>String(item.priceVnd)</code>) trước khi đưa vào <code>TextInput</code>, và luôn <code>trim()</code> + kiểm regex trước khi ép kiểu sang số.</li>

  <li><strong>Câu 4 (Gắn sai sự kiện Formik trên React Native + hiện lỗi sớm):</strong> Một lập trình viên chuyển form Formik từ web sang React Native bằng cách viết <code>&lt;TextInput value={values.sku} onChange={handleChange('sku')} /&gt;</code> và hiện lỗi bằng <code>{errors.sku &amp;&amp; &lt;Text&gt;{errors.sku}&lt;/Text&gt;}</code>. Chuyện gì sai?<br>
  A. Không có gì sai — <code>onChange</code> và <code>onChangeText</code> hoạt động y hệt nhau trong Formik trên React Native<br>
  B. Gõ chữ không cập nhật đúng <code>values.sku</code> vì React Native cần <code>onChangeText={handleChange('sku')}</code>, VÀ chỉ kiểm <code>errors.sku</code> mà bỏ qua <code>touched.sku</code> sẽ hiện lỗi đỏ ngay khi người dùng chưa chạm vào ô<br>
  C. Formik tự tắt Yup khi <code>TextInput</code> có prop <code>placeholder</code><br>
  D. <code>handleChange</code> chỉ chạy với input không kiểm soát dùng <code>useRef</code><br>
  <strong>Đáp án: B.</strong> Trên React Native phải gắn <code>onChangeText={handleChange('field')}</code> + <code>onBlur={handleBlur('field')}</code> và chỉ hiển thị lỗi khi <code>touched.field &amp;&amp; errors.field</code> đều đúng.</li>

  <li><strong>Câu 5 (Hook đọc tham số và sự kiện <code>onLongPress</code> trên <code>Pressable</code>):</strong> Bên trong một nút bấm nằm sâu nhiều tầng con của <code>DetailScreen</code> (không được truyền prop <code>route</code>), bạn dùng hook nào để đọc tham số màn hình hiện tại, và điều gì xảy ra nếu <code>Pressable</code> gắn cả <code>onPress</code> lẫn <code>onLongPress</code> khi người dùng nhấn giữ quá thời gian <code>delayLongPress</code>?<br>
  A. <code>useNavigation()</code> đọc params; cả <code>onLongPress</code> và <code>onPress</code> đều chạy nối tiếp nhau<br>
  B. <code>useRoute()</code> đọc <code>route.params</code>; khi <code>onLongPress</code> kích hoạt thì <code>onPress</code> sẽ bị triệt tiêu cho cử chỉ chạm đó<br>
  C. <code>useIsFocused()</code> đọc <code>route.params</code>; <code>onPress</code> chạy trước rồi huỷ <code>onLongPress</code><br>
  D. <code>useFocusEffect()</code> trả về <code>route.params</code>; <code>Pressable</code> bỏ qua <code>onLongPress</code> trên iOS<br>
  <strong>Đáp án: B.</strong> <code>useRoute()</code> cho phép mọi component con đọc <code>route.name</code> và <code>route.params</code>, còn <code>Pressable</code> tự huỷ <code>onPress</code> một khi <code>onLongPress</code> đã kích hoạt nên nhấn giữ yêu thích nhanh không làm mở nhầm màn Detail.</li>
</ol>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Định kiểu tham số điều hướng &amp; bảo vệ đường dẫn sâu (deep link):</strong> Đội ngũ làm sản phẩm khai báo một bảng kiểu TypeScript tập trung (<code>RootStackParamList</code>) và luôn kiểm tra tham số đi vào màn hình (giống <code>parseGearDetailParams</code>) để đường dẫn từ thông báo đẩy (push notification) hay liên kết tiếp thị bị thiếu tham số vẫn hiển thị màn hình thông báo gọn gàng thay vì sập app.</li>
  <li><strong>Dùng chung hợp đồng kiểm tra giữa app di động và backend:</strong> Những nhóm dùng chung TypeScript cho cả React Native và Node.js/Express (xem <a href="/academy/courses/web-development-project">WDP301</a> và <a href="/courses/react/learn?lessonSlug=rx-3-2-react-hook-form">/courses/react Bài 3.2</a>) thường đặt lược đồ Zod hoặc Yup ở gói dùng chung để trải nghiệm phía client và quy tắc bảo mật phía server luôn đồng bộ 100% — trong khi vẫn bắt buộc chạy kiểm tra ở backend.</li>
  <li><strong>Ma trận kiểm thử bàn phím trên điện thoại thật:</strong> Vì <code>KeyboardAvoidingView</code>, <code>windowSoftInputMode</code> và bàn phím số iOS hành xử khác nhau giữa iPhone thật và các hãng máy Android, checklist QA di động luôn kiểm cuộn tới nút Lưu cuối form khi bàn phím đang mở trên máy màn nhỏ, và nhiều app lớn chọn thêm thư viện chuyên dụng như <code>react-native-keyboard-controller</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Vì sao bạn đặt Bottom Tab Navigator bên trong một Root Native Stack thay vì đặt Tab ở cấp ngoài cùng?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Bọc <code>MainTabs</code> trong Root Stack cho phép các màn hình như <code>Detail</code>, <code>Edit</code> hay <code>Checkout</code> đẩy phủ toàn màn hình đè lên thanh tab đáy một cách tự nhiên (đúng trải nghiệm di động phổ biến và khuôn đề PE MMA301). Khi lồng kiểu này cần đặt <code>headerShown: false</code> ở màn <code>MainTabs</code> để tránh thanh tiêu đề kép.</li>
  <li><strong>"Tại sao màn hình trong Bottom Tab hay hiển thị dữ liệu cũ nếu chỉ tải dữ liệu trong <code>useEffect(..., [])</code>, và cách xử lý là gì?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> React Navigation giữ các màn hình tab đã mở ở trạng thái mounted trong bộ nhớ để chuyển tab tức thì, nên <code>useEffect(..., [])</code> chỉ chạy đúng lần mở đầu tiên. Bọc hàm tải dữ liệu trong <code>useFocusEffect(useCallback(() =&gt; { ... }, []))</code> đảm bảo màn hình luôn làm mới mỗi khi người dùng quay lại.</li>
  <li><strong>"Nếu app di động đã kiểm tra form rất kỹ bằng Formik và Yup, vì sao backend vẫn phải kiểm tra và lọc danh sách trường lại từ đầu?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Formik và Yup chạy trên thiết bị người dùng để tạo trải nghiệm phản hồi nhanh, không phải là chốt chặn bảo mật. Bất kỳ ai cũng có thể bắt gói tin mạng rồi gọi thẳng API bằng <code>curl</code> hoặc Postman với dữ liệu sai hoặc chèn thêm trường như <code>role: "admin"</code> (Mass Assignment). Backend bắt buộc phải tự kiểm tra và chỉ nhận danh sách trường cho phép.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/mma301-d2-6-lab/01-starter-audit.mjs</code> và đọc kỹ cả 6 dòng báo <code>[FAIL]</code> từ C1 đến C6.</li>
<li>Chép <code>starterLab2Logic.mjs</code> sang một tệp nháp và tự tay sửa trọn 6 lỗi cài sẵn mà chưa nhìn <code>lab2Logic.mjs</code>; sau đó đối chiếu với <code>node chay/mma301-d2-6-lab/02-solution-verify.mjs</code>.</li>
<li>Chạy <code>node chay/mma301-d2-6-lab/03-nav-and-form-flow.mjs</code> để nhìn rõ sự khác biệt giữa <code>useEffect([])</code> với <code>useFocusEffect</code>, chuỗi chuyển ô Android vs iOS và cơ chế khoá bấm đúp.</li>
<li>Tạo dự án Expo blank mới (<code>npx create-expo-app@latest deskgear-lab2 --template blank</code>), cài bộ gói điều hướng và Formik/Yup bằng <code>npx expo install</code>, chép các tệp trong <code>chay/mma301-d2-6-lab/</code> (đổi đuôi <code>.mjs</code> thành <code>.js</code>) và chạy thử Thêm, Sửa, Detail, làm mới Yêu thích và nhấn giữ thẻ trên Expo Go.</li>
<li>Nâng cấp kho dự án xuyên suốt của riêng bạn lên <strong>Mốc dự án 2</strong>, chạy xanh <code>node scripts/verify-m2.mjs</code> và đánh tag <code>milestone-2</code>.</li>
</ol><p><strong>Đạt khi:</strong> lệnh <code>02-solution-verify.mjs</code> in <code>6/6 passed</code>, kịch bản <code>scripts/verify-m2.mjs</code> của riêng đề tài bạn báo xanh 100%, và Expo Go chạy mượt luồng 3 tab + Detail + form Sửa Formik/Yup không bị Double Header hay bàn phím che ô nhập.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Nested Navigators (Bộ điều hướng lồng nhau)</span><span class="v">Đặt một navigator bên trong navigator khác (như Bottom Tabs nằm trong Root Native Stack) để kiểm soát màn nào hiện hoặc ẩn thanh tab đáy.</span></div>
<div class="kv"><span class="k">Double Header (Thanh tiêu đề kép)</span><span class="v">Lỗi giao diện khi cả Stack ngoài lẫn Tab/Stack trong cùng vẽ thanh tiêu đề; khắc phục bằng cách đặt <code>headerShown: false</code> ở màn bọc bên ngoài.</span></div>
<div class="kv"><span class="k">useFocusEffect (Hook hiệu ứng theo focus)</span><span class="v">Hook của React Navigation (luôn bọc <code>useCallback</code>) chạy mỗi lần màn hình được quay lại thay vì chỉ chạy một lần lúc mount.</span></div>
<div class="kv"><span class="k">KeyboardAvoidingView (Khung tránh bàn phím ảo)</span><span class="v">Component của React Native tự co khoảng đệm hoặc chiều cao khi bàn phím bật lên để ô nhập và nút Lưu không bị che khuất.</span></div>
<div class="kv"><span class="k">Focus Chain / ref.focus (Chuỗi chuyển ô nhập)</span><span class="v">Nối các <code>TextInput</code> liên tiếp qua <code>useRef</code>, <code>returnKeyType="next"</code> và <code>onSubmitEditing</code> để người dùng chuyển ô mượt mà.</span></div>
<div class="kv"><span class="k">Touched State (Trạng thái đã chạm ô)</span><span class="v">Bản đồ của Formik ghi nhận ô nào người dùng đã rời khỏi (blur) hoặc vừa bấm nộp, giúp thông báo lỗi đỏ xuất hiện đúng lúc.</span></div>
<div class="kv"><span class="k">enableReinitialize (Tái khởi tạo giá trị Formik)</span><span class="v">Prop của Formik giúp nạp lại dữ liệu mới mỗi khi <code>initialValues</code> đổi — bắt buộc khi dùng chung một màn form Sửa cho nhiều mục khác nhau.</span></div>
<div class="kv"><span class="k">Mass Assignment (Gán hàng loạt trường lạ)</span><span class="v">Lỗ hổng bảo mật khi dữ liệu đầu vào chứa trường trái phép (như <code>role: "admin"</code>) bị chép thẳng vào bản ghi lưu; phòng tránh bằng danh sách trắng trường hợp lệ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chương 2 biến màn hình tĩnh thành ứng dụng di động nhiều màn hình hoàn chỉnh bằng cách ghép React Navigation (Buổi 9), <code>TextInput</code>/bàn phím/cảm ứng (Buổi 16) và Formik + Yup (Buổi 17) thuộc chuẩn đầu ra CLO4.</li>
<li>Lồng 3 Bottom Tab trong Root Native Stack (<code>headerShown: false</code>), đọc <code>route.params</code> phòng thủ và làm mới tab bằng <code>useFocusEffect</code> + <code>useCallback</code> khớp trọn khuôn đề PE và triệt tiêu lỗi tab Yêu thích cũ dữ liệu.</li>
<li>Mọi <code>TextInput</code> phải giữ state kiểu chuỗi (kể cả chế độ Sửa qua <code>String(...)</code>), ép kiểu số chặt chặn chuỗi dấu cách/ký tự rác, và bọc trong <code>KeyboardAvoidingView</code> + <code>ScrollView</code> (<code>keyboardShouldPersistTaps="handled"</code>).</li>
<li>Formik + Yup mang lại trải nghiệm dịu mắt khi gắn đúng <code>onChangeText={handleChange(...)}</code>, chỉ hiện lỗi theo <code>touched &amp;&amp; errors</code>, khoá bấm đúp bằng <code>isSubmitting</code> và bật <code>enableReinitialize</code> cho màn Sửa.</li>
<li>Kiểm tra ở phía di động là trải nghiệm người dùng, không phải chốt chặn bảo mật: luôn lọc danh sách trắng (<code>stripUnknown</code>), dùng regex tuyến tính và kiểm tra lại ở backend.</li>
<li>Bước tiếp theo: chốt kiến thức Chương 2 với <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-7-quiz">Bài 2.7 — Kiểm tra Chương 2</a>, rồi chuyển sang <code>useState</code>/<code>useReducer</code> ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-3-usestate-usereducer">Bài 3.3</a> và state dùng chung ở <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-4-context-api">Bài 3.4</a>–<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-5-redux-toolkit">3.5 (Context API / Redux Toolkit)</a>.</li>
</ul>

<a class="link-card" href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-7-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Bài 2.7 — Kiểm tra Chương 2 (8 câu kiểu đề thi)</span><span class="lc-sub">Làm nhanh 8 câu trắc nghiệm tình huống tổng kết React Navigation, bàn phím, cảm ứng và Formik/Yup trước khi sang Chương 3.</span></span>
</a>
<a class="link-card" href="/exam?course=MMA301">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MMA301 — Đề PE &amp; FE thật</span><span class="lc-sub">Đối chiếu trực tiếp bộ khung 3 tab trong Stack và kiểm tra form của Lab 2 với các đề PE và FE thật.</span></span>
</a>
<a class="link-card" href="/courses/react-native/learn?lessonSlug=rn-4-4-form-mobile">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">/courses/react-native · Bài 4.4 — Form và bàn phím (khoá React Native khác, không phải MMA301)</span><span class="lc-sub">Muốn học sâu hơn theo hướng đi làm với Expo Router và TypeScript? Đọc tiếp bài chuyên sâu này bên khoá React Native &amp; Expo riêng.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/nesting-navigators" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Nesting navigators</span><span class="lc-sub">Tài liệu chính thức về cách ẩn Double Header, điều hướng sang màn hình lồng nhau và tổ chức Tab trong Stack.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/use-focus-effect" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — useFocusEffect</span><span class="lc-sub">Tài liệu chính thức giải thích vì sao bắt buộc bọc useCallback và cách dọn dẹp tác vụ bất đồng bộ khi màn hình mất focus.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/keyboardavoidingview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — KeyboardAvoidingView</span><span class="lc-sub">Tài liệu chính thức tra cứu prop behavior, keyboardVerticalOffset và cách tránh bàn phím trên iOS/Android.</span></span>
</a>
<a class="link-card" href="https://formik.org/docs/guides/react-native" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Formik Docs — React Native Guide</span><span class="lc-sub">Hướng dẫn chính thức nối handleChange, handleBlur, handleSubmit và validationSchema vào TextInput.</span></span>
</a>
<a class="link-card" href="https://github.com/jquense/yup" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Yup Official Repository &amp; Schema API</span><span class="lc-sub">Tài liệu đầy đủ các phương thức string, number, transform, matches, test, when và stripUnknown của Yup.</span></span>
</a>
<a class="link-card" href="https://www.youtube.com/watch?v=0-S5a0eXPoc" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">YouTube — React Native Tutorial for Beginners (Programming with Mosh)</span><span class="lc-sub">Video tiếng Anh có phụ đề giúp củng cố nền tảng component, xử lý nhập liệu và tổ chức màn hình React Native.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.7 — Chapter 2 quiz|||2.7 — Kiểm tra Chương 2",
      slug: "mma301-d2-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp toàn bộ Chương 2 MMA301 (CLO4): React Navigation (Stack, Tab, Drawer, lồng nhau, useFocusEffect, useIsFocused), TextInput & bàn phím, Pressable, Formik + Yup và bảo mật Lab 2.",
      content: `
<div class="ml-en">
<span class="eyebrow">MMA301 · Chapter 2 · Lesson 2.7 · Quiz (FLM Sessions 9, 16–17 · CLO4)</span>
<h2>Check what actually stuck from Chapter 2</h2>
<p class="lead">Eight real-world debugging, code-reading, and architecture questions spanning the entire Chapter 2 arc — from React Navigation (Stack, Bottom Tabs, Drawer, nested PE layouts, back stack actions, and screen focus lifecycle) through mobile <code>TextInput</code>, keyboards, <code>Pressable</code> touch handling, Formik + Yup validation, and Lab 2 security. Answer from memory within 12 minutes; the questions follow the lesson order and target the exact CLO4 traps frequently tested on FPTU Progress Test 1 (PT1, covering CLO1–CLO7), Final Exam (FE — 50 questions, pass gate &ge; 4), and Practical Exam (PE — 85 minutes).</p>

<div class="callout ok"><strong>Target score: 7/8 (minimum 6/8 before moving on).</strong> Every explanation names the matching Chapter 2 lesson (<code>2.3</code>–<code>2.6</code>) so you can patch any blind spot right away before entering <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-3-usestate-usereducer">Chapter 3 (State Management &amp; Lists)</a>. Once you pass, reinforce your speed with real papers in the <a href="/exam?course=MMA301">MMA301 Exam Room</a>.</div>

<h3>Self-check before you start</h3>
<p>Before starting the timer, scan these six CLO4 checkpoints from FLM Sessions 9 and 16–17. If any item feels shaky, reopen that lesson for two minutes first:</p>
<ul>
<li><strong>I can design multi-screen navigation and trace the back stack</strong> (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">Lesson 2.3</a>, extending <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-1-navigation">2.1</a>): wrapping the app in a single <code>&lt;NavigationContainer&gt;</code>, choosing between <strong>Native Stack</strong> (LIFO card stack), <strong>Bottom Tabs</strong> (top-level peer tabs), and <strong>Drawer</strong> (side menu), tracing <code>navigate</code> vs <code>push</code> vs <code>replace</code> vs <code>goBack</code> vs <code>popToTop</code>, keeping <code>route.params</code> plain and serializable, and avoiding <strong>Double Header</strong> by setting <code>headerShown: false</code> on the outer Stack screen wrapping <code>MainTabs</code>.</li>
<li><strong>I can handle screen focus lifecycle and navigation hooks correctly</strong> (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">Lesson 2.3</a>): understanding why Tab and Stack screens stay mounted in RAM when blurred (so <code>useEffect(..., [])</code> runs only once), reloading stale PE Favorite data via <code>useFocusEffect(useCallback(..., [deps]))</code> without infinite loops or direct <code>async</code> callbacks, reading <code>useNavigation()</code>, <code>useRoute()</code>, and <code>useIsFocused()</code> in nested children, and knowing legacy/Android-specific exam traps (<code>SwitchNavigator</code> removed since v5+, <code>DrawerLayoutAndroid</code> with <code>renderNavigationView</code> and <code>drawerPosition</code>).</li>
<li><strong>I can build phone-friendly controlled TextInputs and tame the keyboard</strong> (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Lesson 2.4</a>, extending <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-2-input-touch">2.2</a>): binding <code>value</code> + <code>onChangeText</code> (knowing <code>TextInput</code> never auto-validates), setting <code>keyboardType</code>, <code>autoCapitalize="none"</code>, <code>secureTextEntry</code>, chaining fields with <code>useRef</code> + <code>ref.current?.focus()</code>, wrapping forms in <code>KeyboardAvoidingView</code> (<code>padding</code> on iOS vs <code>height</code> on Android), fixing two-tap submit inside <code>ScrollView</code> with <code>keyboardShouldPersistTaps="handled"</code>, and remembering <code>InputAccessoryView</code> is iOS-only.</li>
<li><strong>I can parse numbers safely and wire Pressable gestures without render bugs</strong> (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Lesson 2.4</a>): converting numeric fields with <code>String(...)</code> in Edit mode, preventing silent parsing bugs (<code>parseFloat("120m2") === 120</code> while <code>parseFloat("   ")</code> is <code>NaN</code>; conversely <code>Number("120m2")</code> is <code>NaN</code> while <code>Number("   ") === 0</code>) via <code>trim()</code> + strict numeric regex, distinguishing <code>onPress={() =&gt; fn(id)}</code> from accidentally invoking <code>fn(id)</code> during render, using <code>Pressable</code> <code>style={({ pressed }) =&gt; ...}</code>, <code>onLongPress</code> (which suppresses <code>onPress</code>), and knowing <code>TouchableNativeFeedback</code> is Android-only.</li>
<li><strong>I can validate real forms with Formik and Yup cleanly</strong> (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">Lesson 2.5</a>): wiring <code>onChangeText={handleChange(&#39;field&#39;)}</code> and <code>onBlur={handleBlur(&#39;field&#39;)}</code> on React Native, showing errors only when <code>touched.field &amp;&amp; errors.field ? &lt;Text&gt;...&lt;/Text&gt; : null</code>, preventing <code>Yup.number()</code> from throwing a raw <code>NaN</code> error on empty <code>TextInput</code> strings using <code>.transform()</code> + <code>.typeError()</code> alongside <code>.required()</code>, matching passwords via <code>.required().oneOf([Yup.ref(&#39;password&#39;)])</code> (knowing internal checks like <code>typeError</code>/<code>oneOf</code> run before <code>required</code> regardless of chain order), unlocking <code>isSubmitting</code> properly, enabling <code>enableReinitialize: true</code> on async Edit forms, and knowing when teams pick React Hook Form + Zod.</li>
<li><strong>I can integrate navigation, forms, and defensive security end to end</strong> (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-6-lab">Lab 2.6</a>): combining the PE 3-tab-inside-Stack layout with an Add/Edit Formik + Yup form, guarding malformed <code>route.params</code> from deep links or notifications, stripping unknown payload keys (<code>stripUnknown</code>), and never treating hidden tabs or client-side Yup validation as a substitute for backend authentication, authorization, and server-side validation.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the three Chapter 2 question patterns learners miss most often.</strong><br>
1. <strong>Treating mobile navigation like web React Router:</strong> Moving forward in a Stack or switching Tabs does <em>not</em> unmount the previous screen — so <code>useEffect(..., [])</code> will not refresh stale PE Favorite data when returning (use <code>useFocusEffect(useCallback(fn, []))</code>; note that on FE exams, phrasing like "<code>useFocusEffect</code> with an empty dependency array" refers to that <code>useCallback(fn, [])</code> wrapper, which still runs <em>every time</em> the screen gains focus rather than only once like <code>useEffect(..., [])</code>), calling <code>navigate(&#39;Home&#39;)</code> after Login leaves Login on the back stack (use <code>replace</code> or conditional stacks), and nesting Tabs inside a Stack creates a Double Header unless you set <code>headerShown: false</code> on the outer <code>MainTabs</code> screen.<br>
2. <strong>Carrying web form habits into React Native &amp; Formik:</strong> Passing <code>onChange={handleChange(&#39;email&#39;)}</code> instead of <code>onChangeText</code> breaks Formik updates; leaving <code>ScrollView</code> at default <code>keyboardShouldPersistTaps="never"</code> forces two taps to submit; passing raw numbers into Edit-mode <code>TextInput</code> breaks string expectations; and relying on <code>parseFloat("120m2")</code> (returns <code>120</code>, while <code>parseFloat("   ")</code> is <code>NaN</code>), <code>Number("   ")</code> (returns <code>0</code>, while <code>Number("120m2")</code> is <code>NaN</code>), or <code>Yup.number()</code> on <code>""</code> causes silent bad saves or ugly <code>NaN</code> messages.<br>
3. <strong>Confusing UI guardrails with real security (and mixing up platform-only components):</strong> Hiding a tab or validating with Yup on the phone does not stop someone from sending forged <code>curl</code>/Postman requests with extra fields like <code>role: "admin"</code> (Mass Assignment) — always validate and authorize on the backend. On FE exams, also keep platform-specific components straight: <code>DrawerLayoutAndroid</code> and <code>TouchableNativeFeedback</code> are Android-only, while <code>InputAccessoryView</code> is iOS-only.</p></div>

<h3>Chapter 2 arc at a glance</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">2.3 · Navigators</span>
    <span class="lz-t">Stack, Tabs &amp; Drawer</span>
    <span class="lz-d">Single NavigationContainer, LIFO back stack (push/replace/goBack), serializable params, PE 3-tab-in-Stack + headerShown: false.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.3 · Lifecycle</span>
    <span class="lz-t">Focus &amp; Hooks</span>
    <span class="lz-d">Mounted screens in RAM, useFocusEffect + useCallback, useIsFocused, useRoute/useNavigation, DrawerLayoutAndroid.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.4 · Inputs</span>
    <span class="lz-t">TextInput &amp; Keyboard</span>
    <span class="lz-d">Controlled value/onChangeText, keyboardType/autoCapitalize, ref.focus(), KeyboardAvoidingView, keyboardShouldPersistTaps.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.4 · Parsing &amp; Touch</span>
    <span class="lz-t">Numbers &amp; Pressable</span>
    <span class="lz-d">String(...) in Edit mode, trim + strict regex over parseFloat/Number, Pressable pressed state, onLongPress vs onPress.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.5 · Formik &amp; Yup</span>
    <span class="lz-t">Declarative Forms</span>
    <span class="lz-d">onChangeText={handleChange(...)}, touched + handleBlur, Yup.transform + typeError, Yup.ref, enableReinitialize, isSubmitting.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.6 · Lab 2</span>
    <span class="lz-t">End-to-End &amp; Safety</span>
    <span class="lz-d">DeskGear v2 multi-screen + validated form, defensive route.params, stripUnknown, backend auth &amp; re-validation.</span>
  </div>
</div>

<p><em>Note:</em> Full interactive answers and detailed explanations for all 8 questions are shown inside the quiz runner after you submit. Use the quick-reference table below to review Chapter 2 traps by lesson.</p>

<h3>🎯 Quick reference: Chapter 2 traps &rarr; lesson &rarr; fix</h3>
<table>
<thead>
<tr><th>Common trap / symptom</th><th>Lesson</th><th>Quick fix</th></tr>
</thead>
<tbody>
<tr><td>Back from Home returns to Login; non-serializable warning on functions in <code>route.params</code></td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">2.3</a></td><td>Use <code>navigation.replace(&#39;MainTabs&#39;)</code> (or conditional Auth/App stacks) and pass only plain serializable IDs in <code>route.params</code>.</td></tr>
<tr><td>Double Header on <code>MainTabs</code> inside <code>RootStack</code>; stale Favorite tab or infinite loop in <code>useFocusEffect</code></td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">2.3</a></td><td>Set <code>options={{ headerShown: false }}</code> on <code>MainTabs</code>; wrap <code>useFocusEffect</code> in <code>useCallback(fn, [])</code> (never direct <code>async</code>). FE note: "empty dependency array" in FE questions means <code>useCallback(fn, [])</code> — it still runs on <em>every</em> focus, not just once like <code>useEffect(..., [])</code>.</td></tr>
<tr><td>Mixing up <code>useRoute</code> vs <code>useNavigation</code> vs <code>useIsFocused</code>, or <code>DrawerLayoutAndroid</code> props</td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">2.3</a></td><td><code>useRoute()</code> reads <code>name</code>/<code>params</code>; <code>useNavigation()</code> navigates; <code>DrawerLayoutAndroid</code> (Android-only) uses <code>renderNavigationView</code> &amp; <code>drawerPosition</code>.</td></tr>
<tr><td>First tap on Submit inside <code>ScrollView</code> only hides keyboard; keyboard covers bottom fields on iOS</td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">2.4</a></td><td>Set <code>keyboardShouldPersistTaps="handled"</code> on <code>ScrollView</code> and wrap with <code>KeyboardAvoidingView</code> (<code>padding</code> iOS / <code>height</code> Android).</td></tr>
<tr><td>Edit <code>TextInput</code> gets raw number; <code>parseFloat("120m2") === 120</code> (<code>parseFloat("   ")</code> is <code>NaN</code>) vs <code>Number("   ") === 0</code> (<code>Number("120m2")</code> is <code>NaN</code>); <code>onPress={fn()}</code></td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">2.4</a></td><td>Convert with <code>String(...)</code>; validate via <code>trim()</code> + strict regex; pass arrow callback <code>() =&gt; fn(id)</code>; remember <code>onLongPress</code> suppresses <code>onPress</code>.</td></tr>
<tr><td>Formik <code>onChange</code> fails on RN; untouched fields show errors when typing another field; async Edit stays blank; Submit button freezes</td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">2.5</a></td><td>Use <code>onChangeText={handleChange(...)}</code>, <code>touched &amp;&amp; errors ? ... : null</code>, <code>enableReinitialize: true</code>, and <code>async</code>/<code>setSubmitting(false)</code>.</td></tr>
<tr><td><code>Yup.number()</code> shows ugly <code>NaN</code> on blank <code>""</code>; <code>oneOf([values.password])</code> crashes at load</td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">2.5</a></td><td>Combine <code>.transform()</code> + <code>.typeError()</code> with <code>.required()</code>; use <code>Yup.string().required().oneOf([Yup.ref(&#39;password&#39;)])</code> (<code>oneOf</code> runs before <code>required</code>; use <code>.test()</code>/<code>.when()</code> if blank must show "Required").</td></tr>
<tr><td>Relying on hidden tabs or client Yup for security; trusting raw deep-link <code>route.params</code></td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-6-lab">2.6</a></td><td>Enforce auth, roles, validation, and field whitelisting on the backend API (plus client <code>stripUnknown</code>) and guard <code>route.params</code> defensively.</td></tr>
</tbody>
</table>

<p><em>Cross-course note:</em> When you want production depth with Expo Router, TypeScript forms, and React Hook Form + Zod (in separate companion courses, not MMA301), check <a href="/courses/react-native/learn?lessonSlug=rn-3-2-tab-stack">React Native &amp; Expo — Lesson 3.2 (Tab &amp; Stack Navigation)</a>, <a href="/courses/react-native/learn?lessonSlug=rn-3-3-dynamic-route">Lesson 3.3 (Dynamic Routes &amp; Params)</a>, <a href="/courses/react-native/learn?lessonSlug=rn-4-4-form-mobile">Lesson 4.4 (Mobile Forms &amp; Keyboards)</a>, and <a href="/courses/react/learn?lessonSlug=rx-3-2-react-hook-form">React — Lesson 3.2 (React Hook Form + Zod)</a>.</p>

<a class="link-card" href="/exam?course=MMA301">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MMA301 Exam Room — FE &amp; PE Practice Papers</span><span class="lc-sub">Practice timed FE papers (50 questions / 60 minutes) and 85-minute 3-tab PE papers right after finishing this Chapter 2 quiz.</span></span>
</a>
<a class="link-card" href="/courses/react-native/learn?lessonSlug=rn-3-2-tab-stack">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">React Native &amp; Expo Course — Navigation &amp; Mobile Forms (separate course)</span><span class="lc-sub">Deep-dive companion track covering Expo Router tabs/stacks, dynamic routes, and mobile keyboard UX in production apps.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/nesting-navigators" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">React Navigation Docs — Nesting Navigators &amp; Lifecycle</span><span class="lc-sub">Official reference for nesting Tabs and Stacks, avoiding Double Headers, and syncing data with useFocusEffect.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/textinput" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — TextInput &amp; Keyboard Props</span><span class="lc-sub">Official API specification for value, onChangeText, keyboardType, autoCapitalize, returnKeyType, and submitBehavior.</span></span>
</a>
<a class="link-card" href="https://formik.org/docs/guides/react-native" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Formik Docs — React Native Integration Guide</span><span class="lc-sub">Official guide to wiring handleChange, handleBlur, touched, errors, and Yup validationSchema inside React Native screens.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MMA301 · Chương 2 · Bài 2.7 · Kiểm tra (Buổi 9, 16–17 FLM · CLO4)</span>
<h2>Kiểm tra xem kiến thức Chương 2 đã thật sự đọng lại chưa</h2>
<p class="lead">Tám câu hỏi tình huống thực tế (đọc mã, lần dấu ngăn xếp, bắt lỗi form và kiểm tra an toàn kiến trúc) tổng hợp trọn vẹn mạch Chương 2 — từ React Navigation (Stack, Bottom Tabs, Drawer, khuôn lồng đề PE, vòng đời focus) qua <code>TextInput</code>, bàn phím di động, cảm ứng <code>Pressable</code>, kiểm tra form bằng Formik + Yup cho tới bảo mật ở Lab 2. Hãy trả lời bằng trí nhớ trong 12 phút; các câu xếp đúng thứ tự bài học và đánh trúng các bẫy CLO4 thường gặp ở Progress Test 1 (PT1 phủ CLO1–CLO7), Final Exam (FE — 50 câu, cổng điểm &ge; 4) và Practical Exam (PE — 85 phút).</p>

<div class="callout ok"><strong>Mục tiêu: đạt 7/8 câu (tối thiểu 6/8 trước khi qua chương mới).</strong> Mỗi phần giải thích đều ghi rõ số bài tương ứng của Chương 2 (<code>2.3</code>–<code>2.6</code>) để bạn vá ngay đúng lỗ hổng trước khi bước sang <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d3-3-usestate-usereducer">Chương 3 (Quản lý state &amp; danh sách)</a>. Làm đạt rồi, hãy luyện thêm tốc độ với bộ đề thật ở <a href="/exam?course=MMA301">Phòng thi MMA301</a>.</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm giờ, hãy rà nhanh 6 mốc năng lực CLO4 của Buổi 9 và 16–17 FLM. Mục nào thấy còn mơ hồ thì mở lại đúng bài đó xem nhanh 2 phút rồi hãy làm:</p>
<ul>
<li><strong>Tôi thiết kế được điều hướng nhiều màn hình và lần dấu ngăn xếp quay lại (back stack)</strong> (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">Bài 2.3</a>, mở rộng <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-1-navigation">2.1</a>): bọc toàn app bằng duy nhất một <code>&lt;NavigationContainer&gt;</code>, chọn đúng giữa <strong>Native Stack</strong> (chồng màn hình vào sau ra trước — LIFO), <strong>Bottom Tabs</strong> (thanh tab chuyển nhanh ngang cấp) và <strong>Drawer</strong> (ngăn kéo cạnh), phân biệt <code>navigate</code> / <code>push</code> / <code>replace</code> / <code>goBack</code> / <code>popToTop</code>, giữ <code>route.params</code> là dữ liệu tuần tự hoá được (serializable — không nhét hàm), và tránh <strong>Double Header</strong> (thanh tiêu đề kép) bằng <code>headerShown: false</code> ở màn Stack bọc <code>MainTabs</code>.</li>
<li><strong>Tôi xử lý đúng vòng đời focus (tâm điểm màn hình) và các hook điều hướng</strong> (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">Bài 2.3</a>): hiểu vì sao màn hình Tab và Stack vẫn giữ nguyên trong RAM khi bị khuất mặt (nên <code>useEffect(..., [])</code> chỉ chạy một lần), tải lại dữ liệu Yêu thích (Favorite) của đề PE bằng <code>useFocusEffect(useCallback(..., [deps]))</code> không gây lặp vô hạn và không truyền thẳng hàm <code>async</code>, gọi đúng <code>useNavigation()</code>, <code>useRoute()</code>, <code>useIsFocused()</code> ở component con sâu, và nắm chắc bẫy đề FE cũ/theo nền tảng (<code>SwitchNavigator</code> đã bỏ từ v5+, <code>DrawerLayoutAndroid</code> dùng <code>renderNavigationView</code> và <code>drawerPosition</code>).</li>
<li><strong>Tôi dựng được TextInput kiểm soát và thuần hoá bàn phím di động</strong> (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Bài 2.4</a>, mở rộng <a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-2-2-input-touch">2.2</a>): gắn <code>value</code> + <code>onChangeText</code> (nhớ <code>TextInput</code> không bao giờ tự kiểm tra hợp lệ dữ liệu), đặt <code>keyboardType</code>, <code>autoCapitalize="none"</code>, <code>secureTextEntry</code>, nối chuỗi nhảy ô bằng <code>useRef</code> + <code>ref.current?.focus()</code>, bọc form trong <code>KeyboardAvoidingView</code> (<code>padding</code> trên iOS vs <code>height</code> trên Android), sửa lỗi phải chạm nút Gửi 2 lần trong <code>ScrollView</code> bằng <code>keyboardShouldPersistTaps="handled"</code>, và nhớ <code>InputAccessoryView</code> chỉ chạy trên iOS.</li>
<li><strong>Tôi ép kiểu số an toàn và gắn cử chỉ Pressable không dính lỗi render</strong> (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">Bài 2.4</a>): chuyển số sang chuỗi bằng <code>String(...)</code> ở chế độ Sửa (Edit), chặn các lỗi ép kiểu chết lặng (<code>parseFloat("120m2") === 120</code> dù <code>parseFloat("   ")</code> là <code>NaN</code>; ngược lại <code>Number("120m2")</code> là <code>NaN</code> nhưng <code>Number("   ") === 0</code>) bằng <code>trim()</code> + regex số chặt, phân biệt <code>onPress={() =&gt; fn(id)}</code> với lỗi gọi sẵn <code>fn(id)</code> ngay lúc render, dùng <code>Pressable</code> với <code>style={({ pressed }) =&gt; ...}</code>, <code>onLongPress</code> (tự triệt tiêu <code>onPress</code>), và nhớ <code>TouchableNativeFeedback</code> chỉ chạy trên Android.</li>
<li><strong>Tôi kiểm tra form thực tế gọn gàng bằng Formik và Yup</strong> (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">Bài 2.5</a>): nối đúng <code>onChangeText={handleChange(&#39;field&#39;)}</code> và <code>onBlur={handleBlur(&#39;field&#39;)}</code> trên React Native, chỉ hiện lỗi khi <code>touched.field &amp;&amp; errors.field ? &lt;Text&gt;...&lt;/Text&gt; : null</code>, chặn <code>Yup.number()</code> báo lỗi <code>NaN</code> khó hiểu với chuỗi rỗng của <code>TextInput</code> bằng <code>.transform()</code> + <code>.typeError()</code> cùng <code>.required()</code>, đối chiếu mật khẩu bằng <code>.required().oneOf([Yup.ref(&#39;password&#39;)])</code> (hiểu rõ các bài kiểm nội bộ như <code>typeError</code>/<code>oneOf</code> chạy trước <code>required</code> bất kể thứ tự chuỗi), mở khoá <code>isSubmitting</code> chuẩn, bật <code>enableReinitialize: true</code> cho form Sửa bất đồng bộ, và biết khi nào chọn React Hook Form + Zod.</li>
<li><strong>Tôi ghép trọn vẹn điều hướng, form và lớp bảo vệ an toàn từ đầu tới cuối</strong> (<a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-6-lab">Lab 2.6</a>): ghép khuôn 3 tab trong Stack của đề PE với form Thêm/Sửa Formik + Yup, kiểm tra bảo vệ <code>route.params</code> đến từ deep link (liên kết sâu) hay thông báo đẩy, lọc bỏ trường thừa (<code>stripUnknown</code>), và không bao giờ nhầm việc ẩn tab hay kiểm Yup phía client là lớp bảo mật thay cho xác thực, phân quyền và kiểm tra dữ liệu ở backend.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ba kiểu câu Chương 2 khiến sinh viên mất điểm nhiều nhất.</strong><br>
1. <strong>Áp thói quen React Router trên web vào điều hướng di động:</strong> Đẩy thêm màn trong Stack hay đổi Tab <em>không</em> gỡ bỏ (unmount) màn hình cũ — nên <code>useEffect(..., [])</code> không tự tải lại danh sách Favorite khi quay về (phải dùng <code>useFocusEffect(useCallback(fn, []))</code>; lưu ý đề FE hay viết "<code>useFocusEffect</code> với mảng phụ thuộc rỗng" để chỉ lớp bọc <code>useCallback(fn, [])</code> này, và hiệu ứng vẫn chạy <em>mỗi lần</em> màn nhận focus chứ không chạy 1 lần như <code>useEffect(..., [])</code>), gọi <code>navigate(&#39;Home&#39;)</code> sau Đăng nhập sẽ để lại màn Login ở đáy ngăn xếp (phải dùng <code>replace</code> hoặc render có điều kiện), và lồng Tab trong Stack gây Double Header nếu quên đặt <code>headerShown: false</code> ở màn Stack ngoài bọc <code>MainTabs</code>.<br>
2. <strong>Bê thói quen form web sang React Native &amp; Formik:</strong> Gắn <code>onChange={handleChange(&#39;email&#39;)}</code> thay vì <code>onChangeText</code> làm Formik không cập nhật chuỗi; để nguyên <code>ScrollView</code> với mặc định <code>keyboardShouldPersistTaps="never"</code> làm phải bấm nút Gửi hai lần; truyền số thô vào <code>TextInput</code> ở chế độ Sửa gây lỗi kiểu chuỗi; còn tin vào <code>parseFloat("120m2")</code> (ra <code>120</code>, dù <code>parseFloat("   ")</code> là <code>NaN</code>), <code>Number("   ")</code> (ra <code>0</code>, dù <code>Number("120m2")</code> là <code>NaN</code>) hay để <code>Yup.number()</code> nuốt chuỗi rỗng <code>""</code> sẽ lặng lẽ lưu sai số liệu hoặc văng câu lỗi <code>NaN</code>.<br>
3. <strong>Nhầm rào chắn giao diện với bảo mật thật (và nhầm component riêng iOS/Android):</strong> Ẩn tab hay kiểm Yup trên điện thoại không ngăn được kẻ xấu gọi thẳng API bằng <code>curl</code>/Postman kèm trường lạ như <code>role: "admin"</code> (lỗ hổng Mass Assignment — gán hàng loạt) — luôn phải kiểm tra lại và phân quyền ở backend. Với đề FE, nhớ rạch ròi: <code>DrawerLayoutAndroid</code> và <code>TouchableNativeFeedback</code> chỉ chạy trên Android, còn <code>InputAccessoryView</code> chỉ chạy trên iOS.</p></div>

<h3>Ôn nhanh mạch kiến thức Chương 2</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">2.3 · Điều hướng</span>
    <span class="lz-t">Stack, Tabs &amp; Drawer</span>
    <span class="lz-d">Một NavigationContainer, ngăn xếp LIFO (push/replace/goBack), params tuần tự hoá, khuôn PE 3 tab trong Stack + headerShown: false.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.3 · Vòng đời</span>
    <span class="lz-t">Focus &amp; Hooks</span>
    <span class="lz-d">Màn hình giữ mounted trong RAM, useFocusEffect + useCallback, useIsFocused, useRoute/useNavigation, DrawerLayoutAndroid.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.4 · Nhập liệu</span>
    <span class="lz-t">TextInput &amp; Bàn phím</span>
    <span class="lz-d">value/onChangeText, keyboardType/autoCapitalize, ref.focus(), KeyboardAvoidingView, keyboardShouldPersistTaps.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.4 · Ép kiểu &amp; Chạm</span>
    <span class="lz-t">Số học &amp; Pressable</span>
    <span class="lz-d">String(...) ở Edit mode, trim + regex thay parseFloat/Number, Pressable trạng thái pressed, onLongPress triệt tiêu onPress.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.5 · Formik &amp; Yup</span>
    <span class="lz-t">Form khai báo</span>
    <span class="lz-d">onChangeText={handleChange(...)}, touched + handleBlur, Yup.transform + typeError, Yup.ref, enableReinitialize, isSubmitting.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.6 · Lab 2</span>
    <span class="lz-t">Ghép mạch &amp; An toàn</span>
    <span class="lz-d">DeskGear v2 nhiều màn + form chuẩn, kiểm bảo vệ route.params, stripUnknown, xác thực &amp; kiểm tra lại ở backend.</span>
  </div>
</div>

<p><em>Lưu ý:</em> Đáp án và giải thích chi tiết từng câu của cả 8 câu trắc nghiệm nằm trong bộ đề tương tác và hiện ra ngay sau khi bạn nộp bài. Dưới đây là bảng tra nhanh các bẫy Chương 2 theo từng bài học.</p>

<h3>🎯 Bảng tra nhanh: Bẫy Chương 2 &rarr; Bài &rarr; Cách sửa</h3>
<table>
<thead>
<tr><th>Bẫy / triệu chứng hay gặp</th><th>Bài</th><th>Cách sửa nhanh</th></tr>
</thead>
<tbody>
<tr><td>Bấm Back từ Home bị đá về Login; cảnh báo non-serializable khi nhét hàm vào <code>route.params</code></td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">2.3</a></td><td>Dùng <code>navigation.replace(&#39;MainTabs&#39;)</code> (hoặc tách Auth/App Stack có điều kiện) và chỉ truyền ID tuần tự hoá được trong <code>route.params</code>.</td></tr>
<tr><td>Thanh tiêu đề kép trên <code>MainTabs</code> trong <code>RootStack</code>; tab Favorite không cập nhật hoặc lặp vô hạn ở <code>useFocusEffect</code></td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">2.3</a></td><td>Đặt <code>options={{ headerShown: false }}</code> trên <code>MainTabs</code>; bọc callback của <code>useFocusEffect</code> trong <code>useCallback(fn, [])</code> (không truyền thẳng <code>async</code>). Lưu ý đề FE: cách viết "mảng phụ thuộc rỗng" trong đề chính là <code>useCallback(fn, [])</code> — vẫn chạy <em>mỗi lần</em> focus, không phải chỉ 1 lần như <code>useEffect(..., [])</code>.</td></tr>
<tr><td>Nhầm vai trò <code>useRoute</code> / <code>useNavigation</code> / <code>useIsFocused</code>, hoặc nhầm prop của <code>DrawerLayoutAndroid</code></td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-3-stack-tab-drawer">2.3</a></td><td><code>useRoute()</code> đọc <code>name</code>/<code>params</code>; <code>useNavigation()</code> điều hướng; <code>DrawerLayoutAndroid</code> (chỉ Android) dùng <code>renderNavigationView</code> &amp; <code>drawerPosition</code>.</td></tr>
<tr><td>Chạm nút Gửi lần đầu trong <code>ScrollView</code> chỉ hạ bàn phím; bàn phím iOS che mất ô cuối form</td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">2.4</a></td><td>Đặt <code>keyboardShouldPersistTaps="handled"</code> cho <code>ScrollView</code> và bọc bằng <code>KeyboardAvoidingView</code> (<code>padding</code> iOS / <code>height</code> Android).</td></tr>
<tr><td><code>TextInput</code> chế độ Sửa nhận số thô; <code>parseFloat("120m2") === 120</code> (<code>parseFloat("   ")</code> là <code>NaN</code>) vs <code>Number("   ") === 0</code> (<code>Number("120m2")</code> là <code>NaN</code>); viết <code>onPress={fn()}</code></td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-4-textinput-form">2.4</a></td><td>Đổi bằng <code>String(...)</code>; kiểm bằng <code>trim()</code> + regex chặt; truyền <code>() =&gt; fn(id)</code>; nhớ <code>onLongPress</code> triệt tiêu <code>onPress</code>.</td></tr>
<tr><td>Gắn <code>onChange</code> của Formik trên RN không chạy; ô chưa chạm hiện lỗi khi gõ ô khác; form Sửa tải async bị rỗng; nút Gửi kẹt mờ</td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">2.5</a></td><td>Dùng <code>onChangeText={handleChange(...)}</code>, <code>touched &amp;&amp; errors ? ... : null</code>, <code>enableReinitialize: true</code>, và <code>async</code>/<code>setSubmitting(false)</code>.</td></tr>
<tr><td><code>Yup.number()</code> hiện câu lỗi <code>NaN</code> khi ô trống <code>""</code>; viết <code>oneOf([values.password])</code> văng lỗi ngay lúc import</td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-5-formik-yup">2.5</a></td><td>Kết hợp <code>.transform()</code> + <code>.typeError()</code> cùng <code>.required()</code>; dùng <code>Yup.string().required().oneOf([Yup.ref(&#39;password&#39;)])</code> (<code>oneOf</code> chạy trước <code>required</code>; muốn ô trống báo "Required" thì dùng <code>.test()</code>/<code>.when()</code>).</td></tr>
<tr><td>Tin việc ẩn tab hay kiểm Yup ở client là đủ bảo mật; đọc thẳng <code>route.params</code> từ deep link không kiểm tra</td><td><a href="/academy/courses/multiplatform-mobile-app-development/learn?lessonSlug=mma301-d2-6-lab">2.6</a></td><td>Xác thực, phân quyền, kiểm lại dữ liệu và lọc trường lạ ở backend API (kèm <code>stripUnknown</code> ở client) và kiểm bảo vệ <code>route.params</code>.</td></tr>
</tbody>
</table>

<p><em>Liên kết chéo để học sâu hơn:</em> Khi muốn đi sâu theo góc nhìn sản phẩm thực tế với Expo Router, form TypeScript và React Hook Form + Zod (ở các khoá học bổ trợ khác, không phải MMA301), bạn có thể xem khoá React Native &amp; Expo tại <a href="/courses/react-native/learn?lessonSlug=rn-3-2-tab-stack">Bài 3.2 (Điều hướng dạng tab và dạng stack)</a>, <a href="/courses/react-native/learn?lessonSlug=rn-3-3-dynamic-route">Bài 3.3 (Route động và tham số)</a>, <a href="/courses/react-native/learn?lessonSlug=rn-4-4-form-mobile">Bài 4.4 (Form và bàn phím)</a>, và khoá React tại <a href="/courses/react/learn?lessonSlug=rx-3-2-react-hook-form">Bài 3.2 (React Hook Form + Zod)</a>.</p>

<a class="link-card" href="/exam?course=MMA301">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MMA301 — Bộ đề FE &amp; PE thật</span><span class="lc-sub">Luyện bấm giờ bộ đề FE (50 câu/60 phút) và đề PE 85 phút khuôn 3 tab ngay sau khi hoàn thành kiểm tra Chương 2.</span></span>
</a>
<a class="link-card" href="/courses/react-native/learn?lessonSlug=rn-3-2-tab-stack">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Khoá React Native &amp; Expo — Điều hướng &amp; Form di động (khoá riêng)</span><span class="lc-sub">Khoá chuyên sâu đi kèm về Expo Router (tab, stack, route động) và trải nghiệm form/bàn phím trong ứng dụng đi làm.</span></span>
</a>
<a class="link-card" href="https://reactnavigation.org/docs/nesting-navigators" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React Navigation — Lồng navigator &amp; vòng đời</span><span class="lc-sub">Hướng dẫn chuẩn cách lồng Tab với Stack, tránh Double Header và đồng bộ dữ liệu bằng useFocusEffect.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/textinput" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React Native — TextInput &amp; các prop bàn phím</span><span class="lc-sub">Tra cứu nhanh đặc tả chính thức của value, onChangeText, keyboardType, autoCapitalize, returnKeyType và submitBehavior.</span></span>
</a>
<a class="link-card" href="https://formik.org/docs/guides/react-native" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Formik — Hướng dẫn dùng trên React Native</span><span class="lc-sub">Cách nối chuẩn handleChange, handleBlur, touched, errors và validationSchema Yup trong màn hình React Native.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "After LoginScreen authenticates a user, it calls navigation.navigate('MainTabs'). Inside MainTabs, the user opens ProductDetail (id: 'P01'), taps a related item via navigation.push('ProductDetail', { id: 'P02', onRefresh: reloadHome }), and hits Android's hardware Back button once. Three issues surface: (1) pressing Back from MainTabs returns to LoginScreen; (2) React Navigation warns about non-serializable values in state; (3) you need to predict which screen appears right after the single Back press from P02. Which option explains and fixes ALL THREE?|||Sau khi LoginScreen xác thực xong, màn hình gọi navigation.navigate('MainTabs'). Từ MainTabs, người dùng mở ProductDetail (id: 'P01'), bấm tiếp vào sản phẩm liên quan bằng navigation.push('ProductDetail', { id: 'P02', onRefresh: reloadHome }), rồi bấm nút Back một lần. Ba vấn đề nổi lên: (1) bấm Back từ MainTabs bị đá ngược về LoginScreen; (2) React Navigation cảnh báo giá trị không tuần tự hoá được (non-serializable) trong state; (3) cần đoán màn hình nào hiện ra ngay sau một lần Back từ P02. Phương án nào giải thích và sửa ĐÚNG CẢ BA?",
            "options": [
              "navigation.navigate('MainTabs') already clears LoginScreen once screen animations finish; wrapping onRefresh in useCallback makes the param serializable cleanly; and one Back press from P02 returns straight to MainTabs.|||navigation.navigate('MainTabs') vốn tự xoá LoginScreen sau khi xong hiệu ứng chuyển cảnh; bọc onRefresh trong useCallback giúp tham số tuần tự hoá gọn gàng; và một lần Back từ P02 sẽ quay thẳng về MainTabs.",
              "Use navigation.replace('MainTabs') (or conditional Auth/App stacks) to drop Login; pass only plain IDs in route.params (refresh via focus/shared state); and one Back press from P02 lands on ProductDetail (P01).|||Dùng navigation.replace('MainTabs') (hoặc tách Auth/App Stack có điều kiện) để gỡ Login; chỉ truyền ID thuần qua route.params (tải lại bằng focus/state chung); và một lần Back từ P02 sẽ về ProductDetail (P01).",
              "Call navigation.popToTop() inside LoginScreen before calling navigate; move onRefresh into the screen's initialParams to avoid serialization warnings; and push overwrites P01 in place so Back returns directly to MainTabs.|||Gọi navigation.popToTop() trong LoginScreen trước khi navigate; chuyển onRefresh sang initialParams của màn hình để tắt cảnh báo tuần tự hoá; và push ghi đè tại chỗ lên P01 nên bấm Back sẽ về thẳng MainTabs.",
              "Wrap MainTabs inside a second NavigationContainer to isolate LoginScreen's history; pass JSON.stringify(reloadHome) inside route.params to keep state valid; and push replaces the root screen so one Back press exits the app.|||Bọc MainTabs trong một NavigationContainer thứ hai để tách lịch sử LoginScreen; truyền JSON.stringify(reloadHome) vào route.params cho hợp lệ; và push thay thế màn gốc nên bấm Back một lần sẽ thoát app."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 2.3): Calling navigate('MainTabs') from Login leaves Login underneath on the stack — use replace('MainTabs') (or better, conditional AuthStack vs AppStack rendering based on auth state) so Back never returns to Login. Functions like onRefresh are non-serializable and break state persistence/deep linking, so pass plain IDs and refresh on focus or shared state. Finally, navigation.push('ProductDetail', ...) always pushes a NEW screen instance onto the stack ([MainTabs, ProductDetail(P01), ProductDetail(P02)]), so one goBack() pops P02 and reveals P01. Option A is the most tempting trap: many learners confuse navigate with replace and forget that useCallback still produces a non-serializable function.|||B đúng (Bài 2.3): Gọi navigate('MainTabs') từ Login vẫn giữ nguyên Login ở đáy ngăn xếp — phải dùng replace('MainTabs') (hoặc chuẩn hơn ở công ty là render có điều kiện giữa AuthStack và AppStack theo trạng thái đăng nhập) để nút Back không đá ngược về Login. Hàm như onRefresh không tuần tự hoá được (non-serializable) làm hỏng khôi phục trạng thái và deep link, nên chỉ truyền ID thuần rồi tải lại bằng focus hoặc state chung. Cuối cùng, push luôn chồng thêm một bản ProductDetail MỚI ([MainTabs, ProductDetail(P01), ProductDetail(P02)]), nên một lần goBack() chỉ gỡ P02 và để lộ P01. Phương án A là bẫy dễ chọn nhất vì người mới hay nhầm navigate với replace và tưởng bọc useCallback là hàm trở thành tuần tự hoá được."
          },
          {
            "question": "In a PE-style app with RootStack wrapping MainTabs (Home, Favorite, Explore) and Detail, two bugs appear: (1) Home displays two stacked headers at the top; (2) after marking an item as favorite in Detail and returning to the Favorite tab (which only fetched once in useEffect(..., [])), the list stays stale. A teammate swaps useEffect for useFocusEffect(() => { loadFavorites(); }) without useCallback, causing an instant infinite re-render loop. What fixes BOTH bugs properly?|||Trong app khuôn đề PE có RootStack bọc MainTabs (Home, Favorite, Explore) và Detail, hai lỗi xảy ra: (1) màn Home hiện chồng hai thanh tiêu đề ở trên đầu; (2) sau khi đánh dấu yêu thích trong Detail rồi quay lại tab Favorite (vốn chỉ tải một lần bằng useEffect(..., [])), danh sách vẫn cũ. Một bạn trong nhóm đổi sang useFocusEffect(() => { loadFavorites(); }) mà không bọc useCallback khiến app lặp render vô hạn ngay lập tức. Cách nào sửa ĐÚNG CẢ HAI lỗi?",
            "options": [
              "Set headerShown: false directly on NavigationContainer to hide outer headers, and pass an async callback straight into useFocusEffect(async () => { await loadFavorites(); }) so React Navigation awaits it safely.|||Đặt headerShown: false thẳng trên NavigationContainer để ẩn tiêu đề ngoài, và truyền trực tiếp hàm async vào useFocusEffect(async () => { await loadFavorites(); }) để React Navigation tự await an toàn.",
              "Wrap FavoriteScreen inside its own nested NavigationContainer so switching tabs unmounts it cleanly, allowing the original useEffect(..., []) hook to run fresh every time the user taps back into Favorite.|||Bọc FavoriteScreen trong một NavigationContainer riêng để khi đổi tab màn hình tự gỡ bỏ (unmount), giúp hook useEffect(..., []) ban đầu tự chạy mới lại mỗi lần người dùng chạm vào tab Favorite.",
              "Pass an empty dependency array as the second argument — useFocusEffect(() => { loadFavorites(); }, []) — and replace createBottomTabNavigator with SwitchNavigator so the duplicate header disappears automatically.|||Truyền mảng phụ thuộc rỗng làm tham số thứ hai — useFocusEffect(() => { loadFavorites(); }, []) — và thay createBottomTabNavigator bằng SwitchNavigator để tự động bỏ thanh tiêu đề bị trùng.",
              "Set options={{ headerShown: false }} on RootStack.Screen for MainTabs, and wrap the useFocusEffect callback in useCallback(() => { loadFavorites(); }, []) (keeping async calls inside a helper, not async directly).|||Đặt options={{ headerShown: false }} trên RootStack.Screen bọc MainTabs, và bọc callback của useFocusEffect bằng useCallback(() => { loadFavorites(); }, []) (tách async vào hàm con, không truyền thẳng async)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 2.3): Nesting MainTabs inside RootStack causes both navigators to render headers by default; setting headerShown: false on RootStack.Screen for MainTabs removes the double header while keeping Detail's native Back header intact. Because tab screens stay mounted in RAM when blurred, useEffect(..., []) runs only once; useFocusEffect re-runs on every focus, but MUST wrap its callback in useCallback so its reference stays stable (an unmemoized inline function changes on every render, re-triggering loadFavorites -> setState -> re-render infinitely), and must never be an async function directly (which returns a Promise instead of a cleanup function). Option C is the most tempting trap: in real code, useFocusEffect takes ONE argument (not a second deps array like useEffect), and SwitchNavigator was removed in React Navigation v5+. FE exam tip: when an FE question mentions calling useFocusEffect with an 'empty dependency array', it refers to wrapping the callback in useCallback(fn, []) — that empty array keeps the callback stable, and the effect still runs EVERY TIME the screen gains focus (NOT just once on mount like useEffect(fn, [])).|||D đúng (Bài 2.3): Lồng MainTabs trong RootStack khiến cả hai bộ điều hướng đều vẽ thanh tiêu đề; đặt headerShown: false ở đúng RootStack.Screen bọc MainTabs sẽ hết thanh tiêu đề kép mà vẫn giữ nút Back native ở Detail. Vì các tab được giữ nguyên trong RAM khi khuất mặt, useEffect(..., []) chỉ chạy đúng một lần lúc mount; useFocusEffect chạy lại mỗi lần màn nhận focus, nhưng BẮT BUỘC bọc trong useCallback để giữ tham chiếu ổn định (hàm inline đổi tham chiếu mỗi lần render -> chạy lại -> setState -> lặp vô hạn) và không được truyền thẳng hàm async (trả về Promise thay vì hàm dọn dẹp). Phương án C là bẫy hay dính nhất vì dùng quen useEffect(fn, []) nên tưởng useFocusEffect nhận mảng phụ thuộc ở tham số thứ hai (thực tế hàm này chỉ nhận 1 tham số callback), đồng thời SwitchNavigator đã bị bỏ từ React Navigation v5+. Mẹo đề FE: đề FE hay viết 'useFocusEffect với mảng phụ thuộc rỗng (empty dependency array)' với nghĩa lớp bọc useCallback(fn, []) bên ngoài — khi đó callback ổn định và hiệu ứng vẫn chạy MỖI LẦN màn hình nhận focus, chứ không chỉ chạy một lần như useEffect(fn, [])."
          },
          {
            "question": "Inside a deeply nested child component of OrderDetailScreen (no route prop passed down), you write: const route = useRoute(); const isFocused = useIsFocused(); useEffect(() => { console.log(isFocused ? 'ACTIVE:' + route.name : 'PAUSED:' + route.name); }, [isFocused, route.name]); The user opens OrderDetailScreen first, then pushes ReceiptScreen on top of it. Separately, a teammate uses React Native's built-in DrawerLayoutAndroid. What is logged in order, and which fact about DrawerLayoutAndroid is accurate?|||Bên trong một component con nằm sâu dưới OrderDetailScreen (không được truyền prop route xuống), bạn viết: const route = useRoute(); const isFocused = useIsFocused(); useEffect(() => { console.log(isFocused ? 'ACTIVE:' + route.name : 'PAUSED:' + route.name); }, [isFocused, route.name]); Người dùng mở OrderDetailScreen trước rồi push ReceiptScreen đè lên trên. Ở một màn hình khác, đồng đội dùng component có sẵn DrawerLayoutAndroid của React Native. Console in gì theo đúng thứ tự, và nhận định nào về DrawerLayoutAndroid là ĐÚNG?",
            "options": [
              "Logs 'ACTIVE:OrderDetail' then 'PAUSED:OrderDetail' (stays mounted in stack); and DrawerLayoutAndroid is Android-only, using renderNavigationView and drawerPosition (use @react-navigation/drawer for both OSes).|||In 'ACTIVE:OrderDetail' rồi 'PAUSED:OrderDetail' (vẫn giữ mounted trong stack); và DrawerLayoutAndroid chỉ chạy Android, dùng renderNavigationView cùng drawerPosition (dùng @react-navigation/drawer cho cả 2 hệ).",
              "Logs only 'ACTIVE:OrderDetail' because pushing ReceiptScreen immediately unmounts OrderDetailScreen before isFocused can update; and DrawerLayoutAndroid works on both iOS and Android via the drawerContent prop.|||Chỉ in 'ACTIVE:OrderDetail' vì khi push ReceiptScreen thì OrderDetailScreen bị unmount ngay trước khi isFocused kịp đổi; và DrawerLayoutAndroid chạy trên cả iOS lẫn Android thông qua prop drawerContent.",
              "Throws an error because useRoute() only works inside direct Stack.Screen components (nested children must call useNavigation().name); and DrawerLayoutAndroid places the main screen inside the navigationView prop.|||Văng lỗi vì useRoute() chỉ hoạt động ở component gắn trực tiếp vào Stack.Screen (component con sâu phải gọi useNavigation().name); và DrawerLayoutAndroid đặt nội dung màn hình chính vào prop navigationView.",
              "Logs 'PAUSED:OrderDetail' initially and 'ACTIVE:OrderDetail' once ReceiptScreen opens above it; and DrawerLayoutAndroid always renders its drawer open on screen by default until closeDrawer() is called in code.|||In 'PAUSED:OrderDetail' trước rồi in 'ACTIVE:OrderDetail' khi ReceiptScreen mở đè lên; và DrawerLayoutAndroid mặc định luôn hiển thị sẵn ngăn kéo mở trên màn hình cho tới khi gọi closeDrawer() trong mã."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 2.3): useRoute() lets any nested child read route.name and route.params without prop drilling. When OrderDetail opens, isFocused is true ('ACTIVE:OrderDetail'). Pushing ReceiptScreen keeps OrderDetail mounted in the stack but blurs it, flipping isFocused to false so the effect logs 'PAUSED:OrderDetail'. For drawers, React Native's built-in DrawerLayoutAndroid is Android-only, takes renderNavigationView for the drawer panel and drawerPosition ('left'/'right') for its side, with main content passed as direct children — for both iOS and Android, use @react-navigation/drawer. Option B is the most tempting trap because developers coming from web React Router assume navigating forward unmounts the previous screen.|||A đúng (Bài 2.3): useRoute() cho phép bất kỳ component con nào nằm sâu cũng đọc được route.name và route.params mà không cần truyền prop qua nhiều tầng. Lúc mở OrderDetail, isFocused là true nên in 'ACTIVE:OrderDetail'. Khi push ReceiptScreen đè lên, OrderDetail vẫn giữ mounted trong ngăn xếp nhưng mất focus nên isFocused đổi thành false và in tiếp 'PAUSED:OrderDetail'. Với ngăn kéo, DrawerLayoutAndroid có sẵn trong React Native chỉ chạy trên Android, nhận hàm vẽ ngăn kéo qua prop renderNavigationView, chọn phía mở bằng drawerPosition, còn nội dung chính là thẻ con trực tiếp (muốn chạy cả iOS/Android phải dùng @react-navigation/drawer). Phương án B là bẫy dễ chọn nhất do thói quen React Router trên web (tưởng mở trang mới là trang cũ bị unmount ngay)."
          },
          {
            "question": "Users testing your checkout form inside a ScrollView report three UX issues: (1) typing an email auto-capitalizes the first letter and hides the '@' key; (2) when the keyboard is open, tapping the Submit button once only closes the keyboard and requires a second tap to submit; (3) on iOS, the keyboard covers the bottom Note input. Which combination fixes ALL THREE?|||Người dùng thử form thanh toán đặt trong ScrollView báo ba lỗi trải nghiệm: (1) gõ email luôn tự viết hoa chữ cái đầu và bàn phím không có phím '@'; (2) lúc bàn phím đang mở, chạm nút Gửi lần đầu chỉ hạ bàn phím, phải bấm lần thứ hai mới gửi; (3) trên iOS, bàn phím che khuất ô Ghi chú ở đáy. Tổ hợp cấu hình nào sửa ĐÚNG CẢ BA?",
            "options": [
              "Pass type='email' to TextInput (which also auto-validates email format), set keyboardDismissMode='never' on ScrollView, and apply KeyboardAvoidingView behavior='position' on Android only while leaving iOS unwrapped.|||Truyền type='email' vào TextInput (đồng thời tự kiểm tra định dạng email), đặt keyboardDismissMode='never' cho ScrollView, và chỉ dùng KeyboardAvoidingView behavior='position' trên Android còn iOS để nguyên.",
              "Use keyboardType='default' with secureTextEntry={true} on the email field, wrap the whole ScrollView inside TouchableWithoutFeedback calling Keyboard.dismiss(), and put returnKeyType='done' on the Submit Pressable.|||Dùng keyboardType='default' kèm secureTextEntry={true} cho ô email, bọc toàn bộ ScrollView trong TouchableWithoutFeedback gọi Keyboard.dismiss(), và đặt returnKeyType='done' trên nút Pressable Gửi.",
              "Set keyboardType='email-address' and autoCapitalize='none' on email TextInput, keyboardShouldPersistTaps='handled' on ScrollView, and KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}.|||Đặt keyboardType='email-address' và autoCapitalize='none' cho TextInput email, keyboardShouldPersistTaps='handled' cho ScrollView, và KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}.",
              "Remove the value prop so TextInput runs uncontrolled, keep keyboardShouldPersistTaps='never' on ScrollView so taps pass straight to buttons, and attach InputAccessoryView to push the bottom input up on Android.|||Bỏ prop value để TextInput chạy không kiểm soát, giữ nguyên keyboardShouldPersistTaps='never' trên ScrollView để cú chạm đi thẳng vào nút, và gắn InputAccessoryView để đẩy ô nhập cuối lên trên Android."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lesson 2.4): Setting keyboardType='email-address' and autoCapitalize='none' (plus autoCorrect={false}) shows the '@' key without capitalizing the first letter; ScrollView defaults to keyboardShouldPersistTaps='never', which eats the first tap just to close the keyboard — 'handled' lets Pressable buttons handle that first tap while empty areas still dismiss the keyboard; and KeyboardAvoidingView with behavior='padding' on iOS (and 'height' on Android, plus keyboardVerticalOffset if a header exists) shifts the form above the keyboard. Option A is a double trap: TextInput has no HTML type='email' prop and performs ZERO automatic data validation, a favorite MMA301 FE question! (And Option D hides the FE trap that InputAccessoryView is iOS-only.)|||C đúng (Bài 2.4): Đặt keyboardType='email-address' và autoCapitalize='none' (thêm autoCorrect={false} càng tốt) giúp bàn phím hiện phím '@' và không tự viết hoa chữ đầu; ScrollView mặc định keyboardShouldPersistTaps='never' nên nuốt cú chạm đầu tiên chỉ để hạ bàn phím — đổi sang 'handled' giúp nút Pressable nhận lệnh ngay ở lần chạm đầu; còn KeyboardAvoidingView với behavior='padding' trên iOS (và 'height' trên Android, kèm keyboardVerticalOffset nếu có header) sẽ đẩy ô nhập lên khỏi bàn phím. Phương án A là bẫy kép: TextInput không có prop type='email' kiểu HTML và KHÔNG tự động kiểm tra hợp lệ dữ liệu (câu cực hay hỏi trong FE MMA301!), còn D chứa bẫy InputAccessoryView chỉ chạy trên iOS."
          },
          {
            "question": "Inspect this Edit-form code for a Land Manager screen: const [area, setArea] = useState(parcel.areaM2); // parcel.areaM2 is 120.5 ... const n = parseFloat(area); if (isNaN(n) || n < 0) return; ... <Pressable onPress={openDetail(parcel.id)} onLongPress={confirmDelete}>. What THREE bugs are hidden in this code?|||Hãy đọc đoạn mã màn hình Sửa (Edit) cho app Land Manager sau: const [area, setArea] = useState(parcel.areaM2); // parcel.areaM2 là số 120.5 ... const n = parseFloat(area); if (isNaN(n) || n < 0) return; ... <Pressable onPress={openDetail(parcel.id)} onLongPress={confirmDelete}>. BA lỗi nào đang ẩn trong đoạn mã này?",
            "options": [
              "useState automatically converts 120.5 into a string for TextInput, parseFloat('120m2') safely returns NaN to block bad units, and the main bug is that Pressable fires both onLongPress and onPress together on every long press.|||useState tự động đổi 120.5 sang chuỗi cho TextInput, parseFloat('120m2') trả về NaN an toàn để chặn đơn vị lạ, và lỗi chính là Pressable luôn bắn đồng thời cả onLongPress lẫn onPress mỗi khi nhấn giữ.",
              "TextInput expects string value (String(parcel.areaM2)); parseFloat accepts dirty text like '120m2' (120) or '125,5' (125) instead of rejecting it; and onPress={openDetail(parcel.id)} runs immediately during render.|||TextInput đòi value kiểu chuỗi (String(parcel.areaM2)); parseFloat chấp nhận chuỗi bẩn như '120m2' (120) hay '125,5' (125) thay vì chặn lại; và onPress={openDetail(parcel.id)} chạy ngay trong lúc render.",
              "TextInput requires a numeric value whenever keyboardType='decimal-pad' is active; parseFloat rejects commas automatically in JS; and onPress={openDetail(parcel.id)} is safe because Pressable delays evaluating prop calls.|||TextInput bắt buộc nhận value kiểu số khi đặt keyboardType='decimal-pad'; parseFloat tự từ chối dấu phẩy trong JS; và onPress={openDetail(parcel.id)} hoàn toàn an toàn vì Pressable trì hoãn gọi hàm trong prop.",
              "useState(120.5) breaks only on iOS simulators; passing whitespace to Number('   ') throws a TypeError caught by isNaN; and Pressable ignores onLongPress on Android until you replace it with TouchableNativeFeedback.|||useState(120.5) chỉ lỗi trên máy ảo iOS; truyền dấu cách vào Number('   ') ném TypeError nên isNaN chặn được; và Pressable bỏ qua onLongPress trên Android cho tới khi đổi sang TouchableNativeFeedback."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (Lesson 2.4): First, TextInput expects value to be a string — passing a raw number in Edit mode produces warnings or blank/broken display, so initialize with String(parcel.areaM2). Second, JavaScript's two numeric parsers fail in opposite ways: parseFloat('120m2') -> 120 and parseFloat('125,5') -> 125 (stops at the first non-numeric character, whereas parseFloat('   ') -> NaN), while switching to Number() rejects trailing units (Number('120m2') -> NaN) but introduces a different trap because Number('   ') -> 0 (and Number('') -> 0). Therefore, never rely on either alone — always trim(), check a strict numeric regex, and reject empty strings before converting. Third, writing onPress={openDetail(parcel.id)} calls openDetail immediately on every render; pass () => openDetail(parcel.id). Option A is the most tempting trap because it flips Pressable's real behavior: when onLongPress triggers after delayLongPress, Pressable suppresses onPress for that gesture.|||B đúng (Bài 2.4): Thứ nhất, TextInput yêu cầu value phải là chuỗi — truyền số thô ở chế độ Sửa gây cảnh báo hoặc hiện rỗng nên phải khởi tạo bằng String(parcel.areaM2). Thứ hai, hai hàm ép số của JavaScript hở ở hai đầu ngược nhau: parseFloat('120m2') -> 120 và parseFloat('125,5') -> 125 (dừng ở ký tự lạ đầu tiên, trong khi parseFloat('   ') -> NaN), còn nếu đổi sang Number() thì chặn được đuôi chữ (Number('120m2') -> NaN) nhưng lại dính bẫy khác vì Number('   ') -> 0 (và Number('') -> 0). Vì vậy đừng chỉ dùng một mình hàm nào — luôn trim(), kiểm bằng regex số chặt và chặn chuỗi rỗng trước khi ép kiểu. Thứ ba, viết onPress={openDetail(parcel.id)} sẽ gọi openDetail ngay trong lúc render; phải viết () => openDetail(parcel.id). Phương án A là bẫy dễ dính nhất vì nói ngược hành vi thật của Pressable: một khi onLongPress đã kích hoạt (quá delayLongPress), Pressable tự triệt tiêu onPress cho cử chỉ đó."
          },
          {
            "question": "A Formik Edit screen fetches product data asynchronously for initialValues, wires <TextInput value={values.sku} onChange={handleChange('sku')} />, renders {errors.sku && <Text>{errors.sku}</Text>}, and handles onSubmit with a non-Promise callback (fetch(...).then(...) without returning the Promise) that omits setSubmitting(false) in .catch(). Which option diagnoses ALL FOUR bugs accurately?|||Một màn hình Sửa (Edit) dùng Formik tải dữ liệu sản phẩm bất đồng bộ cho initialValues, gắn <TextInput value={values.sku} onChange={handleChange('sku')} />, hiện lỗi bằng {errors.sku && <Text>{errors.sku}</Text>}, và viết onSubmit bằng callback không trả về Promise (gọi fetch(...).then(...) nhưng quên return Promise) đồng thời bỏ quên setSubmitting(false) ở nhánh .catch(). Phương án nào chẩn đoán ĐÚNG CẢ BỐN lỗi?",
            "options": [
              "Formik always refreshes fields whenever initialValues props change, onChange and onChangeText work identically in Formik v2, touched applies only to Switch toggles, and isSubmitting auto-resets after a 5-second timeout.|||Formik luôn tự nạp lại các ô mỗi khi prop initialValues đổi, onChange và onChangeText chạy y hệt nhau trong Formik v2, touched chỉ áp cho công tắc Switch, và isSubmitting tự mở khoá sau 5 giây chờ.",
              "enableReinitialize works only when paired with Redux Toolkit, handleChange expects e.target.value on Android devices, errors.sku remains empty until resetForm() runs, and calling setSubmitting(false) triggers a second submit.|||enableReinitialize chỉ chạy khi ghép cùng Redux Toolkit, handleChange cần e.target.value trên máy Android, errors.sku luôn rỗng tới khi gọi resetForm(), và gọi setSubmitting(false) sẽ làm form gửi lần hai.",
              "Only onChange needs to become onChangeText on mobile; Formik v2 automatically resets isSubmitting even for callbacks that omit return before fetch().then(); and {errors.sku && ...} stays hidden until the user leaves the field.|||Chỉ cần đổi onChange thành onChangeText trên di động; Formik v2 tự mở khoá isSubmitting ngay cả với callback quên return trước fetch().then(); và {errors.sku && ...} luôn ẩn tới khi người dùng rời khỏi ô.",
              "Missing enableReinitialize: true leaves async Edit blank; RN requires onChangeText={handleChange('sku')}; skipping touched.sku (plus onBlur) flashes errors early; and non-Promise onSubmit freezes isSubmitting without setSubmitting(false).|||Thiếu enableReinitialize: true làm màn Sửa async bị rỗng; RN cần onChangeText={handleChange('sku')}; thiếu touched.sku (kèm onBlur) làm lỗi hiện sớm; và onSubmit không trả Promise bị kẹt isSubmitting nếu thiếu setSubmitting(false)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (Lesson 2.5): (1) Formik reads initialValues once on mount unless enableReinitialize: true is enabled for async-loaded Edit screens; (2) React Native's TextInput passes a string via onChangeText (not a web event via onChange); (3) Formik does not validate on mount by default (validateOnMount is false), so fields stay clean on initial render — but because validateOnChange validates the whole schema on every keystroke, omitting touched.sku (plus onBlur={handleBlur('sku')}) makes untouched fields show errors as soon as the user types into another field or taps Submit; and using the ternary touched.sku && errors.sku ? <Text>...</Text> : null is safer on React Native (with undefined, && renders nothing, whereas an accidental empty string '' outside <Text> would crash); (4) Formik v2 auto-resets isSubmitting when onSubmit is async/returns a Promise, but a non-Promise callback MUST call setSubmitting(false) in both success and error paths (or better, make onSubmit async with try/finally). Option C is tempting because Formik v2 DOES auto-reset async onSubmit — learners forget that dropping 'return' before fetch().then() breaks that auto-reset!|||D đúng (Bài 2.5): (1) Formik chỉ đọc initialValues một lần lúc mount trừ khi bật enableReinitialize: true cho màn Sửa tải dữ liệu bất đồng bộ; (2) TextInput trên React Native truyền chuỗi qua onChangeText (không phải object sự kiện web qua onChange); (3) Formik mặc định không validate lúc mount (validateOnMount=false) nên lúc mới mở chưa có lỗi, nhưng vì validateOnChange kiểm toàn bộ schema mỗi lần gõ nên không có touched.sku (kèm onBlur={handleBlur('sku')}) thì ô chưa chạm cũng hiện lỗi ngay khi người dùng gõ ô khác hoặc bấm Gửi; đồng thời dùng toán tử ba ngôi touched.sku && errors.sku ? <Text>...</Text> : null cho chắc ăn trên React Native (với undefined thì && không render gì, còn nếu errors.sku lỡ là chuỗi rỗng '' thì chuỗi trần ngoài <Text> sẽ gây lỗi); (4) Formik v2 chỉ tự mở khoá isSubmitting khi onSubmit là async hoặc return Promise, còn callback không trả Promise BẮT BUỘC gọi setSubmitting(false) ở cả nhánh thành công lẫn lỗi (hoặc viết async + try/finally). Phương án C là bẫy rất tinh vi: nhiều người nhớ Formik v2 tự mở khoá nhưng quên mất việc thiếu 'return' trước fetch().then() khiến hàm không trả Promise!"
          },
          {
            "question": "Look at two fields in a Yup validationSchema for a React Native registration form: age: Yup.number().required('Age is required').integer().min(16) and confirmPassword: Yup.string().oneOf([values.password], 'Passwords do not match'). Leaving age blank ('') shows an ugly English NaN message instead of 'Age is required', and the file crashes at import with 'ReferenceError: values is not defined'. How do you fix BOTH in Yup?|||Hãy xem hai trường trong lược đồ Yup cho form Đăng ký trên React Native: age: Yup.number().required('Age is required').integer().min(16) và confirmPassword: Yup.string().oneOf([values.password], 'Passwords do not match'). Khi để trống ô age (''), app hiện câu lỗi tiếng Anh nhắc NaN thay vì 'Age is required', còn tệp thì văng lỗi 'ReferenceError: values is not defined' ngay lúc import. Sửa CẢ HAI trong Yup bằng cách nào?",
            "options": [
              "Add .transform() (mapping blank strings to undefined) and .typeError() alongside .required() on age; and write Yup.string().required('Required').oneOf([Yup.ref('password')], 'Passwords do not match').|||Thêm .transform() (đổi chuỗi rỗng sang undefined) cùng .typeError() và .required() ở age; và viết Yup.string().required('Required').oneOf([Yup.ref('password')], 'Passwords do not match').",
              "Change age to Yup.string().required('Age is required').min(16) so it checks the minimum number 16 without NaN errors, and wrap the schema definition inside useEffect so it can read values.password.|||Đổi age thành Yup.string().required('Age is required').min(16) để kiểm giá trị tối thiểu 16 không bị lỗi NaN, và bọc phần khai báo schema trong useEffect để đọc được biến values.password.",
              "Move .required('Age is required') to the very end after .min(16) so required overrides the default NaN error message, and replace values.password with Yup.equals('password') inside the oneOf array.|||Đẩy .required('Age is required') xuống cuối cùng sau .min(16) để required ghi đè câu lỗi NaN mặc định, và thay values.password bằng Yup.equals('password') bên trong mảng của oneOf.",
              "Initialize initialValues={{ age: 0 }} so the age TextInput is never empty on mount, and validate confirmPassword using Yup.string().matches('password', 'Passwords do not match') against the sibling field.|||Đặt initialValues={{ age: 0 }} để ô TextInput age không bao giờ rỗng lúc mới mở, và kiểm tra confirmPassword bằng Yup.string().matches('password', 'Passwords do not match') đối chiếu ô anh em."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (Lesson 2.5): TextInput always holds strings, and Yup.number() casts '' to NaN, triggering an internal typeError before required() runs — chaining order in Yup does NOT decide which message appears first because internal checks (typeError, oneOf) run before required. Adding .transform() (mapping blank/whitespace to undefined) plus .typeError() alongside .required() restores clean messages (putting them before .required() is just a readable habit, not a Yup requirement). For password confirmation, schemas are defined outside render before values exist, so use Yup.ref('password') inside oneOf([...]); together .required() and oneOf([Yup.ref('password')]) block an empty confirm field. Note that because oneOf is an internal whitelist check, an empty confirm field while password is filled still shows 'Passwords do not match' regardless of chain order — if you need to force 'Required' on a blank confirm field, use .test() or .when(), or simply accept the mismatch message. Option B is a classic trap: Yup.string().min(16) requires at least 16 CHARACTERS, not a numeric value >= 16! (And Option D's .matches('password') checks for the literal word 'password', plus passing numeric 0 to TextInput breaks string value expectations.)|||A đúng (Bài 2.5): TextInput luôn giữ chuỗi, còn Yup.number() ép chuỗi rỗng '' thành NaN nên văng lỗi typeError nội bộ trước khi chạy tới required() — thứ tự gọi trong chuỗi Yup KHÔNG quyết định thông báo nào hiện trước vì các bài kiểm nội bộ (typeError, oneOf) luôn chạy trước required. Thêm .transform() (đổi chuỗi rỗng/dấu cách thành undefined) cùng .typeError() và .required() sẽ hiện đúng thông báo mong muốn (viết trước .required() chỉ là thói quen cho dễ đọc, không phải ràng buộc kỹ thuật). Với xác nhận mật khẩu, lược đồ khai báo tĩnh trước khi có values nên phải dùng Yup.ref('password') bên trong oneOf([...]); bộ đôi .required() + oneOf([Yup.ref('password')]) cùng chặn ô trống. Lưu ý vì oneOf là bài kiểm whitelist nội bộ nên khi đã nhập mật khẩu mà ô xác nhận để trống, Yup vẫn báo 'Passwords do not match' bất kể thứ tự chuỗi — nếu cần ép hiện 'Required' cho ô trống thì dùng .test() hoặc .when(), hoặc chấp nhận câu báo 'không khớp'. Phương án B là bẫy kinh điển: Yup.string().min(16) kiểm tra ĐỘ DÀI ÍT NHẤT 16 KÝ TỰ chứ không phải giá trị số >= 16! (Còn D dùng .matches('password') là khớp đúng chữ 'password' nguyên văn, chưa kể gán số 0 vào TextInput.)"
          },
          {
            "question": "In Lab 2 (DeskGear Catalog v2), a teammate tries to secure the admin Add/Edit gear flow by: (1) hiding the Edit tab when user.role !== 'admin'; (2) trusting Formik + Yup on the phone so the Express API passes req.body straight to the database; and (3) reading route.params.itemId in DetailScreen without defensive checks when opened via a deep link. Why is this unsafe, and what is the production-grade fix?|||Trong Lab 2 (DeskGear Catalog v2), một bạn trong nhóm bảo vệ luồng Thêm/Sửa sản phẩm của quản trị viên bằng cách: (1) ẩn tab Sửa khi user.role !== 'admin'; (2) tin hoàn toàn vào Formik + Yup trên điện thoại nên API Express đưa thẳng req.body vào CSDL; và (3) đọc thẳng route.params.itemId trong DetailScreen không kiểm tra khi mở qua deep link. Vì sao cách làm này mất an toàn, và cách sửa đúng chuẩn đi làm là gì?",
            "options": [
              "Once Expo compiles the app into a signed APK and hides the tab in BottomTabNavigator, external clients like curl or Postman cannot call the Express API with forged fields, unauthorized tokens, or malformed deep links.|||Một khi Expo đóng gói app thành APK đã ký và ẩn tab trong BottomTabNavigator, các công cụ ngoài như curl hay Postman không thể gọi API Express bằng trường giả mạo, token trái phép hay deep link lỗi.",
              "Only route.params needs defensive parsing in DetailScreen; client-side Yup schemas automatically synchronize with Express middleware so the backend never needs to re-check field types, numeric ranges, or user roles.|||Chỉ cần kiểm tra bảo vệ route.params trong DetailScreen; lược đồ Yup phía client tự đồng bộ với middleware Express nên backend không cần kiểm lại kiểu dữ liệu, khoảng số hay quyền của người dùng.",
              "Hiding tabs is UI-only, attackers can bypass Yup via curl/Postman to inject extra fields like role:'admin' (Mass Assignment), and bad params crash Detail; enforce auth, validation, and field whitelisting on the backend + guard route.params.|||Ẩn tab chỉ là UX, kẻ xấu vượt Yup bằng curl/Postman để chèn trường lạ như role:'admin' (Mass Assignment), và params sai làm sập Detail; phải xác thực, kiểm lại và lọc trường ở backend + kiểm bảo vệ route.params.",
              "Swap BottomTabNavigator for DrawerNavigator to enforce role-based access control, store the user's plaintext password inside AsyncStorage to re-verify on the phone, and disable stripUnknown so unknown payload keys are saved.|||Đổi BottomTabNavigator sang DrawerNavigator để đảm bảo phân quyền theo vai trò, lưu mật khẩu thô của người dùng vào AsyncStorage để kiểm lại trên máy, và tắt stripUnknown để giữ lại các trường lạ trong payload."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (Lessons 2.3, 2.4, 2.5, and 2.6): Client-side UI hiding and Formik/Yup validation ONLY improve UX — any attacker can inspect network traffic and send forged HTTP requests via curl/Postman, including extra fields like role:'admin' (Mass Assignment). Real security MUST authenticate, check authorization/roles, re-validate every field, and whitelist/strip unknown keys on the backend API (while using Yup cast(..., { stripUnknown: true }) on the client to keep payloads clean) — and DetailScreen must defensively parse route.params (like parseGearDetailParams) so malformed deep links or push notifications show a graceful fallback instead of crashing. Option A is the most tempting beginner misconception: compiling an APK never locks down an HTTP endpoint! (And Option D adds a critical Chapter 4 trap: AsyncStorage is unencrypted, so never store plaintext passwords or tokens there.)|||C đúng (tổng hợp Bài 2.3, 2.4, 2.5 và 2.6): Ẩn tab trên giao diện và kiểm Formik/Yup ở điện thoại CHỈ phục vụ trải nghiệm người dùng (UX) — kẻ xấu hoàn toàn có thể bỏ qua app và gọi thẳng API bằng curl/Postman, thậm chí chèn thêm trường lạ như role:'admin' (lỗ hổng Mass Assignment). Bảo mật thật BẮT BUỘC phải xác thực danh tính, kiểm phân quyền, kiểm lại toàn bộ dữ liệu và chỉ lấy các trường hợp lệ ở backend (kèm stripUnknown ở client cho payload sạch), đồng thời DetailScreen phải kiểm tra bảo vệ route.params (như hàm parseGearDetailParams) để deep link hay thông báo đẩy bị lỗi tham số không làm sập app. Phương án A là ngộ nhận phổ biến nhất của người mới: đóng gói APK không hề khoá được HTTP API trên máy chủ! (Còn D chứa thêm bẫy Chương 4: AsyncStorage không mã hoá nên tuyệt đối không cất mật khẩu thô hay token ở đó.)"
          }
        ]
      },
    },
  ],
};
