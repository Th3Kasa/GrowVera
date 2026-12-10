/**
 * Scroll reveal without a client bundle. Blocks marked data-reveal (components/motion/Reveal.tsx)
 * are visible in the HTML. This script, inlined in <head>, opts the page into motion only when
 * the visitor has not asked for reduced motion, then shows each block as it nears the viewport.
 * Printing shows everything. Without IntersectionObserver, or with reduced motion, nothing is ever hidden.
 */
const SCRIPT = `(function(){try{var d=document.documentElement;if(!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('gv-motion');var show=function(el){el.setAttribute('data-shown','')};var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});var scan=function(){document.querySelectorAll('[data-reveal]:not([data-shown])').forEach(function(el){io.observe(el)})};if(document.readyState!=='loading')scan();else document.addEventListener('DOMContentLoaded',scan);window.addEventListener('beforeprint',function(){document.querySelectorAll('[data-reveal]').forEach(show)})}catch(e){}})();`;

export default function MotionScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
