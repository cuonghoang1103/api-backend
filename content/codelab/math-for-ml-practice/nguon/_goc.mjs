import { doc, viet } from './_mml.mjs';

// Giữ khuôn chấm của cả khoá, chỉ rút ngắn thời gian và lời dẫn ở Mục 0.
export function doan(de) {
  const bai = doc({ ...de, phut: 2 });
  // Bỏ lệnh chạy máy tại nhà, giữ hướng dẫn cho tuple lồng nếu có.
  bai.yeuCau.pop();
  if (de.dap.every(x => !x.includes('.'))) bai.yeuCau.pop();
  return bai;
}

export function dien(de) {
  return viet({
    ...de, de: true, phut: 5,
    spec: ['Replace the pass line.¦Bạn thay dòng pass bằng phép tính còn thiếu.', ...de.spec],
  });
}

export function sua(de) {
  const bai = viet({ ...de, phut: 8 });
  // Giữ một ví dụ để thử tại nhà, các ca còn lại kiểm tra cách làm tổng quát.
  bai.viDu = bai.viDu.slice(0, 1);
  for (const ca of bai.tests.kiem.slice(1)) ca.an = true;
  return bai;
}
