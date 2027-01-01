const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const hai = fn => [fn(0), fn(1)];
export const h = (en, vi) => [en, vi].map(s => `<h3>${s}</h3>`);
export const p = (en, vi) => [en, vi].map(s => `<p>${s}</p>`);
export const loi = (en, vi) => hai(i =>
  `<div class="callout warn"><p><strong>${i ? 'Lỗi hay gặp' : 'Common mistake'}</strong> ${[en, vi][i]}</p></div>`);

export function bang(dau, ...dong) {
  const hang = (cells, tag, i) => '<tr>' + cells.map(cell =>
    `<${tag}>${Array.isArray(cell) ? cell[i] : cell}</${tag}>`).join('') + '</tr>';
  return hai(i => `<table><thead>${hang(dau, 'th', i)}</thead><tbody>
${dong.map(row => hang(row, 'td', i)).join('\n')}
</tbody></table>`);
}

export function link(khoa, slug, en, vi) {
  return [en, vi].map(s => `<a href="/courses/${khoa}/learn?lessonSlug=${slug}">${esc(s)}</a>`);
}

export function chay(ten, code, output) {
  const loai = ten.endsWith('.java') ? 'java' : 'js';
  const lenh = loai === 'java' ? 'java' : 'node';
  const html = `<p><code>${lenh} ${ten}</code></p>
<pre><code class="language-${loai}">${esc(code)}</code></pre>
<div class="out">${esc(output)}</div>`;
  return [html, html];
}

export function spring(code) {
  return hai(i => `<p>${i ? 'Minh hoạ Spring Boot, chưa chạy trong bài này.' : 'Spring Boot sketch, not run in this lesson.'}</p>
<pre><code class="language-java">${esc(code)}</code></pre>`);
}

// SVG trong img để qua bộ lọc HTML của trang học, như hinhToan.
const nhan = (s, i) => Array.isArray(s) ? s[i] : s;
const xanh = '#08675f', doLoi = '#a02c24', muc = '#152f48';
const chu = (x, y, s, dam = false, mau = muc) =>
  `<text x="${x}" y="${y}" fill="${mau}" font-weight="${dam ? 700 : 400}">${esc(s)}</text>`;
const nen = (x, y, w, h, color) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
const net = (x, y, u, v, mau, dut = false) =>
  `<path d="M${x} ${y}L${u} ${v}" stroke="${mau}" stroke-width="2" ${dut ? 'stroke-dasharray="5 4"' : ''}/>`;
function mui(x, y, u, v, mau = xanh, dut = false) {
  const a = Math.atan2(v - y, u - x);
  const dau = [a - 0.55, a + 0.55].map(t => [u - 9 * Math.cos(t), v - 9 * Math.sin(t)]);
  return net(x, y, u, v, mau, dut) + dau.map(([m, n]) => net(m, n, u, v, mau)).join('');
}

function hinh(kieu, caption, height, ve) {
  return hai(i => {
    const { body, alt } = ve(i);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="${height}" viewBox="0 0 360 ${height}" font-family="Arial,sans-serif" font-size="16" text-anchor="middle">${nen(0, 0, 360, height, '#f8fbff')}${body}</svg>`;
    return `<p style="text-align:center"><img class="hinh-toan" data-kieu="${kieu}" style="width:100%;max-width:360px;margin:0 auto" src="data:image/svg+xml,${encodeURIComponent(svg)}" alt="${esc(alt)}"><br>${caption[i]}</p>`;
  });
}

// Dùng câu chú thích của bộ vẽ làm câu dẫn ngay trước hình.
export function dan(ve, en, vi, ...args) {
  const captions = [en, vi];
  return ve(captions, ...args).map((html, i) =>
    `<div class="hinh-bo-sung"><p>${captions[i]}</p>${html.replace(`<br>${captions[i]}</p>`, '</p>')}</div>`);
}

// Mỗi dòng là [giờ, cột gửi, cột nhận, nhãn, trạng thái]. Cột trùng nhau là ghi tại chỗ.
export function lan(caption, ben, ...buoc) {
  const height = 46 + 62 * buoc.length;
  const w = 360 / ben.length;
  const x = k => w * (k + 0.5);
  return hinh('lan', caption, height, i => {
    const ten = ben.map(s => nhan(s, i));
    const alt = [];
    let body = ten.map((s, k) => {
      const stop = buoc.findIndex(b => b[1] === k && b[4] === 'stop');
      const end = stop < 0 ? height : 92 + stop * 62;
      return nen(k * w, 0, w - 1, 38, '#d9edf1') + chu(x(k), 25, s, true)
        + nen(k * w, end, w - 1, height - end, '#dfe4e9')
        + net(x(k), 38, x(k), end, '#92a9b9', true);
    }).join('');
    buoc.forEach(([time, a, b, label, state], n) => {
      const y = 67 + 62 * n;
      const s = nhan(label, i);
      const lost = state === 'lost';
      const error = lost || state === 'stop';
      const color = error ? doLoi : xanh;
      const cx = (x(a) + x(b)) / 2;
      if (a === b) body += nen(cx - w / 2 + 2, y - 24, w - 4, 43, '#f8fbff');
      if (Math.abs(a - b) === 2) body += nen(cx - w / 2, y - 24, w, 43, '#f8fbff');
      body += chu(cx, y - 8, time, true, color) + chu(cx, y + 13, s, false, color);
      if (a === b) {
        body += nen(x(a) - 5, y + 20, 10, 10, color);
      } else {
        const end = lost ? x(b) - Math.sign(b - a) * 16 : x(b);
        body += mui(x(a), y + 25, end, y + 25, color, lost);
        if (lost) body += chu(end + Math.sign(b - a) * 8, y + 30, '✕', true, color);
      }
      alt.push([time, ten[a], a === b ? '' : (lost ? '✕' : '→') + ' ' + ten[b], s].join(' '));
    });
    return { body, alt: alt.join('. ') };
  });
}

// Mỗi ảnh chụp có tên bảng, hàng tiêu đề và các dòng dữ liệu. Đánh dấu ô đổi theo cột.
export function duLieu(caption, table, columns, ...frames) {
  const widths = columns.length === 2 ? [146, 214] : columns.map(() => 360 / columns.length);
  const height = frames.reduce((sum, [, rows]) => sum + 77 + 34 * Math.max(rows.length, 1), 0);
  return hinh('bang', caption, height, i => {
    const alt = [];
    let y = 0, body = '';
    frames.forEach(([when, rows], n) => {
      const name = nhan(when, i) + ' · ' + table;
      body += chu(180, y + 23, name, true);
      y += 33;
      const data = rows.length ? rows : [[i ? 'Trống' : 'Empty']];
      [columns, ...data].forEach((row, r) => {
        const full = row.length === 1;
        let x = 0;
        row.forEach((value, c) => {
          const width = full ? 360 : widths[c];
          const previous = n > 0 ? frames[n - 1][1][r - 1]?.[c] : undefined;
          const changed = n > 0 && r > 0 && nhan(previous, i) !== nhan(value, i);
          const bg = !r ? '#d9edf1' : changed ? '#c4f1dc' : '#eef3f8';
          body += nen(x, y, width - 1, 33, bg);
          body += chu(x + width / 2, y + 22, nhan(value, i), changed || !r, changed ? xanh : muc);
          x += width;
        });
        y += 34;
      });
      alt.push(name + '. ' + [columns, ...data].map(row => row.map(s => nhan(s, i)).join(', ')).join('. '));
      y += 10;
    });
    return { body, alt: alt.join('. ') };
  });
}

// Hai đường đi song song để so sánh cùng một đầu vào.
export function doiChieu(caption, heads, ...rows) {
  return hinh('doi-chieu', caption, 58 + 64 * rows.length, i => {
    const alt = [];
    let body = '';
    heads.forEach((head, k) => {
      const x = 90 + 180 * k;
      const color = k ? xanh : '#76521b';
      const values = [head, ...rows.map(r => r[k])].map(s => nhan(s, i));
      alt.push(values.join(' → '));
      body += nen(x - 90, 0, 179, 42, k ? '#d2eee9' : '#ffefd0') + chu(x, 27, values[0], true, color);
      values.slice(1).forEach((s, n) => {
        const y = 68 + n * 64;
        body += chu(x, y, s, n === rows.length - 1, color);
        if (n < rows.length - 1) {
          const lost = values[n + 2].endsWith('✕');
          body += mui(x, y + 9, x, y + 40, lost ? doLoi : color, lost);
        }
      });
    });
    return { body, alt: alt.join('. ') };
  });
}

export function saga(caption) {
  return hinh('saga', caption, 346, i => {
    const labels = i
      ? ['Còn quay lại được', 'Giữ 150.000 đ', 'Hỏi kho', 'Kho từ chối', 'Nhả 150.000 đ', 'Bước chốt · Kho xác nhận', 'Chỉ đi tiếp', 'Lưu xác nhận', 'Thử lại nếu lỗi']
      : ['Can still reverse', 'Hold 150,000 VND', 'Ask stock', 'Stock refuses', 'Release hold', 'Pivot · Stock confirms', 'Continue only', 'Save confirmation', 'Retry on failure'];
    let body = nen(0, 0, 360, 184, '#e8f6f3') + nen(0, 211, 360, 135, '#e5effb');
    body += chu(180, 26, labels[0], true) + chu(88, 67, labels[1], true) + chu(88, 133, labels[2]);
    body += mui(88, 76, 88, 111) + mui(88, 143, 88, 179);
    body += chu(270, 133, labels[3], false, doLoi) + chu(270, 67, labels[4], true, doLoi);
    body += mui(146, 127, 205, 127, doLoi) + mui(270, 111, 270, 76, doLoi);
    body += nen(0, 184, 360, 36, '#16445e') + chu(180, 208, labels[5], true, '#ffffff');
    body += chu(180, 246, labels[6], true) + mui(180, 255, 180, 277);
    body += chu(180, 300, labels[7], true) + chu(180, 326, labels[8]);
    return { body, alt: labels.slice(0, 3).join(' → ') + '. ' + labels.slice(3, 5).join(' → ') + '. ' + labels.slice(5).join(' → ') };
  });
}

// Ranh giới bao lấy các thành phần cùng chủ sở hữu. Mỗi tầng có tối đa 3 nút.
export function banDo(caption, ...layers) {
  const height = 100 * layers.length - 18;
  return hinh('ban-do', caption, height, i => {
    let body = '', alt = [];
    layers.forEach(([owner, nodes], n) => {
      const y = n * 100, w = 348 / nodes.length;
      const label = nhan(owner, i);
      const names = nodes.map(s => nhan(s, i));
      const color = n % 2 ? '#d8eef1' : '#e1ebfa';
      body += nen(5, y + 2, 350, 78, color) + chu(180, y + 25, label, true);
      names.forEach((name, k) => {
        body += nen(9 + w*k, y + 36, w - 6, 38, '#ffffff') + chu(6 + w*(k + 0.5), y + 60, name);
      });
      if (n < layers.length - 1) body += mui(180, y + 80, 180, y + 99);
      alt.push(label + ' (' + names.join(', ') + ')');
    });
    return { body, alt: alt.join(' → ') };
  });
}

export function maTran(caption, columns, rows, cells, marks = []) {
  return hinh('ma-tran', caption, 58 + rows.length * 65, i => {
    let body = '', alt = [];
    columns.forEach((c, k) => {
      body += nen(120 + k*120, 0, 119, 50, '#d9edf1') + chu(180 + k*120, 31, nhan(c, i), true);
    });
    rows.forEach((r, j) => {
      const y = 51 + j*65;
      body += nen(0, y, 119, 64, '#d9edf1') + chu(60, y + 38, nhan(r, i), true);
      cells[j].forEach((c, k) => {
        const s = nhan(c, i);
        const marked = marks.some(([row, col]) => row === j && col === k);
        body += nen(120 + k*120, y, 119, 64, marked ? '#dff5ec' : '#f4f7fb')
          + chu(180 + k*120, y + 38, s, marked, marked ? xanh : muc);
        alt.push([nhan(r, i), nhan(columns[k], i), s].join(' · '));
      });
    });
    return { body, alt: alt.join('. ') };
  });
}

export function cay(caption, ...branches) {
  return hinh('cay', caption, 56 + 90 * branches.length, i => {
    const root = i ? 'Tiện ích' : 'Utility';
    let body = nen(5, 4, 120, 38, '#d9edf1') + chu(65, 29, root, true);
    body += net(22, 42, 22, 92 + 90*(branches.length - 1), xanh);
    const alt = [root];
    branches.forEach(([name, goal, rank], j) => {
      const y = 56 + j*90;
      body += net(22, y + 36, 46, y + 36, xanh) + nen(46, y, 306, 73, '#e6f4ef');
      body += chu(199, y + 24, nhan(name,i), true, xanh) + chu(199, y + 51, nhan(goal,i));
      body += nen(285, y + 4, 64, 27, '#ffffff') + chu(317, y + 23, rank, true);
      alt.push([nhan(name,i), nhan(goal,i), rank].join(' · '));
    });
    return { body, alt: alt.join('. ') };
  });
}

export function thang(caption, ...rows) {
  return hinh('thang', caption, rows.length * 66 + 6, i => {
    const alt = [];
    const body = rows.map(([label, value, width], j) => {
      const y = j*66;
      const s = nhan(label,i), v = nhan(value,i);
      alt.push(s + ' ' + v);
      return chu(90, y + 24, s, true) + chu(278, y + 24, v, true, xanh)
        + nen(10, y + 34, 340, 17, '#e5ebf1') + nen(10, y + 34, width, 17, xanh);
    }).join('');
    return { body, alt: alt.join('. ') };
  });
}

// Mẫu để chép vào biên bản của nhóm.
export function mauDien(fields) {
  return hai(i => '<div class="mau-dien">' + fields.map(field =>
    `<p><strong>${esc(field[i])}</strong><br><span>…</span></p>`).join('') + '</div>');
}

export function doiThoai(...lines) {
  return hai(i => '<blockquote>' + lines.map(([name, en, vi]) =>
    `<p><strong>${esc(name)}</strong> “${esc(i ? vi : en)}”</p>`).join('') + '</blockquote>');
}

export function bai({ lead, noiDung, phut, viec, goiY, tuKiem, phongVan, tu, tomTat, lien, nop, cham }) {
  return (lesson, next) => {
    const tiep = next && link('software-architecture', next.slug, ...next.title.split('|||'));
    const content = hai(i => {
      const khoi = ds => ds.map(d => d[i]).join('\n');
      const hoi = ds => ds.map(([q, a]) =>
        `<details><summary>${q[i]}</summary><p>${a[i]}</p></details>`).join('\n');
      const lietKe = ds => ds.map(d => `<li>${d[i]}</li>`).join('\n');
      const duAn = nop ? `<h3>${i ? 'Việc cần nộp' : 'What to submit'}</h3>
<ul>${lietKe(nop)}</ul>
<h3>${i ? 'Cách tự chấm' : 'Self-assessment'}</h3>
<p>${i ? 'Đánh dấu Đạt, Cần sửa hoặc Chưa có bằng chứng cho từng tiêu chí. Ghi vị trí minh chứng và việc cần làm tiếp bên cạnh từng dòng.' : 'Mark each criterion as met, needs work or missing evidence. Note where to find the evidence and what to do next.'}</p>
<ul>${lietKe(cham)}</ul>` : '';
      return `<div class="ml-${i ? 'vi' : 'en'}">
<h2>${lesson.title.split('|||')[i]}</h2>
<p class="lead">${lead[i]}</p>
${khoi(noiDung)}
${duAn}
<h3>${i ? 'Tự làm' : 'Try it'} · ${phut} ${i ? 'phút' : 'minutes'}</h3>
<ol>${lietKe(viec)}</ol>
<details><summary>${i ? 'Gợi ý' : 'Hint'}</summary><p>${goiY[i]}</p></details>
<h3>${i ? 'Tự kiểm tra' : 'Check your understanding'}</h3>
${hoi(tuKiem)}
<h3>${i ? 'Phỏng vấn' : 'Interview practice'}</h3>
${hoi(phongVan)}
<h3>${i ? 'Thuật ngữ' : 'Key terms'}</h3>
${bang([['Term', 'Thuật ngữ'], nop ? ['In the library example', 'Trong ví dụ thư viện'] : ['In LabFlow', 'Trong LabFlow']], ...tu)[i]}
<h3>${i ? 'Tóm tắt' : 'Recap'}</h3>
<ul>${lietKe(tomTat)}</ul>
<p><strong>${i ? 'Đọc thêm' : 'Further reading'}</strong> ${lien.map(l => l[i]).join(' · ')}</p>
<p><strong>${i ? 'Bài kế tiếp' : 'Up next'}</strong> ${tiep ? tiep[i] : (i ? 'Hết khoá' : 'Course complete')}</p>
</div>`;
    });
    return { ...lesson, content: content.join('\n') };
  };
}
