// chay/2-kiem-cache-header-vi.mjs — Kiểm tra header Cache-Control cho Next.js đứng sau Cloudflare
function auditPolicy(label, routes) {
  console.log(label + ':');
  let issues = 0;
  for (const r of routes) {
    const cc = r.cacheControl.toLowerCase();
    let status = 'Đạt';
    let note = '';
    if (r.kind === 'html') {
      if (cc.includes('s-maxage') || (cc.includes('max-age=') && !cc.includes('max-age=0'))) {
        status = 'Trượt';
        note = 'HTML bị lưu ở CDN, dễ dính 404 chunk cũ sau deploy';
        issues++;
      } else {
        note = 'luôn kiểm lại với máy chủ, khớp container hiện tại';
      }
    } else if (r.kind === 'hashed') {
      if (cc.includes('immutable') && cc.includes('31536000')) {
        note = 'lưu an toàn 1 năm vì tên tệp đã gắn mã băm nội dung';
      } else {
        status = 'Cảnh báo';
        note = 'thiếu cache immutable 1 năm cho tệp có mã băm';
        issues++;
      }
    } else if (r.kind === 'api') {
      if (cc.includes('no-store')) {
        note = 'không lưu ở proxy lẫn trình duyệt';
      } else {
        status = 'Trượt';
        note = 'API động phải trả header no-store';
        issues++;
      }
    }
    console.log(`  ${r.path.padEnd(33)} ${status.padEnd(9)} ${note}`);
  }
  console.log(`  Tổng số lỗi tìm thấy: ${issues}`);
}

auditPolicy('Trước khi sửa (bật Cache Everything cho toàn tên miền)', [
  { path: '/checkout', kind: 'html', cacheControl: 'public, s-maxage=3600' },
  { path: '/_next/static/chunks/app-8f3c.js', kind: 'hashed', cacheControl: 'public, max-age=3600' },
  { path: '/api/health', kind: 'api', cacheControl: 'public, max-age=60' },
]);

auditPolicy('Sau khi sửa (tách chính sách: bỏ cache HTML và API, giữ immutable cho chunk có mã băm)', [
  { path: '/checkout', kind: 'html', cacheControl: 'private, no-cache, must-revalidate' },
  { path: '/_next/static/chunks/app-8f3c.js', kind: 'hashed', cacheControl: 'public, max-age=31536000, immutable' },
  { path: '/api/health', kind: 'api', cacheControl: 'no-store' },
]);
