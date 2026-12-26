/**
 * Mã của trang "Study Corner" dùng xuyên suốt năm bài nền WED201c (1.1, 2.1, 2.2, 3.1, 4.1).
 * Mỗi bài thêm một phần vào cùng ba file index.html, style.css, app.js. Đã mở thật bằng Chromium 26/12/2026.
 */
const DAU = '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Study Corner</title>\n</head>\n<body>\n';

export const HTML_1 = DAU + `
  <header>
    <p class="logo">Study Corner</p>
    <nav>
      <a href="#groups">Groups</a>
      <a href="#join">Join</a>
    </nav>
  </header>

  <main>
    <section>
      <h1>Learn together, every week</h1>
      <p>Small study groups for first-year students. <strong>Free</strong> and open to everyone.</p>
    </section>

    <section id="groups">
      <h2>Groups</h2>

      <article class="card">
        <h3>HTML and CSS</h3>
        <p>Monday, 18:00, room 201</p>
      </article>

      <article class="card">
        <h3>JavaScript</h3>
        <p>Wednesday, 18:00, room 305</p>
      </article>

      <article class="card">
        <h3>Java basics</h3>
        <p>Friday, 17:30, room 110</p>
      </article>
    </section>

    <section id="join">
      <h2>Join a group</h2>
      <form>
        <label for="name">Your name</label>
        <input id="name" name="name" required>

        <label for="email">Email</label>
        <input id="email" name="email" type="email" required>

        <button>Send</button>
      </form>
    </section>
  </main>

  <footer>
    <p>&copy; 2026 Study Corner</p>
  </footer>

</body>
</html>
`;

export const CSS_1 = `/* 1. Every box: the width includes padding and border */
* {
  box-sizing: border-box;
}

/* 2. The whole page: text is inherited by everything inside */
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: #1f2937;
  background: #f8fafc;
}

/* 3. Parts of the page */
header,
footer {
  padding: 16px 24px;
  background: #1e3a8a;
  color: white;
}

header a {
  color: white;
}

.logo {
  margin: 0;
  font-weight: 700;
}

main {
  max-width: 1000px;
  margin: 0 auto;      /* auto on both sides puts the box in the middle */
  padding: 24px;
}

/* 4. Pieces that are used many times */
.card {
  padding: 16px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: white;
}

.card h3 {
  margin: 0 0 8px;
}

.card p {
  margin: 0;
}

.card:hover {
  border-color: #1e3a8a;
}

/* 5. The form */
label {
  display: block;
  margin-top: 12px;
}

input {
  width: 100%;
  max-width: 360px;
  padding: 8px;
  font: inherit;
}

button {
  display: block;
  margin-top: 16px;
  padding: 8px 16px;
  border: 0;
  border-radius: 6px;
  background: #1e3a8a;
  color: white;
  font: inherit;
  cursor: pointer;
}
`;

export const CSS_2 = `/* 6. Layout: header in one row */
header {
  display: flex;
  justify-content: space-between;  /* along the row: logo left, menu right */
  align-items: center;             /* across the row: same middle line */
  gap: 16px;
}

nav {
  display: flex;
  gap: 16px;
}

/* 7. Layout: as many card columns as there is room for */
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
`;

export const JS_1 = `// 1. The data. A new group means one new line here.
const groups = [
  { name: 'HTML and CSS', time: 'Monday, 18:00', room: '201' },
  { name: 'JavaScript', time: 'Wednesday, 18:00', room: '305' },
  { name: 'Java basics', time: 'Friday, 17:30', room: '110' },
];

// 2. The places on the page that we work with.
const list = document.querySelector('#list');
const count = document.querySelector('#count');
const search = document.querySelector('#search');
const form = document.querySelector('#join-form');
const message = document.querySelector('#message');

// 3. Draw the cards for the groups we are given.
function show(items) {
  list.replaceChildren();               // empty the old list
  for (const group of items) {
    const card = document.createElement('article');
    card.className = 'card';
    const title = document.createElement('h3');
    title.textContent = group.name;
    const info = document.createElement('p');
    info.textContent = group.time + ', room ' + group.room;
    card.append(title, info);
    list.append(card);
  }
  count.textContent = items.length + ' group(s)';
}

// 4. Search: every letter typed filters the list again.
search.addEventListener('input', () => {
  const word = search.value.trim().toLowerCase();
  show(groups.filter((group) => group.name.toLowerCase().includes(word)));
});

// 5. The form: stay on the page and answer the user.
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = form.elements.name.value.trim();
  if (name.length < 2) {
    message.textContent = 'Please write your full name.';
    return;
  }
  message.textContent = 'Thank you, ' + name + '. See you soon!';
  form.reset();
});

show(groups);
`;

/** index.html của bài JavaScript: danh sách do app.js vẽ, có ô tìm và chỗ hiện thông báo. */
export const HTML_3_NHOM = `<section id="groups">
  <h2>Groups</h2>
  <label for="search">Search</label>
  <input id="search" type="search">
  <p id="count" aria-live="polite"></p>
  <div id="list" class="cards"></div>
</section>`;
export const HTML_3_FORM = `<form id="join-form">
  <!-- the two labels and inputs stay as they were -->
  <button>Send</button>
  <p id="message" role="status"></p>
</form>`;

/** Bài 4.1: đổi header của phần 6 thành mobile-first và thêm nút menu. */
export const HTML_4 = `<header>
  <p class="logo">Study Corner</p>
  <button id="menu-button" aria-expanded="false" aria-controls="menu">Menu</button>
  <nav id="menu">
    <a href="#groups">Groups</a>
    <a href="#join">Join</a>
  </nav>
</header>`;
export const CSS_4 = `/* 8. Phone first: the menu is closed and opens under the logo */
header {
  flex-wrap: wrap;
}

#menu-button {
  margin: 0;
  border: 1px solid white;
}

#menu {
  display: none;
  flex-basis: 100%;       /* takes a full row of its own */
}

#menu.open {
  display: flex;
}

h1 {
  font-size: clamp(1.6rem, 5vw, 2.6rem);
  line-height: 1.2;
}

/* 9. From 768px: the menu is always visible, the button is not needed */
@media (min-width: 768px) {
  #menu-button {
    display: none;
  }

  #menu {
    display: flex;
    flex-basis: auto;
  }
}
`;
export const JS_4 = `const menuButton = document.querySelector('#menu-button');
const menu = document.querySelector('#menu');

menuButton.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', open);
});
`;

/** Ghép trang hoàn chỉnh của từng bài, đúng như người học làm theo hướng dẫn. */
export function trang(bai) {
  let h = HTML_1; let c = ''; let j = '';
  const thut = (s, n) => s.split('\n').map((d) => ' '.repeat(n) + d).join('\n').trimStart();
  if (bai >= 2) { h = h.replace('</head>', '  <link rel="stylesheet" href="style.css">\n</head>'); c = CSS_1; }
  if (bai >= 3) {
    h = h.replace('      <h2>Groups</h2>\n', '      <h2>Groups</h2>\n      <div class="cards">\n').replace('110</p>\n      </article>\n', '110</p>\n      </article>\n      </div>\n');
    c += '\n' + CSS_2;
  }
  if (bai >= 4) {
    h = h.replace(/<section id="groups">[\s\S]*?<\/section>/, () => thut(HTML_3_NHOM, 4))
      .replace('<form>', '<form id="join-form">').replace('<button>Send</button>\n', '<button>Send</button>\n        <p id="message" role="status"></p>\n')
      .replace('</head>', '  <script src="app.js" defer></script>\n</head>');
    j = JS_1;
  }
  if (bai >= 5) { h = h.replace(/<header>[\s\S]*?<\/header>/, () => thut(HTML_4, 2)); c += '\n' + CSS_4; j += '\n' + JS_4; }
  return { 'index.html': h, 'style.css': c, 'app.js': j };
}
