// Bánh xích chạy thật cho three.js. Cùng công thức với xich.py.
// Mọi mắt xích và góc bánh là hàm của hai quãng đường sT, sP (mét, trong hệ của GLB).
// Hai dải dùng chung MỘT InstancedMesh mắt xích và MỘT InstancedMesh bánh: 2 lượt vẽ.
//
//   const xich = taoXich(THREE, gltf.scene)
//   xich.capNhat(sT, sP)            // gọi mỗi khung hình; thêm goT, goP khi xích đè qua gờ
//   const xe = taoXe(xich.thamSo)   // tuỳ chọn: lái bằng hai tốc độ, có nhịp phụ
//
// Hệ trục của gầm như trong Blender: X ngang, mặt nhìn về -Y, Z lên, đất ở z = 0.
// Dải T ở x < 0 (bên trái màn hình khi nhìn thẳng mặt), dải P ở x > 0.

// Độ cao mặt đất (so với hai bánh góc) tại y của gầm. go = [y gờ, cao, nửa rộng, a, b]:
// gờ hình cos² trừ đi mặt phẳng a + b·y mà thân đang tì lên.
export function goSong(y, go) {
  if (!go) return 0
  const u = (y - go[0])/go[2]
  const g = Math.abs(u) < 1 ? go[1]*Math.cos(Math.PI*u/2)**2 : 0
  return Math.max(0, g - go[3] - go[4]*y)
}

// Đường chốt quấn quanh các vòng tròn vong = [[y, z, r]] xếp ngược chiều kim đồng hồ khi nhìn
// từ +X (vòng đầu là bánh trước sát đất): tiếp tuyến ngoài rồi cung tròn. GLB vòng 1 chỉ có D, R.
export class Xich {
  constructor(t) {
    const vong = t.vong ?? [[-t.D/2, t.day + t.R, t.R], [t.D/2, t.day + t.R, t.R]]
    Object.assign(this, {vong, day: t.day, N: t.N, x: t.x})
    this.banh = t.banh.map(b => [b[0], b[1], b[2], b[3], b[4] ?? 0])
    const n = vong.length, huong = []
    for (let i = 0; i < n; i++) {
      const [y1, z1, r1] = vong[i], [y2, z2, r2] = vong[(i + 1) % n]
      const dy = y2 - y1, dz = z2 - z1, d = Math.hypot(dy, dz), k = (r1 - r2)/d, q = Math.sqrt(1 - k*k)
      huong.push([dy/d*k + dz/d*q, dz/d*k - dy/d*q])
    }
    this.doan = []
    for (let i = 0; i < n; i++) {
      const [y1, z1, r1] = vong[i], [y2, z2, r2] = vong[(i + 1) % n], [ny, nz] = huong[i], m = huong[(i + 1) % n]
      const a = [y1 + r1*ny, z1 + r1*nz], b = [y2 + r2*ny, z2 + r2*nz]
      this.doan.push([Math.hypot(b[0] - a[0], b[1] - a[1]), 0, a[0], a[1], b[0], b[1]])
      const a0 = Math.atan2(nz, ny)
      let quet = (Math.atan2(m[1], m[0]) - a0) % (2*Math.PI)
      if (quet < 0) quet += 2*Math.PI
      this.doan.push([r2*quet, 1, y2, z2, r2, a0])
    }
    this.L = this.doan.reduce((s, d) => s + d[0], 0)
    this.p = this.L/this.N
    this.dayXich = Math.min(...vong.map(v => v[1] - v[2]))
  }
  // Điểm [y, z] trên đường chốt. a tăng: nhánh dưới chạy về sau (+Y).
  diem(a, out = [0, 0], go = null) {
    a -= this.L*Math.floor(a/this.L)
    const ds = this.doan
    for (let i = 0; i < ds.length; i++) {
      const d = ds[i]
      if (a < d[0] || i === ds.length - 1) {
        if (d[1] === 0) { const t = a/d[0]; out[0] = d[2] + (d[4] - d[2])*t; out[1] = d[3] + (d[5] - d[3])*t }
        else { out[0] = d[2] + d[4]*Math.cos(d[5] + a/d[4]); out[1] = d[3] + d[4]*Math.sin(d[5] + a/d[4]) }
        break
      }
      a -= d[0]
    }
    // Xích nằm đè lên gờ: chốt không thể thấp hơn mặt gờ cộng bề dày mắt xích.
    if (go) out[1] = Math.max(out[1], this.dayXich + goSong(out[0], go))
    return out
  }
  // Ghi N bộ [y, z, góc quanh X] vào mảng phẳng. Mắt i nối chốt i với chốt i+1.
  mat(s, out = new Float64Array(3*this.N), go = null) {
    const a = [0, 0], b = [0, 0]
    this.diem(s, a, go)
    for (let i = 0; i < this.N; i++) {
      this.diem((i + 1)*this.p + s, b, go)
      out[3*i] = (a[0] + b[0])/2
      out[3*i + 1] = (a[1] + b[1])/2
      out[3*i + 2] = Math.atan2(b[1] - a[1], b[0] - a[0])
      a[0] = b[0]; a[1] = b[1]
    }
    return out
  }
  // Bánh lăn không trượt trên mặt trong của xích.
  gocBanh(s) { return this.banh.map(b => s/b[3]) }
  // Hai bánh góc (bán kính ngoài r + day) lăn qua gờ ở y0: trả [a, b] của mặt phẳng a + b·y mà thân tì lên.
  ti(y0, cao, rong) {
    const h = this.vong.slice(0, 2).map(([y, z, r]) => {
      const R = r + this.day
      let m = 0
      for (let i = -24; i < 25; i++) {
        const d = R*i/25
        m = Math.max(m, goSong(y + d, [y0, cao, rong, 0, 0]) - (R - Math.sqrt(R*R - d*d)))
      }
      return m
    })
    const yF = this.vong[0][0], yB = this.vong[1][0], b = (h[1] - h[0])/(yB - yF)
    return [h[0] - b*yF, b]
  }
  // Độ nâng của từng bánh đỡ khi gờ đi qua bên dưới (bánh góc không nhún).
  nhun(go) { return this.banh.map(b => b[4] ? goSong(b[0], go) : 0) }
}

// Cộng dồn hai quãng đường thành vị trí thân. Mặt nhìn theo (sin h, -cos h).
export function lai(tt, dT, dP, w) {
  const d = (dT + dP)/2, dh = (dT - dP)/(2*w), hm = tt.h + dh/2
  tt.x += d*Math.sin(hm)
  tt.y -= d*Math.cos(hm)
  tt.h += dh
  return tt
}

export function taoXich(T, moHinh) {
  let thamSo, gam, mauMat, mauBanh
  moHinh.traverse(o => {
    if (o.userData?.xich) thamSo = o.userData.xich
    if (o.name === 'Gam' && o.isBone) gam = o
    if (o.name === 'Xich_Mat') mauMat = o
    if (o.name === 'Xich_Banh') mauBanh = o
  })
  if (!thamSo || !gam || !mauMat || !mauBanh) throw Error('GLB không có bộ bánh xích')
  const xich = new Xich(thamSo)
  const luoi = o => o.isMesh ? o : o.children.find(c => c.isMesh)
  const mat = new T.InstancedMesh(luoi(mauMat).geometry, luoi(mauMat).material, 2*xich.N)
  const banh = new T.InstancedMesh(luoi(mauBanh).geometry, luoi(mauBanh).material, 2*xich.banh.length)
  mat.name = 'Xich_MatXich'
  banh.name = 'Xich_CacBanh'
  for (const o of [mat, banh]) {
    o.frustumCulled = false
    o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    gam.add(o)
  }
  mauMat.visible = mauBanh.visible = false
  // Khung của xương Gam trong hệ gầm.
  const [gx, gy, gz] = thamSo.gam
  const tam = new Float64Array(3*xich.N)
  const m = mat.instanceMatrix.array, b = banh.instanceMatrix.array
  const rBanh = thamSo.rBanh
  function dat(arr, i, x, y, z, goc, k) {
    // Xoay quanh X rồi tịnh tiến; k co giãn trong mặt phẳng YZ.
    const c = Math.cos(goc), s = Math.sin(goc), o = 16*i
    arr[o] = 1; arr[o + 1] = 0; arr[o + 2] = 0; arr[o + 3] = 0
    arr[o + 4] = 0; arr[o + 5] = c*k; arr[o + 6] = s*k; arr[o + 7] = 0
    arr[o + 8] = 0; arr[o + 9] = -s*k; arr[o + 10] = c*k; arr[o + 11] = 0
    arr[o + 12] = x - gx; arr[o + 13] = y - gy; arr[o + 14] = z - gz; arr[o + 15] = 1
  }
  // goT, goP (tuỳ chọn): gờ dưới từng dải, [y gờ, cao, nửa rộng, a, b] trong hệ gầm.
  function capNhat(sT, sP, goT = null, goP = null) {
    for (let ben = 0; ben < 2; ben++) {
      const s = ben ? sP : sT, x = xich.x[ben], go = ben ? goP : goT
      xich.mat(s, tam, go)
      for (let i = 0; i < xich.N; i++) dat(m, ben*xich.N + i, x, tam[3*i], tam[3*i + 1], tam[3*i + 2], 1)
      xich.banh.forEach((w, i) => dat(b, ben*xich.banh.length + i, x, w[0], w[1] + (w[4] ? goSong(w[0], go) : 0), s/w[3], w[2]/rBanh))
    }
    mat.instanceMatrix.needsUpdate = banh.instanceMatrix.needsUpdate = true
  }
  capNhat(0, 0)
  return {capNhat, xich, thamSo, gam, mat, banh}
}

// Xe lái bằng hai tốc độ (m/s). Giữ quãng đường mỗi bên, vị trí thân và nhịp phụ:
// khởi động thân ngả sau, phanh thì chúi, mũ nảy trễ, đầu ngó về phía sắp rẽ.
export function taoXe(thamSo) {
  const w = (thamSo.x[1] - thamSo.x[0])/2
  const tt = {x: 0, y: 0, h: 0, sT: 0, sP: 0, vT: 0, vP: 0,
    nga: 0, vNga: 0, mu: 0, vMu: 0, ngo: 0, lac: 0, vLac: 0}
  // Lò xo tắt dần: tần số f (Hz), độ tắt z.
  const loXo = (x, v, dich, f, z, dt) => {
    const k = (2*Math.PI*f)**2, c = 2*z*2*Math.PI*f
    v += (k*(dich - x) - c*v)*dt
    return [x + v*dt, v]
  }
  function buoc(dt, muonT, muonP, giaToc = 1.6) {
    for (let n = Math.max(1, Math.ceil(dt/.004)), i = 0, h = dt/n; i < n; i++) {
      const truoc = (tt.vT + tt.vP)/2
      for (const [k, muon] of [['vT', muonT], ['vP', muonP]]) {
        const d = muon - tt[k]
        tt[k] += Math.sign(d)*Math.min(Math.abs(d), giaToc*h)
      }
      const dT = tt.vT*h, dP = tt.vP*h
      tt.sT += dT; tt.sP += dP
      lai(tt, dT, dP, w)
      const a = ((tt.vT + tt.vP)/2 - truoc)/h
      // Tăng tốc về trước thì thân ngả ra sau (góc dương quanh X của gầm).
      ;[tt.nga, tt.vNga] = loXo(tt.nga, tt.vNga, .075*a, 2.3, .33, h)
      ;[tt.mu, tt.vMu] = loXo(tt.mu, tt.vMu, tt.nga*1.6, 3.4, .22, h)
      const re = (tt.vT - tt.vP)/(2*w)
      ;[tt.lac, tt.vLac] = loXo(tt.lac, tt.vLac, -.05*re, 2.6, .4, h)
      // Đầu ngó trước theo ý muốn lái, sớm hơn thân.
      const y = Math.max(-1, Math.min(1, (muonT - muonP)/(2*w)/1.6))
      tt.ngo += (y*.5 - tt.ngo)*Math.min(1, 9*h)
    }
    return tt
  }
  return {tt, buoc, w}
}
