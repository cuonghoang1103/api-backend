/**
 * Mermaid là một bản dùng chung cho cả trang: `initialize` của nơi này đè cấu hình của nơi kia, nên mọi lượt vẽ phải xếp hàng chung,
 * mỗi lượt tự đặt lại cấu hình của mình trước khi vẽ.
 */
let hang: Promise<unknown> = Promise.resolve();
export function xepHangVe<T>(viec: () => Promise<T>): Promise<T> {
  const r = hang.then(viec, viec);
  hang = r.catch(() => undefined);
  return r;
}
