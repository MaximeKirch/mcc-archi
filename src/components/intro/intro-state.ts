// Shared between the <head> script, the intro and the home page.
export const SEEN_KEY = "cuccasa-intro-seen";
export const FONT_URL = "/fonts/manrope-400-latin.woff2";

// On <html>. ON: the overlay shows (head script). LIVE: React drives it. LOCK: no scroll.
export const INTRO_ON = "intro-on";
export const INTRO_LIVE = "intro-live";
export const INTRO_LOCK = "intro-lock";

const REVEAL_EVENT = "cuccasa:intro-reveal";

// Before first paint, once per page load (the router re-runs it on navigation).
// Decides if the intro plays; also skips it on click / Escape before hydration.
export const INTRO_HEAD_SCRIPT = `try{var d=document.documentElement;if(!window.__cuccasaIntro&&(window.__cuccasaIntro=1)&&location.pathname==='/'&&!sessionStorage.getItem('${SEEN_KEY}')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('${INTRO_ON}');var l=document.createElement('link');l.rel='preload';l.as='font';l.type='font/woff2';l.crossOrigin='';l.href='${FONT_URL}';document.head.appendChild(l);var s=function(e){if(d.classList.contains('${INTRO_LIVE}')||!d.classList.contains('${INTRO_ON}'))return;if(e.type==='keydown'?e.key!=='Escape':!(e.target.closest&&e.target.closest('.intro-overlay')))return;d.classList.remove('${INTRO_ON}');try{sessionStorage.setItem('${SEEN_KEY}','1')}catch(_){}};addEventListener('click',s,true);addEventListener('keydown',s,true)}}catch(e){}`;

function introPending() {
  return document.documentElement.classList.contains(INTRO_ON);
}

// Runs `cb` once the page shows: now if no intro, else when the intro fades out.
export function onIntroReveal(cb: () => void): () => void {
  if (!introPending()) {
    cb();
    return () => {};
  }
  window.addEventListener(REVEAL_EVENT, cb, { once: true });
  return () => window.removeEventListener(REVEAL_EVENT, cb);
}

export function revealPage() {
  window.dispatchEvent(new Event(REVEAL_EVENT));
}
