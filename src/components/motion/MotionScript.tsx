/**
 * Scroll reveal without a client bundle. Blocks marked data-reveal (src/components/motion/Reveal.tsx)
 * are visible in the HTML. This script, inlined in <head>, opts the page into motion only when
 * the visitor has not asked for reduced motion, then shows each block as it nears the viewport.
 * Printing shows everything. Without IntersectionObserver, or with reduced motion, nothing is ever hidden.
 * The same script runs the character loops (src/components/motion/LoopVideo.tsx): it sets each loop's
 * src (WebM, or MP4 where WebM won't play) only when it nears the viewport, never adding child
 * nodes, so React hydration still matches the server HTML; plays the single most visible one, pauses the rest,
 * and never plays anything for reduced-motion visitors.
 */
const SCRIPT = `(function(){try{var d=document.documentElement;if(!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('gv-motion');var show=function(el){el.setAttribute('data-shown','')};var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});var scan=function(){document.querySelectorAll('[data-reveal]:not([data-shown])').forEach(function(el){io.observe(el)})};if(document.readyState!=='loading')scan();else document.addEventListener('DOMContentLoaded',scan);window.addEventListener('beforeprint',function(){document.querySelectorAll('[data-reveal]').forEach(show)});var vids=[];var webm=document.createElement('video').canPlayType('video/webm; codecs="vp9"');var load=function(v){if(v.src)return;v.muted=true;v.src=v.getAttribute(webm?'data-webm':'data-mp4')};var pick=function(){var best=null,br=0;if(!document.hidden)vids.forEach(function(o){if(o.r>br){br=o.r;best=o.v}});vids.forEach(function(o){if(o.v===best){load(o.v);var p=o.v.play();if(p&&p.catch)p.catch(function(){})}else if(!o.v.paused)o.v.pause()})};var vio=new IntersectionObserver(function(es){es.forEach(function(e){vids.forEach(function(o){if(o.v===e.target)o.r=e.isIntersecting?e.intersectionRatio:0})});pick()},{threshold:[0,0.2,0.4,0.6,0.8,1]});var vscan=function(){document.querySelectorAll('video[data-loop]').forEach(function(v){vids.push({v:v,r:0});vio.observe(v)})};if(document.readyState!=='loading')vscan();else document.addEventListener('DOMContentLoaded',vscan);document.addEventListener('visibilitychange',pick)}catch(e){}})();`;

export default function MotionScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
