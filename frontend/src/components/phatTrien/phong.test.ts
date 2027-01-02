import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {netLuc,kana,gocKim} from './goc3d/goc-cua-minh/net-kana.mjs'
import {viecBayGio} from './sinhHoat'
import type {MucLich,Viec} from './types'
test('Kana dùng đúng nét KanjiVG theo thứ tự, giữ chữ đủ hai giây',()=>{
  const goc=JSON.parse(readFileSync(new URL('../../../public/kanjivg/strokes.json',import.meta.url),'utf8'))
  for(const [i,k] of [...'あいうえおかきくけこ'].entries()){
    assert.deepEqual(kana[k as keyof typeof kana],goc[k])
    for(const t of [3,4.999])assert.deepEqual(netLuc(5*i+t),{kyTu:k,net:goc[k].map(()=>1)})
    const n=goc[k].length
    for(let j=0;j<n;j++)assert.equal(netLuc(i*5+(j+.5)*3/n).net.filter((x:number)=>x===1).length,j)
  }
})
test('Kim phút và kim giờ tính cả phút, qua trưa và nửa đêm',()=>{
  assert.deepEqual(gocKim('00:00'),gocKim('12:00'))
  assert.equal(gocKim('01:00').ngan,-Math.PI/6)
  assert.ok(Math.abs(gocKim('20:30').ngan+8.5*Math.PI/6)<1e-8)
  assert.ok(Math.abs(gocKim('20:30').dai+Math.PI)<1e-8)
})
test('Việc bây giờ bám mốc lớp và giờ ngủ riêng, giữ phiên tập trung',()=>{
  const ngay='2027-01-02',ds=[{ngay,loai:'LOP',batDau:'12:50',ketThuc:'15:10',trangThai:'CHUA'} as MucLich]
  const p={timezone:'UTC',gioNgu:'23:30',gioDay:'06:30',remindTo:'20:00',remindFrom:'08:00'}
  for(const [gio,ma] of [['12:19','VIEC'],['12:20','SAP'],['12:50','LOP'],['15:10','VIEC'],['20:30','VIEC'],['01:00','NGU']])
    assert.equal(viecBayGio({ngay,gio},ds,p).ma,ma)
  const tap={focusStartedAt:ngay+'T13:00Z',title:'Kana'} as Viec
  assert.equal(viecBayGio({ngay,gio:'13:01'},ds,{...p,tap}).ma,'VIEC')
})
test('Quay lại nhìn người xem trước khi giơ tay và khi dừng bước',async()=>{
  const {hanhTrinh}=await import('./goc3d/goc-cua-minh/sinh-hoat.mjs')
  const di=hanhTrinh()
  di('SOAN_CAP',0,false)
  const truoc=di('CHOI',1,false,true)
  for(const t of [1.31,2,3]){
    const o=di('CHOI',t,false,true)
    assert.equal(o.x,truoc.x)
    assert.equal(o.z,truoc.z)
    assert.ok(Math.cos(o.theta)>=Math.cos(Math.PI/15))
  }
  di('TIENG_ANH',4,false)
  assert.ok(Math.cos(di('TIENG_ANH',9,false).theta)>.99)
})

test('Giữa đêm vào thẳng giường, chỉ bước khi đồng hồ vừa chuyển sang giờ ngủ',async()=>{
  const {hanhTrinh}=await import('./goc3d/goc-cua-minh/sinh-hoat.mjs')
  const mo=hanhTrinh()
  const ngu=mo('NGU',0,false,false,'01:00')
  assert.equal(ngu.toi,1)
  assert.equal(ngu.di,null)
  const nhay=hanhTrinh()
  nhay('TIENG_NHAT',0,false,false,'08:30')
  assert.deepEqual(nhay('NGU',2,false,false,'01:00'),ngu)
  const di=hanhTrinh()
  di('CHUAN_BI_NGU',0,false,false,'23:29')
  assert.equal(di('NGU',1,false,false,'23:30').toi,0)
  assert.ok(di('NGU',2,false,false,'23:30').di!==null)
  assert.deepEqual(di('NGU',6,false,false,'23:30'),ngu)
})
test('Sau nửa đêm dùng lịch sáng nay thay cho lịch ngày mai',async()=>{
  const {sauGiacNgu}=await import('./sinhHoat')
  const p={timezone:'Asia/Ho_Chi_Minh',gioNgu:'23:30',gioDay:'06:30'}
  const nhat={batDau:'08:00',trangThai:'CHUA',tieuDe:'Kana'} as MucLich
  const anh={...nhat,batDau:'09:30',tieuDe:'English'}
  const lich=[{...nhat,batDau:'00:10'},nhat]
  assert.deepEqual(sauGiacNgu('01:00',p,lich,[anh]),{sangNay:true,muc:nhat})
  assert.deepEqual(sauGiacNgu('23:30',p,lich,[anh]),{sangNay:false,muc:anh})
})
