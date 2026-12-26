// Tính mức đồng thuận nhóm từ buổi phân loại thẻ đóng giả lập gồm 5 lượt.
const cacLuot = [
  {
    'Danh mục khoá học': 'Khoá học',
    'Danh sách học viên': 'Con người',
    'Tải hoá đơn PDF': 'Thanh toán',
    'Đổi mật khẩu': 'Tài khoản',
    'Chứng chỉ khoá học': 'Khoá học',
    'Quyền nhóm': 'Con người',
    'Thông báo thanh toán': 'Thanh toán',
    'Tham số hệ thống': 'Tài khoản'
  },
  {
    'Danh mục khoá học': 'Khoá học',
    'Danh sách học viên': 'Con người',
    'Tải hoá đơn PDF': 'Thanh toán',
    'Đổi mật khẩu': 'Tài khoản',
    'Chứng chỉ khoá học': 'Khoá học',
    'Quyền nhóm': 'Con người',
    'Thông báo thanh toán': 'Tài khoản',
    'Tham số hệ thống': 'Con người'
  },
  {
    'Danh mục khoá học': 'Khoá học',
    'Danh sách học viên': 'Con người',
    'Tải hoá đơn PDF': 'Thanh toán',
    'Đổi mật khẩu': 'Tài khoản',
    'Chứng chỉ khoá học': 'Tài khoản',
    'Quyền nhóm': 'Con người',
    'Thông báo thanh toán': 'Thanh toán',
    'Tham số hệ thống': 'Thanh toán'
  },
  {
    'Danh mục khoá học': 'Khoá học',
    'Danh sách học viên': 'Con người',
    'Tải hoá đơn PDF': 'Thanh toán',
    'Đổi mật khẩu': 'Tài khoản',
    'Chứng chỉ khoá học': 'Khoá học',
    'Quyền nhóm': 'Tài khoản',
    'Thông báo thanh toán': 'Tài khoản',
    'Tham số hệ thống': 'Tài khoản'
  },
  {
    'Danh mục khoá học': 'Khoá học',
    'Danh sách học viên': 'Con người',
    'Tải hoá đơn PDF': 'Thanh toán',
    'Đổi mật khẩu': 'Tài khoản',
    'Chứng chỉ khoá học': 'Khoá học',
    'Quyền nhóm': 'Con người',
    'Thông báo thanh toán': 'Thanh toán',
    'Tham số hệ thống': 'Con người'
  }
];

const cacThe = Object.keys(cacLuot[0]);
const tongLuot = cacLuot.length;

for (const the of cacThe) {
  const dem = {};
  for (const luot of cacLuot) {
    const nhom = luot[the];
    dem[nhom] = (dem[nhom] || 0) + 1;
  }
  const xepHang = Object.entries(dem).sort((a, b) => b[1] - a[1]);
  const caoNhat = xepHang[0][1];
  const nhomTop = xepHang.filter(([, c]) => c === caoNhat).map(([g]) => g).join(' / ');
  const phanTram = Math.round((caoNhat / tongLuot) * 100);
  const ketLuan = phanTram >= 80 ? 'Rõ' : phanTram >= 60 ? 'Chia đôi (liên kết chéo)' : 'Viết lại nhãn';
  console.log(
    `${the.padEnd(20)} | ${nhomTop.padEnd(21)} | ${String(phanTram).padStart(3)}% (${caoNhat}/${tongLuot}) | ${ketLuan}`
  );
}
