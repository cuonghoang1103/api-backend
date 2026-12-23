const $ = (id) => document.getElementById(id);
const NGHI = 180000, NHIP = 60000;                                  // còn gõ trong 3 phút vừa rồi thì mỗi phút xin giữ thêm
const nho = new Map();                                             // chữ đang gõ của từng phiếu: rời đi rồi quay lại vẫn còn
let chamCuoi = 0, xinCuoi = 0, nhanh = 1;                         // nhanh: đồng hồ tập chạy nhanh gấp mấy lần
let hang = [], chon = 0, dang = null, boVi = null, tiengChuong = null, troLy = true;

async function goi(duong, than) {
  const r = await fetch(duong, { method: than ? 'POST' : 'GET', headers: { 'X-Nguoi': $('ai').value, 'Content-Type': 'application/json' }, body: than && JSON.stringify(than) });
  const o = await r.json();
  if (!r.ok) throw new Error(o.loi);
  return o;
}
/** Chữ của khách luôn vào bằng textContent. Đưa vào innerHTML là khách viết được mã chạy trên máy nhân viên. */
function the(ten, chu, lop) { const e = document.createElement(ten); e.textContent = chu; if (lop) e.className = lop; return e; }

function veHang() {
  $('hang').replaceChildren(...hang.map((p, i) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'option'); li.setAttribute('aria-selected', i === chon);
    li.append(the('small', `${p.luc} · ${p.khach}`, p.keu ? 'keu' : ''), the('div', p.loi_nhan.slice(0, 70)));
    if (p.ai_giu) li.append(the('small', `${p.ai_giu} đang trả lời`));
    li.onclick = () => { chon = i; mo(); };
    return li;
  }));
  $('hang').children[chon]?.scrollIntoView({ block: 'nearest' });
}
async function taiHang() {
  try {
    const o = await goi('/api/hang'), so = hang[chon]?.so;
    hang = o.phieu; troLy = o.tro_ly; nhanh = o.nhanh;
    chon = Math.max(0, hang.findIndex((p) => p.so === so));
    $('gio').textContent = o.gio.slice(11, 16) + ` · ${hang.length} phiếu chờ` + (troLy ? '' : ' · trợ lý đang TẮT, mọi người tự viết');
    $('tat').textContent = troLy ? 'Tắt trợ lý' : 'Bật trợ lý';
    veHang();
    if (tiengChuong && hang.some((p) => p.keu && !p.ai_giu)) keu();
  } catch (e) { $('bao').textContent = `Mất kết nối: ${e.message}`; }
}
function keu() { const o = tiengChuong.createOscillator(); o.frequency.value = 660; o.connect(tiengChuong.destination); o.start(); o.stop(tiengChuong.currentTime + 0.15); }

async function mo() {
  const p = hang[chon]; if (!p) return;
  if (dang) { nho.set(dang.so, $('cau').value); if (dang.so !== p.so) await goi('/api/tha', { so: dang.so }); }       // sang phiếu khác thì thả phiếu cũ
  try { dang = await goi('/api/mo', { so: p.so }); } catch (e) { $('bao').textContent = e.message; return; }
  boVi = null; $('bao').textContent = ''; $('trong').hidden = true; $('phieu').hidden = false;
  $('ai-hoi').textContent = `${dang.khach} · ${dang.luc.slice(11, 16)}`; $('loi-nhan').textContent = dang.loi_nhan;
  const st = dang.su_that, dong = st.loi ? [['Đơn', st.loi]] : [['Đơn', st.ma], ['Kho', st.kho], ['Hẹn giao', st.hen], ['Lượt quét cuối', st.quet_cuoi ? `${st.quet_cuoi}, ${st.luc_quet.slice(0, 16)} (${dang.gio_truoc} giờ trước)` : 'chưa có']];
  $('su-that').replaceChildren(...dong.flatMap(([k, v]) => [the('dt', k), the('dd', v)]));
  if (st.quet_cuoi && !st.con_moi) $('su-that').lastChild.append(the('span', '  ĐÃ CŨ, quá 24 giờ', 'cu'));
  $('cau').value = nho.get(dang.so) ?? dang.nhap ?? ''; chamCuoi = Date.now(); $('nguon').textContent = dang.nhap ? '(trợ lý soạn, bạn chịu trách nhiệm)' : '(chưa có nháp, bạn tự viết)';
  $('luu-y').textContent = dang.luu_y.join(' · '); $('da-goi').checked = $('chac').checked = false; $('cau').focus();
}
async function gui() {
  if (!dang) return;
  try { await goi('/api/gui', { so: dang.so, cau: $('cau').value, da_goi: $('da-goi').checked, chac: $('chac').checked, bo_vi: boVi }); } catch (e) { $('bao').textContent = e.message; return; }
  nho.delete(dang.so); dong(); await taiHang();
}
function dong() { dang = null; $('phieu').hidden = true; $('trong').hidden = false; $('bao').textContent = ''; document.activeElement?.blur(); }
async function tha() { if (dang) nho.set(dang.so, $('cau').value); if (dang) await goi('/api/tha', { so: dang.so }); dong(); taiHang(); }
function tuViet(n) { boVi = n; $('cau').value = ''; $('nguon').textContent = '(bạn tự viết)'; $('luu-y').textContent = ''; $('cau').focus(); }

document.addEventListener('keydown', (e) => {
  if (e.isComposing) return;                                       // đang gõ dấu tiếng Việt
  if (dang) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); gui(); }
    else if (e.key === 'Escape') tha();
    else if (e.altKey && /^Digit[1-4]$/.test(e.code)) { e.preventDefault(); tuViet(Number(e.code[5])); }
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); chon = Math.min(hang.length - 1, Math.max(0, chon + (e.key === 'ArrowDown' ? 1 : -1))); veHang(); }
  else if (e.key === 'Enter' && document.activeElement === document.body) mo();
});
$('gui').onclick = gui; $('tha').onclick = tha; $('viet').onclick = () => tuViet(4);
$('ai').onchange = () => { dong(); taiHang(); $('ai').blur(); };
$('chuong').onclick = () => { tiengChuong = new AudioContext(); $('chuong').textContent = 'Chuông đang bật'; $('chuong').blur(); };      // trình duyệt chỉ cho phát tiếng sau khi có người bấm
$('tat').onclick = async () => { try { await goi('/api/cong-tac', { bat: !troLy, vi_sao: 'bấm trên trang' }); } catch (e) { $('bao').textContent = e.message; } $('tat').blur(); taiHang(); };
document.addEventListener('input', () => { chamCuoi = Date.now(); });
setInterval(() => {
  const gio = Date.now();
  if (!dang || gio - chamCuoi > NGHI / nhanh || gio - xinCuoi < NHIP / nhanh) return;
  xinCuoi = gio; goi('/api/giu-them', { so: dang.so }).catch((e) => { $('bao').textContent = e.message; });
}, 500);
setInterval(taiHang, 5000); taiHang();
