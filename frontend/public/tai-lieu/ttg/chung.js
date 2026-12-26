/* Đổi ngôn ngữ (?lang=en|vi, nhớ lại) và vài hàm nhỏ dùng chung. Chữ trên trang viết hai bản: <span data-en>…</span><span data-vi>…</span>. */
(() => {
  const q = new URLSearchParams(location.search).get('lang'); let nho = null; try { nho = localStorage.getItem('uxui.lang'); } catch {}
  let lang = q === 'en' || q === 'vi' ? q : nho || (navigator.language.startsWith('vi') ? 'vi' : 'en');
  const nghe = new Set();
  const dat = (l) => { lang = l; document.documentElement.lang = l; try { localStorage.setItem('uxui.lang', l); } catch {} const h = document.querySelector('meta[name="tieu-de-' + l + '"]'); if (h) document.title = h.content; const b = document.querySelector('#doi-tieng'); if (b) b.textContent = l === 'vi' ? 'English' : 'Tiếng Việt'; nghe.forEach((f) => f(l)); };
  window.UX = { get lang() { return lang; }, t: (en, vi) => (lang === 'vi' ? vi : en), khiDoiTieng: (f) => { nghe.add(f); }, $: (s, g = document) => g.querySelector(s), $$: (s, g = document) => [...g.querySelectorAll(s)] };
  document.documentElement.lang = lang;
  addEventListener('DOMContentLoaded', () => { const b = document.querySelector('#doi-tieng'); if (b) b.addEventListener('click', () => dat(lang === 'vi' ? 'en' : 'vi')); dat(lang); });
})();
