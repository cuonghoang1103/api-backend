/**
 * _bia-voi.mjs — biểu tượng ở bìa tự né tiêu đề. Dùng chung cho mọi khuôn có bìa `.pg.bia .voi` (pg, ts, tst, api, auth, k8s, jgc, pro
 * và các khuôn dựng trên chúng). 23/12/2026: 43 bìa có tiêu đề dài bị biểu tượng che chữ (docs/bia-de-chu-2312.md).
 *
 * Không chạm chữ ⇒ giữ nguyên chỗ cũ (bìa đã dựng không đổi). Chạm ⇒ lên trên tiêu đề; vẫn chạm ⇒ thu nhỏ; vẫn chạm nữa thì
 * scripts/_do-bia.mjs báo đỏ lúc dựng.
 */
export const NE_VOI = `<style>.pg.bia .voi.cao{top:22px;right:70px}.pg.bia .voi.cao.nho{font-size:104px}</style>` +
  `<script>(function(){var v=document.currentScript.parentElement.querySelector('.voi');if(!v)return;` +
  `function cham(){var a=v.getBoundingClientRect(),r=document.createRange(),e=v.parentElement.querySelectorAll('h1,.phu,.nhan');` +
  `for(var i=0;i<e.length;i++){r.selectNodeContents(e[i]);var q=r.getClientRects();for(var j=0;j<q.length;j++)` +
  `if(q[j].width>3&&q[j].right+12>a.left&&q[j].left-12<a.right&&q[j].bottom>a.top+4&&q[j].top<a.bottom-4)return true}return false}` +
  `if(cham()){v.classList.add('cao');if(cham())v.classList.add('nho')}})()</script>`;
