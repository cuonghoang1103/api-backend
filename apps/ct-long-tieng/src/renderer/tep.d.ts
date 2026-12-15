/** Tệp nhị phân nhập dạng URL (vite ). */
declare module '*.ttf?url' {
  const url: string;
  export default url;
}

/** J5 — script AudioWorklet đóng gói riêng (Vite `?worker&url`): giá trị là URL của tệp đã dựng. */
declare module '*?worker&url' {
  const url: string;
  export default url;
}
