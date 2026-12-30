import { exercise } from './http.mjs';
let ready = false;
let warmed = false;
await exercise((req, res) => {
  if (req.url === '/ready') return res.writeHead(ready && warmed ? 200 : 503).end();
  if (req.url === '/room') {
    const state = warmed ? 'HIT' : 'MISS';
    warmed = true;
    return res.writeHead(200, { 'x-cache': state }).end('room-v3');
  }
  res.writeHead(404).end();
}, async call => {
  const check = async () => (await call('/ready')).status;
  console.log('before', await check());
  ready = true;
  console.log('started', await check());
  for (let i = 0; i < 2; i++) {
    const response = await call('/room');
    if (await response.text() !== 'room-v3') throw Error('wrong version');
    console.log(response.headers.get('x-cache'));
  }
  console.log('admit', await check());
});
