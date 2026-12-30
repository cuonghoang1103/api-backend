import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

// Dùng bản React và trình dịch JSX đã có trong kho, không tải package.
const window = {};
const sandbox = {window,document:{readyState:'loading'},addEventListener(){},setTimeout,clearTimeout};
vm.runInNewContext(readFileSync('frontend/public/tai-lieu/ttg/react/react-hoc.js','utf8'),sandbox);
const {React,dichJSX} = window;

const runs = {
  '1-1':code=>code+'\nfirst.props.children+" and "+second.props.children',
  '1-2':code=>code+'\nview.props.children+" and "+original',
  '1-3':code=>code+'\nlinks[0].key+" and "+links[0].props.href',
  '1-4':code=>`const nodes=[];
    const render=node=>nodes.push(node.type(node.props));
    const screen={getAllByRole:()=>nodes.filter(node=>node.type==='h2').map(node=>({textContent:node.props.children}))};
    ${code}
    names.join(', ')`,
  '2-1':code=>`const updates=[];
    const useState=n=>[n,v=>updates.push(v)];
    ${code}
    adjust();
    updates.reduce((n,v)=>typeof v==='function'?v(n):v,stock)`,
  '2-2':code=>`const log=[];
    const outer=${code};
    const inner=outer.props.children;
    inner.props.onClick({preventDefault(){}});
    outer.props.onClick();
    log.join(', ')`,
  '2-3':code=>code+'\nbefore.bin.free+" and "+after.bin.free',
  '2-4':code=>`const queue=[];
    const useState=n=>[n,v=>queue.push(v)];
    ${code}
    add();
    queue.join(' and ')`,
  '2-5':code=>`const useState=n=>[n];
    ${code.replace("useState('')","useState('A')")}
    chosen+' and '+detail`,
  '3-1':code=>`${code}
    const first=Note({initial:'A'});
    const input={value:first.props.defaultValue};
    input.value='B';
    input.defaultValue=Note({initial:'C'}).props.defaultValue;
    input.value`,
  '3-2':code=>`${code}
    run().join(', ')`,
  '3-3':code=>`const useState=n=>[n,()=>{}];
    let calls=0;
    const request=()=>calls++;
    ${code}
    retryTwice();
    ['Zero','One','Two','Three','Four'][calls]`,
  '3-4':code=>`let seen=[], index=0;
    const save=()=>seen.push(index);
    ${code}
    for (const [isComposing,keyCode] of [[true,13],[false,229],[false,13]]) {
      index++;
      handle({key:'Enter',nativeEvent:{isComposing,keyCode}});
    }
    seen.join(', ')`
};

export function verifyFirst(slug,source) {
  const id=slug.slice(3,6);
  const question=source._review.first;
  const code=question.de.split('<code>')[1].split('</code>')[0]
    .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
  const js=dichJSX(runs[id](code));
  const value=vm.runInNewContext(js,{React},{timeout:500});
  const expected=question.luaChon[0].noiDung.split(' / ')[0];
  assert.equal(String(value),expected,slug);
}

// Kiểm phụ cho bài mở đầu một state. Dùng JSX thật và gọi handler trực tiếp.
// Không dựng DOM, không thay thế lượt chấm trên Chromium.
export function verifyWarmup(ex){
  const checks=ex.tests.kiem;
  const action=checks.find(c=>c.an).truoc[0];
  const run=files=>{
    const src=files['src/App.jsx'].replace(/^import React from .*\n/,'').replace('export default function','function');
    const js=dichJSX(src+'\nApp');
    let value;
    const mock={...React,useState(initial){
      if(value===undefined) value=initial;
      return [value,next=>{value=next;}];
    }};
    const App=vm.runInNewContext(js,{React:mock},{timeout:500});
    const [control,paragraph]=App().props.children;
    const input=control.type==='label'?control.props.children[1]:control;
    const first=paragraph.props.children;
    if(action.hanhDong==='nhap') input.props.onChange({target:{value:action.giaTri}});
    else input.props.onClick();
    const second=App().props.children[1].props.children;
    return first===checks[0].giaTri && second===checks[2].giaTri;
  };
  assert.ok(run(ex.loiGiai),ex.tieuDe.en+' · lời giải');
  assert.ok(!run(ex.khoiDau),ex.tieuDe.en+' · mã đầu');
  assert.ok(!run(ex._review.wrong),ex.tieuDe.en+' · bài sai');
}
