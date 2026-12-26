// Gộp 5 buổi quan sát đặt phòng thư viện qua 5 bước hành trình (VI).
const stages = [
  { id: 1, name: 'Khởi phát',      emotions: [1, 1, 1, 1, 1],    timesSec: [15, 20, 20, 25, 20],     stuck: 0, dropped: 0 },
  { id: 2, name: 'Tìm giờ trống',  emotions: [-2, -1, 0, -1, 0], timesSec: [95, 115, 130, 110, 145], stuck: 5, dropped: 1 },
  { id: 3, name: 'Nhập 4 mã SV',   emotions: [-2, -2, -1, -1],   timesSec: [80, 90, 100, 120],       stuck: 4, dropped: 2 },
  { id: 4, name: 'Xác nhận',       emotions: [-1, 0],            timesSec: [40, 50],                 stuck: 2, dropped: 0 },
  { id: 5, name: 'Nhận phòng',     emotions: [1, 1],             timesSec: [25, 35],                 stuck: 0, dropped: 0 },
];

const vi = (n, d = 1) => n.toFixed(d).replace('.', ',');

const median = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const totalUsers = 5;
let totalMedianSec = 0;
let totalDropped = 0;
let trough = null;

console.log('Bước               Đến bước  Cảm xúc TB   Trung vị    Khựng  Bỏ cuộc');
for (const st of stages) {
  const reached = st.emotions.length;
  const avg = st.emotions.reduce((a, b) => a + b, 0) / reached;
  const med = median(st.timesSec);
  totalMedianSec += med;
  totalDropped += st.dropped;
  if (!trough || avg < trough.avg) trough = { id: st.id, name: st.name, avg };
  const sign = avg > 0 ? '+' : '';
  console.log(
    `${st.id}. ${st.name.padEnd(14)}  ${(reached + '/5').padStart(8)}  ${(sign + vi(avg, 1)).padStart(10)}  ${(med + ' giây').padStart(9)}  ${(st.stuck + '/5').padStart(6)}  ${(st.dropped + '/5').padStart(7)}`
  );
}

const completed = totalUsers - totalDropped;
console.log('---');
console.log(`Đáy cảm xúc       : Bước ${trough.id} (${trough.name}) ở mức ${vi(trough.avg, 1)}`);
console.log(`Tổng thời gian TV : ${totalMedianSec} giây (${vi(totalMedianSec / 60, 1)} phút)`);
console.log(`Tỉ lệ hoàn tất    : ${completed}/${totalUsers} (${Math.round((completed / totalUsers) * 100)}%)`);
