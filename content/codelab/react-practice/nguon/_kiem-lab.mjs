import assert from 'node:assert/strict';
import vm from 'node:vm';

const read = async (slug,path,context={})=>{
  const {default:module}=await import('./rx-'+slug+'.mjs');
  const code=module.de.at(-1).loiGiai['src/lib/'+path+'.js'];
  const sandbox={...context};
  const exports=Array.from(code.matchAll(/^export (?:async )?(?:const|function) (\w+)/gm),m=>m[1]);
  assert.ok(exports.length);
  return vm.runInNewContext(code.replaceAll(/^export /gm,'')+'\n({'+exports.join(',')+'})',sandbox,{timeout:500});
};

const access=await read('moc-7','accounts');
assert.equal(access.canApprove(access.users[0]),false);
assert.equal(access.canApprove(access.users[1]),true);
assert.equal(access.canApprove(null),false);

const saved=new Map();
const {read:restore}=await read('moc-10','draft',{localStorage:{getItem:k=>saved.get(k)??null}});
assert.equal(restore('A').step,1);
saved.set('A','{');
assert.equal(restore('A').step,1);
saved.set('A',JSON.stringify({step:3,name:'Mai',day:'Thứ Ba',time:'09:00'}));
assert.equal(restore('A').step,1);
saved.set('A',JSON.stringify({step:3,name:'Mai',day:'Thứ Ba',time:'14:00'}));
assert.equal(restore('A').step,3);
assert.equal(restore('B').name,'');

const {commit}=await read('moc-12','rename');
assert.equal((await commit({name:'A'},'B',async()=>{})).name,'B');
const rejected=await commit({name:'A'},'B',async()=>{throw Error('rejected');});
assert.equal(rejected.name,'A');
assert.equal(rejected.error,true);

const {filter,pageOf}=await read('moc-13','parcels');
assert.equal(filter('ĐỎ').length,2500);
assert.equal(pageOf(filter('Đỏ'),'2').items[0].id,51);
assert.equal(pageOf(filter(''),'bad').page,1);
assert.equal(pageOf(filter(''),'999').items.at(-1).id,5000);
assert.equal(pageOf(filter('none'),'2').items.length,0);

const {windowAt}=await read('13-3-danh-sach-dai','window');
assert.equal(windowAt(65)[0],4);
assert.equal(windowAt(99900).at(-1),5000);
assert.equal(windowAt(0).length,6);

const {client}=await read('14-1-xac-thuc','client');
let refreshes=0;
const counts={A:0,B:0};
const service=client(async id=>++counts[id]%2?401:200,async()=>{refreshes++;});
for(const round of [1,2]){
  assert.deepEqual(await Promise.all(['A','B'].map(service)),[200,200]);
  assert.equal(refreshes,round);
}
let attempts=0;
const fail=client(async()=>401,async()=>{attempts++;throw Error('expired');});
await assert.rejects(fail('A'));
await assert.rejects(fail('B'));
assert.equal(attempts,2);

const {order}=await read('14-2-api-that','order');
const keys=[];
await order(async key=>{
  keys.push(key);
  if(keys.length===1) throw Object.assign(Error(),{name:'TimeoutError'});
  return 200;
},'A7');
assert.deepEqual(keys,['A7','A7']);
await assert.rejects(order(async()=>{throw Error('offline');},'A7'));

const {submitOrder}=await read('moc-14','service');
const signal=new AbortController().signal;
assert.equal(await submitOrder({},false,signal),'Mất mạng');
let sends=0;
const api={send:async key=>{assert.equal(key,'A7');return ++sends===1?401:200;},refresh:async()=>{}};
assert.equal(await submitOrder(api,true,signal),'Đã đặt');
assert.equal(sends,2);
const controller=new AbortController();
const pending={send:async()=>401,refresh:async()=>controller.abort()};
assert.equal(await submitOrder(pending,true,controller.signal),'Đã hủy');
console.log('8 module · 8 tệp logic · các phép kiểm Node đạt');
