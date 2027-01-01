// Màu kính là RGB tuyến tính tại vị trí vừa dời mắt đi.
export const HO_SO={
  cuongmini:{
    ma:'cuongmini',ten:'CuongMini',glb:'/mascots/3d/cuongmini.glb',
    mauKinh:[.00518,.00699,.02519],giong:'../../tai-san/giong/',tuDo:['Balo','Quai']
  },
  lysi:{
    ma:'lysi',ten:'Lysi',glb:'/mascots/3d/lysi-du.glb',
    anh:'lysi.png',thach:true,giong:null,tuDo:[]
  },
  hunto:{
    ma:'hunto',ten:'Hunto',glb:'/mascots/3d/hunto-du.glb',
    anh:'hunto.png',bay:true,giong:null,tuDo:['Balo','Quai']
  },
  akili:{
    // Xe xích: mắt và hình ngực là tấm dán trong suốt, xích dựng theo quãng đường (mo-hinh.mjs).
    ma:'akili',ten:'Akili',glb:'/mascots/3d/akili-du.glb',
    anh:'akili.png',xich:true,giong:null,tuDo:[]
  },
  kodo:{
    anh:'kodo.png',
    ma:'kodo',ten:'Kodo',glb:'/mascots/3d/kodo-du.glb',
    mauKinh:[.0185,.01096,.05286],giong:null,tuDo:['Balo','Quai']
  }
}
export function hoSo(ma){
  return Object.hasOwn(HO_SO,ma)?HO_SO[ma]:HO_SO.cuongmini
}
export const banHienTai=hoSo(new URLSearchParams(globalThis.location?.search).get('ban'))
