import test from 'node:test'
import assert from 'node:assert/strict'
import { pickLang } from '../../lib/pickLang'
import { daXongNgay, gop, loiNhan, dich } from './tinh'
import type { Viec, GoiY } from './types'

test('Chọn đúng tên song ngữ trước khi ghép lời mừng',()=>{
  const title='Binary search|||Tìm kiếm nhị phân'
  for(const lang of ['en','vi'] as const){
    const name=pickLang(title,lang)
    assert.equal(name,lang==='vi'?'Tìm kiếm nhị phân':'Binary search')
    for(const status of ['LEN_MUC','XONG'] as const){
      const msg=loiNhan(status,dich(lang==='en'),'2027-01-01',1,name)
      assert.ok(msg.includes(name))
      assert.ok(!msg.includes('|||'))
    }
  }
  assert.equal(pickLang('|||Chỉ tiếng Việt','en'),'Chỉ tiếng Việt')
  assert.equal(pickLang('Untitled|||','vi'),'Untitled')
  assert.equal(pickLang('Tự đặt','en'),'Tự đặt')
})

test('Chỉ khép ngày có việc đã xong hết, ưu tiên phiên tập trung đang chạy',()=>{
  const vong={tong:2,xong:2}
  assert.ok(daXongNgay({vong,viecTiep:null}))
  assert.ok(!daXongNgay({vong:{tong:0,xong:0},viecTiep:null}))
  assert.ok(!daXongNgay({vong:{tong:2,xong:1},viecTiep:null}))
  assert.ok(!daXongNgay({vong,viecTiep:{viec:{focusStartedAt:'2027-01-01T01:00:00Z'}} as GoiY}))
})

test('Việc mới xong đứng đầu nhóm đã xong kể cả khi tải lại',()=>{
  const ds=[{id:1,done:true,completedAt:'2027-01-01T01:00:00.000Z'},
    {id:2,done:true,completedAt:null},{id:3,done:false},
    {id:4,done:true,completedAt:'2027-01-01T01:00:01.000Z'}] as Viec[]
  assert.deepEqual(gop(ds,null).map(v=>v.id),[3,4,1,2])
})
