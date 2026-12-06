/** CT Design v1 switch. Site-wide default comes from NEXT_PUBLIC_UI_V2 at build time ('0' = off, anything else = on).
 *  Per browser: ?ui=v1 / ?ui=v2 in the URL (remembered in localStorage 'ui-v2'), or localStorage.setItem('ui-v2','0'|'1'). */
export const UI_V2_DEFAULT = process.env.NEXT_PUBLIC_UI_V2 !== '0';
export const UI_V2_BOOT_SCRIPT = `try{var u=document.documentElement,m=location.search.match(/[?&]ui=(v1|v2)(?:&|$)/);if(m)localStorage.setItem('ui-v2',m[1]==='v2'?'1':'0');var k=localStorage.getItem('ui-v2');if(k==='1'||(k!=='0'&&${UI_V2_DEFAULT ? 'true' : 'false'}))u.classList.add('ui-v2')}catch(e){${UI_V2_DEFAULT ? "document.documentElement.classList.add('ui-v2')" : ''}}`;
