import {click,text,hidden,source,count,prop,attr} from './_chung.mjs';

export const responses = {
  '/api/stands/A':{json:{name:'Bến phía đông'},treMs:180},
  '/api/stands/B':{json:{name:'Bến phía tây'},treMs:5},
  '/api/stands/C':[{status:503,json:{error:'offline'}},{json:{name:'Bến giữa'}}],
  '/api/stands/D':{json:{name:''}}
};
export const request = `export async function readStand(id,signal) {
  const url = '/api/stands/'+id;
  const response = await fetch(url,{signal});
  if (!response.ok) throw new Error('Không tải được');
  return response.json();
}`;
export const loader = `export function useStand(id) {
  const [attempt,retry] = React.useReducer(n=>n+1,0);
  const [result,setResult] = React.useState({stage:'loading'});
  React.useEffect(()=>{
    const controller = new AbortController();
    const {signal} = controller;
    setResult({stage:'loading'});
    readStand(id,signal).then(data=>{
      if (!signal.aborted) setResult({stage:'ready',name:data.name});
    }).catch(()=>{
      if (!signal.aborted) setResult({stage:'error'});
    });
    return ()=>controller.abort();
  },[id,attempt]);
  return {result,retry};
}`;
export const panel = `export function Panel({result,retry}) {
  if (result.stage==='loading') return <p role="status">Đang tải</p>;
  if (result.stage==='error') return <section>
    <p role="alert">Không tải được</p>
    <button onClick={retry}>Thử lại</button>
  </section>;
  return <p role="status">{result.name || 'Chưa có tên'}</p>;
}`;
export const app = `export default function App() {
  const [id,setId] = React.useState('A');
  const {result,retry} = useStand(id);
  return <main>
    <header>
      <h1>Bến {id}</h1>
      <p>Tra cứu thông tin bến</p>
    </header>
    <button onClick={()=>setId('B')}>Tây</button>
    <button onClick={()=>setId('C')}>Giữa</button>
    <button onClick={()=>setId('D')}>Trống</button>
    <article aria-label="Chi tiết bến">
      <Panel result={result} retry={retry} />
    </article>
  </main>;
}`;
export const shared = [request,loader,panel,app].join('\n\n');
export const options = {
  tests:{fetchGia:responses},
  limit:'Use the supplied mock responses. A and B have different delays. C returns 503 once, then succeeds. D is empty. Keep the AbortSignal guard because the mock delivers late responses even after cancellation.~Bạn dùng phản hồi giả có sẵn. A và B có độ trễ khác nhau. C trả 503 lần đầu rồi thành công. D trả dữ liệu trống. Hãy giữ kiểm tra AbortSignal vì máy giả vẫn trả phản hồi muộn sau khi hủy.'
};
const retry = click('section button');
export const checks = [
  text('[role="status"]','Đang tải'),
  text('[role="status"]','Bến phía tây',click('button')),
  text('[role="alert"]','Không tải được',click('button',1)),
  text('[role="status"]','Bến giữa',click('button',1),retry),
  hidden(text('[role="status"]','Chưa có tên',click('button',2))),
  hidden(text('[role="status"]','Bến phía tây',click('button'),{hanhDong:'cho',ms:220})),
  hidden(source('controller\\.abort\\s*\\('))
];
