// Khung bảo trì dùng chung. Mỗi màn có riêng dữ liệu, hành vi và lời báo lỗi.
export function legacy(title, subtitle, area, action, footer, body) {
  return `
import { ${body.includes('useRef') ? 'useState, useRef' : 'useState'} } from 'react';

function Title() {
  return (
    <header>
      <h1>${title}</h1>
      <p>${subtitle}</p>
    </header>
  );
}

function Help() {
  return (
    <aside aria-label="Hướng dẫn">
      <h2>Hướng dẫn</h2>
      <p>${action}</p>
    </aside>
  );
}

function Panel({ children }) {
  return (
    <section aria-label="${area}">
      <h2>${area}</h2>
      {children}
    </section>
  );
}

${body}

function Footer() {
  return (
    <footer>
      <p>${footer}</p>
    </footer>
  );
}

export default function App() {
  return (
    <main>
      <Title />
      <Panel>
        <Workspace />
      </Panel>
      <Help />
      <Footer />
    </main>
  );
}`;
}
