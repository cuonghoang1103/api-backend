import test from 'node:test'
import assert from 'node:assert/strict'
import {tachViec} from './tachViec'
import {noi} from './loiBan'
import {dich} from './tinh'
const doc=(s:string)=>tachViec(s,'2026-12-31')
test('Tách lịch tự nhiên qua năm mới và giờ 12/24',()=>{
  assert.deepEqual(doc('mai 8h tối học kana 30 phút'),{ngay:'2027-01-01',gio:'20:00',title:'học kana',phut:'30'})
  assert.deepEqual(doc('hôm nay 8h đọc sách 30p'),{ngay:'2026-12-31',gio:'08:00',title:'đọc sách',phut:'30'})
  assert.deepEqual(doc('mốt viết code 20:30 1 tiếng'),{ngay:'2027-01-02',gio:'20:30',title:'viết code',phut:'60'})
  assert.equal(doc('thứ 2 9h đi học').ngay,'2027-01-04')
  assert.equal(doc('CN tập đàn').ngay,'2027-01-03')
  assert.equal(doc('tomorrow at 8 pm read 20 min').gio,'20:00')
})
test('Không tự điền giờ, ngày hoặc thời lượng mơ hồ',()=>{
  assert.equal(doc('mai hoặc mốt 25:75').ngay,'')
  assert.equal(doc('8h hoặc 9h').gio,'')
  assert.equal(doc('bài 2.1 30p 20p').phut,'')
  assert.equal(doc('học 8 bài').gio,'')
})
test('Mỗi nhóm có chín câu khác nhau trong cả hai ngôn ngữ',()=>{
 for(const en of [true,false])for(const k of ['sang','lop','viec','hoc','choi','nghi','xong'] as const){
  const ds:string[]=[]
  while(ds.length<9)ds.push(noi(k,dich(en),'A $&',ds))
  assert.ok(ds.every(Boolean))
  assert.equal(new Set(ds).size,9)
 }
})
