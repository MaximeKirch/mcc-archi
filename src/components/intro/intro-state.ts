// Shared between the <head> script, the intro and the home page.
export const SEEN_KEY = "cuccasa-intro-seen";
export const FONT_URL = "/fonts/manrope-400-latin.woff2";

// On <html>. ON: the overlay shows (head script). LIVE: React drives it. LOCK: no scroll.
export const INTRO_ON = "intro-on";
export const INTRO_LIVE = "intro-live";
export const INTRO_LOCK = "intro-lock";

export const INTRO_REVEALED = "intro-revealed";

// Before first paint, once per page load (the router re-runs it on navigation).
// Decides if the intro plays; also skips it on click / Escape before hydration.
export const INTRO_HEAD_SCRIPT = `try{var d=document.documentElement;if(!window.__cuccasaIntro&&(window.__cuccasaIntro=1)&&location.pathname==='/'&&!sessionStorage.getItem('${SEEN_KEY}')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('${INTRO_ON}');var l=document.createElement('link');l.rel='preload';l.as='font';l.type='font/woff2';l.crossOrigin='';l.href='${FONT_URL}';document.head.appendChild(l);var s=function(e){if(d.classList.contains('${INTRO_LIVE}')||!d.classList.contains('${INTRO_ON}'))return;if(e.type==='keydown'?e.key!=='Escape':!(e.target.closest&&e.target.closest('.intro-overlay')))return;d.classList.remove('${INTRO_ON}');try{sessionStorage.setItem('${SEEN_KEY}','1')}catch(_){}};addEventListener('click',s,true);addEventListener('keydown',s,true);setTimeout(function(){if(!d.classList.contains('${INTRO_LIVE}'))d.classList.add('intro-revealed')},8000)}}catch(e){}`;

// Starts the page's entrance (styles.css).
export function revealPage() {
  document.documentElement.classList.add(INTRO_REVEALED);
}
