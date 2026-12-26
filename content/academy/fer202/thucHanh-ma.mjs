/**
 * Mã của các bài thực hành FER202 (Exercise 1–27) — dùng trong ./thucHanh.mjs.
 * Mỗi mục là các file của một dự án nhỏ, đã chạy thật ngày 26/12/2026 bằng Chromium:
 * React 18.3.1 · react-router-dom 6.28.0 (Ex 20–22 chạy lại với 7.18.4) · Bootstrap 5.3.3 · React-Bootstrap 2.10.6 ·
 * axios 1.7.9 · Redux Toolkit 2.17.0 + react-redux 9.3.2 · json-server 1.0.0-beta.15 · Vite 8.3.4.
 * Sửa mã ở đây thì phải chạy lại rồi mới sửa phần "kết quả" trong bài.
 */
const c = (s) => s.replace(/^\n/, '').replace(/\s+$/, '');

export const MA = {
  ex1: {
    'hello.js': c(`
console.log('Hello from Node');
console.log('Node version:', process.version);
console.log('2 + 3 =', 2 + 3);
`),
  },

  ex5: {
    'index.html': c(`
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Bootstrap ready</title>
    <link rel="stylesheet" href="node_modules/bootstrap/dist/css/bootstrap.min.css" />
  </head>
  <body>
    <div class="container py-4">
      <h1>Bootstrap ready</h1>
      <button class="btn btn-primary" data-bs-toggle="collapse" data-bs-target="#more">Show more</button>
      <p id="more" class="collapse mt-3">The JavaScript bundle works too.</p>
    </div>
    <script src="node_modules/bootstrap/dist/js/bootstrap.bundle.min.js"></script>
  </body>
</html>
`),
    'main.jsx': c(`
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
`),
    'App.jsx': c(`
export default function App() {
  return (
    <div className="container py-4">
      <h1>Bootstrap ready</h1>
      <button
        className="btn btn-primary"
        data-bs-toggle="collapse"
        data-bs-target="#more"
      >
        Show more
      </button>
      <p id="more" className="collapse mt-3">The JavaScript bundle works too.</p>
    </div>
  );
}
`),
  },

  ex6: {
    'App.jsx': c(`
const cards = ['Phones', 'Laptops', 'Tablets'];

export default function App() {
  return (
    <div className="container py-3">
      <header className="row">
        <div className="col-12 bg-primary text-white p-3">Header</div>
      </header>

      <div className="row">
        <main className="col-12 col-md-8 bg-light p-3">Main content</main>
        <aside className="col-12 col-md-4 bg-warning-subtle p-3">Sidebar</aside>
      </div>

      <div className="row row-cols-1 row-cols-md-3 g-3 my-1">
        {cards.map((name) => (
          <div className="col" key={name}>
            <div className="border p-3">{name}</div>
          </div>
        ))}
      </div>

      <footer className="row">
        <div className="col-12 bg-dark text-white p-3">Footer</div>
      </footer>
    </div>
  );
}
`),
  },

  ex7: {
    'products.js': c(`
export const products = [
  { id: 1, title: 'Phone', price: 5000000, text: 'Small screen, long battery.' },
  { id: 2, title: 'Laptop', price: 18000000, text: 'Good for code. Sixteen gigabytes of memory, a bright screen and a quiet fan that you will not hear in class.' },
  { id: 3, title: 'Tablet', price: 7500000, text: 'For reading.' },
];
`),
    'ProductCard.jsx': c(`
export default function ProductCard({ product }) {
  return (
    <div className="card h-100">
      <div className="card-img-top bg-primary-subtle" style={{ height: 120 }} />
      <div className="card-body d-flex flex-column">
        <h5 className="card-title">{product.title}</h5>
        <p className="card-text">{product.text}</p>
        <p className="fw-bold">{product.price.toLocaleString('en-US')} VND</p>
        <button className="btn btn-primary mt-auto">View</button>
      </div>
    </div>
  );
}
`),
    'App.jsx': c(`
import { products } from './products';
import ProductCard from './ProductCard';

export default function App() {
  return (
    <div className="container py-4">
      <h1>Products</h1>
      <div className="row row-cols-1 row-cols-md-3 g-4">
        {products.map((product) => (
          <div className="col" key={product.id}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
}
`),
  },

  ex8: {
    'App.jsx': c(`
import { useState } from 'react';

const EMPTY = { email: '', topic: '', level: 'beginner', message: '', agree: false };

function validate(form) {
  const errors = {};
  if (!form.email.includes('@')) errors.email = 'Enter an email with @';
  if (!form.topic) errors.topic = 'Choose a topic';
  if (form.message.trim().length < 10) errors.message = 'Write at least 10 characters';
  if (!form.agree) errors.agree = 'You must agree first';
  return errors;
}

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);

  function change(e) {
    const { name, type, value, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  }

  function submit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSent(form);
    setForm(EMPTY);
  }

  const cls = (name, base) => base + (errors[name] ? ' is-invalid' : '');

  return (
    <form className="container py-4" onSubmit={submit} noValidate>
      <div className="mb-3">
        <label className="form-label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className={cls('email', 'form-control')}
          value={form.email} onChange={change} />
        <div className="invalid-feedback">{errors.email}</div>
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="topic">Topic</label>
        <select id="topic" name="topic" className={cls('topic', 'form-select')}
          value={form.topic} onChange={change}>
          <option value="">Choose one</option>
          <option value="react">React</option>
          <option value="css">CSS</option>
        </select>
        <div className="invalid-feedback">{errors.topic}</div>
      </div>

      <div className="mb-3">
        {['beginner', 'advanced'].map((level) => (
          <div className="form-check form-check-inline" key={level}>
            <input className="form-check-input" type="radio" name="level" id={level}
              value={level} checked={form.level === level} onChange={change} />
            <label className="form-check-label" htmlFor={level}>{level}</label>
          </div>
        ))}
      </div>

      <div className="mb-3">
        <label className="form-label" htmlFor="message">Message</label>
        <textarea id="message" name="message" rows={3} className={cls('message', 'form-control')}
          value={form.message} onChange={change} />
        <div className="invalid-feedback">{errors.message}</div>
      </div>

      <div className="form-check mb-3">
        <input className={cls('agree', 'form-check-input')} type="checkbox" id="agree" name="agree"
          checked={form.agree} onChange={change} />
        <label className="form-check-label" htmlFor="agree">I agree</label>
        <div className="invalid-feedback">{errors.agree}</div>
      </div>

      <button className="btn btn-primary">Send</button>
      {sent && <pre className="alert alert-success mt-3">{JSON.stringify(sent, null, 2)}</pre>}
    </form>
  );
}
`),
  },

  ex10: {
    'App.jsx': c(`
import { useState } from 'react';
import { Badge, Button, Card, Col, Container, Modal, Navbar, Row } from 'react-bootstrap';

const products = [
  { id: 1, name: 'Keyboard', price: 890000, detail: 'Mechanical, 87 keys.' },
  { id: 2, name: 'Mouse', price: 350000, detail: 'Wireless, 60 grams.' },
  { id: 3, name: 'Monitor', price: 4200000, detail: '27 inches, 1440p.' },
];
const money = (n) => n.toLocaleString('en-US') + ' VND';

export default function App() {
  const [selected, setSelected] = useState(null);
  const [cart, setCart] = useState([]);
  const close = () => setSelected(null);

  function addToCart() {
    setCart([...cart, selected]);
    close();
  }

  return (
    <>
      <Navbar bg="dark" data-bs-theme="dark">
        <Container>
          <Navbar.Brand>My Shop</Navbar.Brand>
          <Navbar.Text>Cart <Badge bg="danger">{cart.length}</Badge></Navbar.Text>
        </Container>
      </Navbar>

      <Container className="mt-3">
        <Row xs={1} md={3} className="g-3">
          {products.map((p) => (
            <Col key={p.id}>
              <Card className="h-100">
                <Card.Body>
                  <Card.Title>{p.name}</Card.Title>
                  <Card.Text>{money(p.price)}</Card.Text>
                  <Button onClick={() => setSelected(p)}>Details</Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      <Modal show={selected !== null} onHide={close}>
        <Modal.Header closeButton>
          <Modal.Title>{selected?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>{selected?.detail}</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={close}>Close</Button>
          <Button onClick={addToCart}>Add to cart</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
`),
  },

  ex9: {
    'Profile.jsx': c(`
export default function Profile({ name, about }) {
  return (
    <section>
      <h2>{name}</h2>
      <p>{about}</p>
    </section>
  );
}
`),
    'Counter.jsx': c(`
import { useState } from 'react';

export default function Counter({ start = 0, min = 0 }) {
  const [count, setCount] = useState(start);
  return (
    <p>
      <button onClick={() => setCount(count - 1)} disabled={count <= min}>-</button>
      <strong> {count} </strong>
      <button onClick={() => setCount(count + 1)}>+</button>
    </p>
  );
}
`),
    'SimpleCard.jsx': c(`
function Image({ url, alt }) {
  return <img src={url} alt={alt} width={120} />;
}
function Title({ text }) {
  return <h3>{text}</h3>;
}
function Description({ text }) {
  return <p>{text}</p>;
}

export default function SimpleCard({ item }) {
  return (
    <article>
      <Image url={item.imageUrl} alt={item.title} />
      <Title text={item.title} />
      <Description text={item.description} />
    </article>
  );
}
`),
    'App.jsx': c(`
import Profile from './Profile';
import Counter from './Counter';
import SimpleCard from './SimpleCard';

const items = [
  { id: 1, title: 'Ha Long Bay', description: 'Limestone islands.', imageUrl: '/ha-long.jpg' },
  { id: 2, title: 'Hoi An', description: 'Old town and lanterns.', imageUrl: '/hoi-an.jpg' },
];

export default function App() {
  return (
    <main>
      <h1>Hello, World!</h1>
      <Profile name="An" about="I am learning React." />
      <Counter />
      <Counter start={5} min={3} />
      {items.map((item) => <SimpleCard key={item.id} item={item} />)}
    </main>
  );
}
`),
  },

  ex11: {
    'TodoList.jsx': c(`
import { useState } from 'react';

export default function TodoList() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');

  function add(e) {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;
    setTodos([...todos, { id: crypto.randomUUID(), title, done: false }]);
    setText('');
  }
  const remove = (id) => setTodos(todos.filter((t) => t.id !== id));
  const toggle = (id) =>
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  return (
    <section>
      <h2>To-do ({todos.filter((t) => !t.done).length} left)</h2>
      <form onSubmit={add}>
        <input aria-label="New task" value={text} onChange={(e) => setText(e.target.value)} />
        <button>Add</button>
      </form>
      <ul>
        {todos.map((t) => (
          <li key={t.id}>
            <label>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} /> {t.title}
            </label>
            <button onClick={() => remove(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
`),
    'Calculator.jsx': c(`
import { useState } from 'react';

const OPS = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
};

export default function Calculator() {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [op, setOp] = useState('+');
  const [result, setResult] = useState('');

  function calculate(e) {
    e.preventDefault();
    if (a === '' || b === '') return setResult('Enter two numbers');
    if (op === '/' && Number(b) === 0) return setResult('Cannot divide by 0');
    setResult(String(OPS[op](Number(a), Number(b))));
  }

  return (
    <form onSubmit={calculate}>
      <h2>Calculator</h2>
      <input aria-label="First" type="number" value={a} onChange={(e) => setA(e.target.value)} />
      <select aria-label="Operator" value={op} onChange={(e) => setOp(e.target.value)}>
        {Object.keys(OPS).map((o) => <option key={o}>{o}</option>)}
      </select>
      <input aria-label="Second" type="number" value={b} onChange={(e) => setB(e.target.value)} />
      <button>=</button>
      <output> {result}</output>
    </form>
  );
}
`),
    'SearchList.jsx': c(`
import { useState } from 'react';

export default function SearchList({ items }) {
  const [q, setQ] = useState('');
  const wanted = q.trim().toLowerCase();
  const shown = items.filter((it) => it.name.toLowerCase().includes(wanted));

  return (
    <section>
      <h2>Search</h2>
      <input aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      {shown.length === 0
        ? <p>No result</p>
        : <ul>{shown.map((it) => <li key={it.id}>{it.name}</li>)}</ul>}
    </section>
  );
}
`),
    'App.jsx': c(`
import TodoList from './TodoList';
import Calculator from './Calculator';
import SearchList from './SearchList';

const fruits = [
  { id: 1, name: 'Apple' },
  { id: 2, name: 'Banana' },
  { id: 3, name: 'Pineapple' },
];

export default function App() {
  return (
    <main>
      <TodoList />
      <Calculator />
      <SearchList items={fruits} />
    </main>
  );
}
`),
  },

  ex16: {
    'App.jsx': c(`
import { useState } from 'react';

export default function EventDemo() {
  const [text, setText] = useState('');
  const [log, setLog] = useState([]);
  const write = (line) => setLog((old) => [...old, line]);

  const sayHello = (name) => write('Hello ' + name);

  function submit(e) {
    e.preventDefault();
    write('submitted: ' + text);
  }
  function keyDown(e) {
    if (e.key === 'Escape') setText('');
  }

  return (
    <main>
      <button onClick={() => sayHello('React')}>Say hello</button>

      <form onSubmit={submit}>
        <input aria-label="Text" value={text}
          onChange={(e) => setText(e.target.value)} onKeyDown={keyDown} />
        <button>Send</button>
      </form>

      <div style={{ padding: 16, border: '1px solid' }} onClick={() => write('outer')}>
        <button onClick={() => write('inner A')}>Bubbles</button>
        <button onClick={(e) => { e.stopPropagation(); write('inner B'); }}>Stops</button>
      </div>

      <button onClick={() => setLog([])}>Clear</button>
      <ol>{log.map((line, i) => <li key={i}>{line}</li>)}</ol>
    </main>
  );
}
`),
  },

  ex17: {
    'App.jsx': c(`
import { useEffect, useState } from 'react';

function Price({ value }) {
  console.log('render Price', value);
  return <p>Price: {value}</p>;
}

export default function App() {
  const [count, setCount] = useState(0);
  const [price, setPrice] = useState(100);
  console.log('render App', count);

  useEffect(() => {
    console.log('committed', count);
  }, [count]);

  return (
    <main>
      <button onClick={() => setCount(count + 1)}>Count {count}</button>
      <button onClick={() => setCount(count)}>Same value</button>
      <button onClick={() => setPrice(price + 10)}>Raise price</button>
      <Price value={price} />
      <input placeholder="Type here, then click Count" />
    </main>
  );
}
`),
  },

  ex18: {
    'App.jsx': c(`
import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);

  const addThreeWrong = () => {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    console.log('right after set:', count);
  };
  const addThree = () => {
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setCount((c) => c + 1);
  };
  const mixed = () => {
    setCount(count + 5);
    setCount((c) => c + 1);
  };
  const later = () => {
    setCount(count + 1);
    setTimeout(() => console.log('in timeout:', count), 1000);
  };

  return (
    <main>
      <p>{count}</p>
      <button onClick={addThreeWrong}>+3 (wrong)</button>
      <button onClick={addThree}>+3</button>
      <button onClick={mixed}>+5 then +1</button>
      <button onClick={later}>Later</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </main>
  );
}
`),
  },

  ex20: {
    'main.jsx': c(`
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
`),
    'Layout.jsx': c(`
import { NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <>
      <nav>
        <NavLink to="/" end>Home</NavLink>{' '}
        <NavLink to="/about">About</NavLink>{' '}
        <NavLink to="/products">Products</NavLink>
      </nav>
      <main>
        <Outlet />
      </main>
    </>
  );
}
`),
    'features/general/routes.jsx': c(`
import { Route } from 'react-router-dom';

const Home = () => <h1>Home</h1>;
const About = () => <h1>About</h1>;

export const generalRoutes = [
  <Route key="home" index element={<Home />} />,
  <Route key="about" path="about" element={<About />} />,
];
`),
    'features/products/routes.jsx': c(`
import { Outlet, Route } from 'react-router-dom';

const ProductsLayout = () => (
  <section>
    <h1>Products</h1>
    <Outlet />
  </section>
);
const ProductList = () => <p>All products</p>;
const NewProduct = () => <p>Add a product</p>;

export const productRoutes = [
  <Route key="products" path="products" element={<ProductsLayout />}>
    <Route index element={<ProductList />} />
    <Route path="new" element={<NewProduct />} />
  </Route>,
];
`),
    'App.jsx': c(`
import { Route, Routes } from 'react-router-dom';
import Layout from './Layout';
import { generalRoutes } from './features/general/routes';
import { productRoutes } from './features/products/routes';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {generalRoutes}
        {productRoutes}
        <Route path="*" element={<h1>Page not found</h1>} />
      </Route>
    </Routes>
  );
}
`),
  },

  ex21: {
    'users.js': c(`
export const users = [
  { id: 1, firstName: 'John', lastName: 'Doe', age: 25 },
  { id: 2, firstName: 'Mary', lastName: 'Thompson', age: 35 },
  { id: 3, firstName: 'Lan', lastName: 'Nguyen', age: 21 },
];
`),
    'UserList.jsx': c(`
import { Link } from 'react-router-dom';
import { users } from './users';

export default function UserList() {
  return (
    <>
      <h1>Users</h1>
      <ul>
        {users.map((u) => (
          <li key={u.id}><Link to={'/users/' + u.id}>{u.firstName}</Link></li>
        ))}
      </ul>
    </>
  );
}
`),
    'UserDetail.jsx': c(`
import { Link, useNavigate, useParams } from 'react-router-dom';
import { users } from './users';

export default function UserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = users.find((u) => u.id === Number(id));

  if (!user) {
    return <p role="alert">No user has id {id}. <Link to="/users">Back to the list</Link></p>;
  }
  return (
    <>
      <h1>{user.firstName} {user.lastName}</h1>
      <p>Age: {user.age}</p>
      <button onClick={() => navigate('/users')}>Back</button>
    </>
  );
}
`),
    'App.jsx': c(`
import { Navigate, Route, Routes } from 'react-router-dom';
import UserList from './UserList';
import UserDetail from './UserDetail';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/users" replace />} />
      <Route path="/users" element={<UserList />} />
      <Route path="/users/:id" element={<UserDetail />} />
    </Routes>
  );
}
`),
  },

  ex22: {
    'Users.jsx': c(`
import { NavLink, useParams, useSearchParams } from 'react-router-dom';

const users = [
  { id: 1, name: 'Binh', age: 30, status: 'active' },
  { id: 2, name: 'An', age: 41, status: 'locked' },
  { id: 3, name: 'Chi', age: 22, status: 'active' },
];

export default function Users() {
  const { status } = useParams();
  const [params, setParams] = useSearchParams();
  const sort = params.get('sort') ?? 'name';
  const q = params.get('q') ?? '';

  const shown = users
    .filter((u) => !status || u.status === status)
    .filter((u) => u.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === 'age' ? a.age - b.age : a.name.localeCompare(b.name)));

  function setParam(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  }

  return (
    <>
      <nav>
        <NavLink to="/users" end>All</NavLink>{' '}
        <NavLink to="/users/active">Active</NavLink>{' '}
        <NavLink to="/users/locked">Locked</NavLink>
      </nav>
      <input aria-label="Search" value={q} onChange={(e) => setParam('q', e.target.value)} />
      <button onClick={() => setParam('sort', sort === 'age' ? '' : 'age')}>
        Sort by {sort === 'age' ? 'name' : 'age'}
      </button>
      <ul>{shown.map((u) => <li key={u.id}>{u.name} ({u.age})</li>)}</ul>
    </>
  );
}
`),
    'App.jsx': c(`
import { Route, Routes } from 'react-router-dom';
import Users from './Users';

export default function App() {
  return (
    <Routes>
      <Route path="/users/:status?" element={<Users />} />
    </Routes>
  );
}
`),
  },

  ex23: {
    'useFetch.js': c(`
import { useEffect, useState } from 'react';

export function useFetch(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(setData)
      .catch((e) => { if (e.name !== 'AbortError') setError(e.message); });
    return () => controller.abort();
  }, [url]);

  return { data, error };
}
`),
    'User.jsx': c(`
import { useFetch } from './useFetch';

export default function User() {
  const { data, error } = useFetch('http://localhost:3001/users');
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>Loading users</p>;
  return <ul>{data.map((u) => <li key={u.id}>{u.name}</li>)}</ul>;
}
`),
    'Post.jsx': c(`
import { useFetch } from './useFetch';

export default function Post() {
  const { data, error } = useFetch('http://localhost:3001/posts');
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>Loading posts</p>;
  return <ol>{data.map((p) => <li key={p.id}>{p.title}</li>)}</ol>;
}
`),
    'App.jsx': c(`
import { lazy, Suspense, useState } from 'react';

const User = lazy(() => import('./User'));
const Post = lazy(() => import('./Post'));

export default function App() {
  const [view, setView] = useState('');
  return (
    <>
      <button onClick={() => setView('user')}>Users</button>
      <button onClick={() => setView('post')}>Posts</button>
      <Suspense fallback={<p>Loading code</p>}>
        {view === 'user' && <User />}
        {view === 'post' && <Post />}
      </Suspense>
    </>
  );
}
`),
  },

  ex26: {
    'db.json': c(`
{
  "users": [
    { "id": "1", "name": "An" },
    { "id": "2", "name": "Binh" }
  ],
  "posts": [
    { "id": "1", "title": "Hello", "userId": "1" },
    { "id": "2", "title": "React notes", "userId": "2" },
    { "id": "3", "title": "CSS notes", "userId": "1" }
  ]
}
`),
  },

  ex27: {
    'api.js': c(`
import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:3001', timeout: 5000 });

export const getPosts = () => api.get('/posts').then((res) => res.data);
export const addPost = (post) => api.post('/posts', post).then((res) => res.data);
export const renamePost = (id, title) => api.patch('/posts/' + id, { title }).then((res) => res.data);
export const deletePost = (id) => api.delete('/posts/' + id);
`),
    'App.jsx': c(`
import { useEffect, useState } from 'react';
import { addPost, deletePost, getPosts, renamePost } from './api';

export default function AxiosDemo() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');

  useEffect(() => {
    let ignore = false;
    getPosts()
      .then((data) => { if (!ignore) setPosts(data); })
      .catch((err) => { if (!ignore) setError(err.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, []);

  async function run(work) {
    setError('');
    try {
      await work();
    } catch (err) {
      setError(err.response ? 'Server said ' + err.response.status : err.message);
    }
  }

  const add = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    run(async () => {
      const saved = await addPost({ title: title.trim() });
      setPosts((old) => [...old, saved]);
      setTitle('');
    });
  };
  const rename = (post) => run(async () => {
    const saved = await renamePost(post.id, post.title + '!');
    setPosts((old) => old.map((p) => (p.id === saved.id ? saved : p)));
  });
  const remove = (id) => run(async () => {
    await deletePost(id);
    setPosts((old) => old.filter((p) => p.id !== id));
  });

  if (loading) return <p>Loading</p>;
  return (
    <main>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={add}>
        <input aria-label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button>Add</button>
      </form>
      <ul>
        {posts.map((p) => (
          <li key={p.id}>
            <span>{p.title}</span>
            <button onClick={() => rename(p)}>Add !</button>
            <button onClick={() => remove(p.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
`),
  },

  ex24: {
    'counterSlice.js': c(`
import { createSlice } from '@reduxjs/toolkit';

const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => { state.value += 1; },
    decrement: (state) => { state.value -= 1; },
    addAmount: (state, action) => { state.value += action.payload; },
    reset: (state) => { state.value = 0; },
  },
});

export const { increment, decrement, addAmount, reset } = counterSlice.actions;
export default counterSlice.reducer;
`),
    'store.js': c(`
import { configureStore } from '@reduxjs/toolkit';
import counterReducer from './counterSlice';

export const store = configureStore({
  reducer: { counter: counterReducer },
});
`),
    'main.jsx': c(`
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import App from './App';

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <App />
  </Provider>
);
`),
    'App.jsx': c(`
import { useDispatch, useSelector } from 'react-redux';
import { addAmount, decrement, increment, reset } from './counterSlice';

function Header() {
  const value = useSelector((state) => state.counter.value);
  return <h1>Total: {value}</h1>;
}

function Buttons() {
  const dispatch = useDispatch();
  return (
    <p>
      <button onClick={() => dispatch(decrement())}>-1</button>
      <button onClick={() => dispatch(increment())}>+1</button>
      <button onClick={() => dispatch(addAmount(5))}>+5</button>
      <button onClick={() => dispatch(reset())}>Reset</button>
    </p>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <Buttons />
    </>
  );
}
`),
  },
};
