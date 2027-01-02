import {gocKim} from './net-kana.mjs'
import * as T from 'three'
import {xuong,bong,matTruoc} from './khoi.mjs'

const kem=0xfff2d9,go=0xd78d62,goDam=0xa45c48,vang=0xffb443,doCam=0xfc7064,
  ngoc=0x58caba,duong=0x4586b8,tim=0x947ce9,dam=0x404065,la=0x318c72
const mau=[doCam,vang,ngoc,duong,tim,kem]
export const doVat=['Đèn bàn','Chậu lá','Kệ sách','Thảm dệt','Cốc bút','Đồng hồ','Tranh núi',
  'Sổ tay','Máy nghe nhạc','Gối hoa','Lịch','Ống heo','Loa','Huy chương','Bình nước','Quả bóng',
  'Hộp thư','Chòm sao','Máy ảnh','Dây đèn']

export function phong({muc=1,soNgay=0,soBai=0,soCo=0,soViec=0,loiRa=false},gio){
  const nha=new T.Group(),dem=gio==='toi',chieu=gio==='chieu'
  nha.rotation.y=-.39
  const {hop,cau,que,day,tru,vong,sao,gop}=xuong(),s=xuong()
  const vach=dem?0x736ba2:chieu?0xffbea1:0xffdfc3
  const nen=dem?0x575789:chieu?0xe89786:0xb9a5df
  // Sàn có nẹp hai tầng, các thanh gỗ chạy suốt, hai tường nối góc.
  hop(0,-.167,0,3.28,.125,2.38,nen,.059)
  hop(0,-.09,0,3.32,.115,2.42,go,.05)
  for(let i=0;i<10;i++)hop(0,-.027,-1.071+i*.238,3.28,.054,.237,
    [0xf9ca95,0xfbd4a8,0xf5c59d][i%3],.009)
  hop(0,.89,-1.116,3.28,1.79,.14,vach,.065)
  hop(-1.565,.89,.068,.15,1.79,2.23,nen,.07)
  for(const y of [.07,1.77]){
    hop(0,y,-1.1,3.29,.11,.17,kem,.048)
    hop(-1.56,y,.07,.17,.11,2.24,kem,.048)
  }
  for(let i=0;i<13;i++)hop(-1.37+i*.24,.235,-1.032,.229,.42,.045,nen)
  hop(.06,.46,-1.01,3.1,.055,.09,kem)
  // Cửa ra lớp nằm trên lối giữa bàn và giá sách.
  if(loiRa){
    hop(.055,.71,-.939,1.01,1.42,.065,goDam,.03)
    hop(.055,.68,-.895,.90,1.36,.048,0x7371b5)
    hop(.055,.987,-.86,.68,.43,.026,kem)
    s.hop(.055,.987,-.839,.61,.36,.014,dem?0x52577e:0x98d9fb)
    cau(.398,.57,-.837,.047,.047,.047,vang)
  }
  // Cửa sổ nổi và các nguồn sáng giữ màu về đêm.
  const troi=dem?0x393974:chieu?0xff936f:0x84dcff
  hop(-.995,1.135,-1,.85,.96,.09,go,.044)
  hop(-.995,1.135,-.945,.8,.91,.079,kem,.038)
  s.hop(-.995,1.135,-.898,.683,.797,.021,troi,.01)
  s.cau(-1.115,1.323,-.871,.112,.112,.018,dem?0xfff0b0:0xffdd65)
  if(dem){
    s.cau(-1.072,1.35,-.851,.093,.093,.013,troi)
    for(const [x,y] of [[-.76,1.33],[-1.235,1.16],[-.91,1.46],[-.97,1.21]])s.sao(x,y,-.858,.026,kem)
  }
  for(const [x,y,r] of [[-.82,1.13,.13],[-1.19,1.01,.097]]){
    const c=dem?0x8982ca:0xfff8e2
    s.cau(x,y,-.853,r,.036,.024,c)
    s.cau(x-.018,y+.021,-.853,.054,.064,.025,c)
    s.cau(x+.043,y+.013,-.853,.042,.046,.024,c)
  }
  for(let i=0;i<3;i++)s.cau(-1.21+.212*i,.748,-.855,.128,.143+.05*(i%2),.028,dem?0x615998:0x66b9ac)
  hop(-.99,.681,-.91,.934,.072,.256,kem)
  hop(-.948,1.12,-.803,.035,.814,.041,kem)
  // Console permanente, surface libre à droite de la lampe.
  const table=new T.Box3(new T.Vector3(-1.43,0,-.65),new T.Vector3(-.647,.456,-.085))
  for(const x of [-1.346,-.73])for(const z of [-.55,-.18]){
    tru(x,.19,z,.046,.38,go,.032)
    tru(x,.039,z,.036,.075,goDam)
  }
  hop(-1.038,.332,-.36,.692,.148,.46,ngoc,.035)
  for(const x of [-1.205,-.87]){
    hop(x,.33,-.122,.316,.122,.036,0x94dfc4,.018)
    cau(x,.33,-.093,.033,.026,.024,vang)
  }
  hop(-1.038,.421,-.367,.784,.07,.564,kem,.033)
  // 1 • đèn có khớp
  tru(-1.255,.475,-.39,.125,.038,doCam)
  tru(-1.255,.504,-.39,.067,.02,goDam)
  que([-1.255,.51,-.39],[-1.32,.755,-.39],.024,doCam)
  que([-1.32,.755,-.39],[-1.13,.866,-.39],.024,doCam)
  for(const [x,y] of [[-1.32,.755],[-1.13,.866]])cau(x,y,-.39,.04,.04,.04,vang)
  tru(-1.101,.797,-.39,.071,.148,doCam,.134,.44)
  tru(-1.067,.73,-.39,.136,.025,vang,.14,.44)
  s.cau(-1.061,.72,-.39,.07,.064,.069,0xffefac)
  bong(nha,-1.05,-.37,1.03,.9,.28)
  if(muc>=2){
    const x=-1.193,z=.694,k=.32+.53*(1-Math.exp(-soNgay/24))
    tru(x,.145,z,.204,.29,0xf98265,.146)
    tru(x,.282,z,.219,.072,kem)
    tru(x,.319,z,.186,.012,goDam)
    for(let i=0;i<7;i++){
      const a=i*2.4,h=(.29+.056*i)*k,dx=Math.cos(a)*(.32-i*.036)*k,dz=.134*k*Math.sin(a)
      que([x,.32,z],[x+dx,.32+h,z+dz],.011,la)
      cau(x+dx,.32+h,z+dz,.096*k,.18*k,.052*k,[la,ngoc,0x9fd665][i%3],-dx*4)
      que([x+dx,.32+h,z+dz+.047*k],[x+dx*.72,.32+h-.085*k,z+dz+.042*k],.007,0xbddd87)
    }
    bong(nha,x,z,.7,.65,.37)
  }
  // Sổ có dấu trang cho việc hôm nay. Sách bài học luôn giữ vị trí riêng.
  const tongSach=soBai+soViec
  let soMoi
  if(muc>=3){
    hop(1.056,.51,-.946,.79,.99,.08,goDam)
    for(const x of [.69,1.42])hop(x,.508,-.724,.077,1.016,.456,go)
    for(const y of [.061,.387,.709,1.03])hop(1.055,y,-.715,.827,.067,.487,0xf7bd80)
    for(let i=0;i<Math.min(30,tongSach);i++){
      const x=.771+(i%10)*.063,y=.096+Math.floor(i/10)*.324,h=.161+(i*37%78)*.001
      hop(x,y+h/2,-.649,.059,h,.235,mau[(i*5+2)%6],.009)
      hop(x,y+h-.045,-.529,.049,.015,.008,kem)
      if(i>=soBai){
        hop(x,y+h-.015,-.52,.028,.062,.014,vang)
        soMoi=[x,y+h/2,-.52]
      }
    }
    bong(nha,1.05,-.66,1.06,.88,.31)
  }
  // Khi chưa có kệ hoặc kệ đã đầy, dùng sổ nhỏ trên bàn.
  const trenBan=muc<3?soViec:Math.max(0,soViec-Math.max(0,30-soBai))
  for(let i=0;i<Math.min(4,trenBan);i++){
    const y=.478+i*.044
    hop(-1.157,y,-.166,.204,.043,.146,mau[(trenBan+i)%6],.009)
    hop(-1.157,y,-.091,.18,.02,.008,kem)
    hop(-1.11,y,-.084,.026,.038,.008,vang)
    soMoi=[-1.157,y,-.084]
  }
  if(muc>=4){
    for(const [r,y,c] of [[.82,.0001,0x46887e],[.795,.0005,0x85d9bf],[.734,.0009,kem],[.72,.0013,0x86daca]])
      tru(.15,y-.002,.374,r,.004,c)
  }
  if(muc>=5){
    tru(-.81,.546,-.515,.077,.18,duong,.067)
    for(let i=-1;i<2;i++)tru(-.81+i*.039,.682,-.515,.013,.175,mau[i+1],.013,-i*.22)
  }
  const disque=(x,y,z,r,d,c)=>cau(x,y,z,r,r,d,c)
  const kim=[]
  if(muc>=6){
    disque(1.245,1.439,-1.003,.218,.05,doCam)
    disque(1.245,1.439,-.958,.186,.025,kem)
    for(let i=0;i<12;i++)disque(1.245+.151*Math.sin(i*.524),1.439+.151*Math.cos(i*.524),-.935,.011,.009,go)
    for(const len of [.09,.14]){
      const k=xuong()
      k.que([0,0,0],[0,len,0],len<.1?.013:.009,dam)
      const o=k.gop(nha,'Kim đồng hồ')
      o.position.set(1.245,1.44,-.922)
      kim.push(o)
    }
    disque(1.245,1.44,-.91,.022,.012,doCam)
  }
  if(muc>=7){
    hop(.68,1.391,-1.006,.427,.491,.075,kem,.03)
    hop(.68,1.391,-.961,.359,.424,.019,0x7dcada)
    disque(.75,1.469,-.94,.066,.012,vang)
    for(const [x,y,c] of [[.619,1.301,la],[.738,1.28,ngoc]])cau(x,y,-.931,.114,.087,.016,c)
    hop(.679,1.214,-.917,.364,.069,.018,duong)
  }
  if(muc>=8)for(let i=0;i<2;i++){
    hop(-.882,.48+.052*i,-.224,.28,.048,.208,i?tim:vang)
    hop(-.882,.48+.052*i,-.118,.25,.025,.01,kem)
  }
  if(muc>=9){
    hop(.879,1.154,-.67,.308,.181,.181,ngoc,.03)
    for(const x of [.799,.959])disque(x,1.147,-.578,.057,.017,dam)
    hop(.879,1.226,-.577,.135,.02,.02,kem)
  }
  if(muc>=10){
    for(let i=0;i<6;i++)cau(.998+.157*Math.sin(i*1.047),.099,.48+.157*Math.cos(i*1.047),.129,.099,.124,0xff988a)
    cau(.998,.153,.48,.146,.083,.146,vang)
  }
  if(muc>=11){
    hop(-1.448,1.221,.696,.06,.44,.555,kem)
    hop(-1.407,1.368,.696,.046,.096,.559,doCam)
    for(let i=0;i<15;i++)cau(-1.404,1.246-Math.floor(i/5)*.084,.88-i%5*.092,.01,.023,.023,i%4?duong:doCam)
  }
  if(muc>=12){
    cau(1.243,1.184,-.675,.124,.12,.115,0xff9694)
    for(const x of [1.18,1.306]){
      cau(x,1.28,-.681,.038,.047,.031,doCam)
      disque(x,1.2,-.575,.012,.012,dam)
    }
    cau(1.243,1.159,-.563,.052,.034,.023,doCam)
    hop(1.243,1.302,-.65,.069,.012,.012,dam)
  }
  if(muc>=13){
    hop(1.307,.21,-.214,.25,.42,.24,dam,.045)
    for(const y of [.13,.311]){
      disque(1.307,y,-.091,.082,.023,tim)
      disque(1.307,y,-.07,.048,.019,dam)
    }
  }
  if(muc>=14){
    const y=loiRa?1.563:1.292
    disque(-.315,y,-1.01,.137,.034,go)
    disque(-.315,y,-.975,.116,.024,vang)
    s.sao(-.315,y,-.94,.082,kem)
  }
  if(muc>=15){
    tru(-1.371,.202,.027,.069,.404,duong)
    tru(-1.371,.414,.027,.056,.052,vang)
    tru(-1.371,.261,.027,.07,.058,kem)
  }
  if(muc>=16){
    cau(1.451,.142,.891,.14,.14,.14,0xff874a)
    vong(1.451,.142,.891,.14,.008,kem)
    cau(1.451,.142,1.031,.024,.024,.009,kem)
  }
  if(muc>=17){
    hop(-1.414,.672,.053,.145,.195,.341,tim)
    hop(-1.331,.714,.053,.033,.036,.258,dam)
    hop(-1.325,.654,.053,.018,.031,.095,kem)
  }
  if(muc>=18)for(let i=0;i<5;i++)s.sao(-1.475,1.46-(i%2)*.146,-.741+i*.167,.052,0xffe8a3)
  if(muc>=19){
    hop(-1.305,.535,-.169,.193,.158,.128,dam)
    disque(-1.305,.535,-.09,.065,.024,kem)
    disque(-1.305,.535,-.068,.046,.015,duong)
  }
  if(muc>=20){
    const p=[]
    for(let i=0;i<=12;i++){
      const z=-.976+i*.168,y=1.683-.109*Math.sin(Math.PI*i/12)
      p.push([-1.46,y,z])
      s.cau(-1.46,y-.026,z,.032,.046,.032,i%2?0xffce72:kem)
    }
    day(p,.009,goDam)
  }
  const n=Math.min(7,soCo)
  if(n)day([[-.51,1.65,-.978],[-.09,1.574,-.978],[.397,1.677,-.978]],.009,goDam)
  for(let i=0;i<n;i++){
    const x=-.455+i*.129,y=1.636-.064*Math.sin(i*.51)
    que([x,y,-1.04],[x,y,-.97],.012,go)
    tru(x,y-.061,-.964,.059,.124,mau[i%5],.002)
  }
  const tinh=gop(nha,'Phòng')
  tinh.receiveShadow=true
  matTruoc(tinh)
  matTruoc(s.gop(nha,'Ánh cửa sổ',true))
  table.applyMatrix4(new T.Matrix4().makeRotationY(nha.rotation.y))
  // Điểm ngắm trong hệ toạ độ của phòng, cùng thứ tự với doVat.
  const vatMoi=[
    [-1.1,.78,-.39],[-1.19,.39,.69],[1.05,.52,-.55],[.48,.01,.65],[-.81,.6,-.51],
    [1.245,1.44,-.93],[.68,1.39,-.94],[-.88,.51,-.12],[.88,1.15,-.58],[1,.14,.48],
    [-1.41,1.22,.7],[1.24,1.18,-.56],[1.31,.21,-.09],[-.315,1.29,-.94],[-1.37,.22,.03],
    [1.45,.14,.9],[-1.33,.67,.05],[-1.47,1.4,-.4],[-1.3,.54,-.09],[-1.46,1.62,.04],
  ][muc-1]
  let giay
  function capNhat(gio,loi){
    if(kim.length){
      const {ngan,dai}=gocKim(gio)
      kim[0].rotation.z=ngan
      kim[1].rotation.z=dai
    }
    if(!loi)return
    if(!giay){
      const cv=document.createElement('canvas')
      cv.width=640;cv.height=432
      const map=new T.CanvasTexture(cv)
      map.colorSpace=T.SRGBColorSpace
      giay=new T.Mesh(new T.PlaneGeometry(.88,.594),new T.MeshBasicMaterial({map}))
      giay.position.set(.055,.945,-.812)
      nha.add(giay)
    }
    const map=giay.material.map,c=map.image.getContext('2d')
    c.fillStyle='#fff4cb';c.fillRect(0,0,640,432)
    c.textAlign='center'
    loi.forEach((line,i)=>{
      c.fillStyle=i===1?'#57398a':'#443448'
      c.font=i===1?'bold 80px sans-serif':'64px sans-serif'
      c.fillText(line,320,122+i*112,600)
    })
    map.needsUpdate=true
  }
  return {nha,table,vatMoi,soMoi,capNhat,get giay(){return giay}}
}
