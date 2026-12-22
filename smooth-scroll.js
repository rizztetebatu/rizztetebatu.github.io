/* ===== Smooth scroll with Lenis (lenis.darkroom.engineering) =====
   Touch scrolling on phones stays native (Lenis default). Mouse wheel and touchpad get the smooth feel.
   If Lenis does not load, or the visitor prefers less motion, scrolling stays normal.
   Runs on the GSAP ticker when GSAP is there, so the title animations stay in sync. */
(function(){
  if (!window.Lenis) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var st = document.createElement("style");
  st.textContent = "html.lenis,html.lenis body{height:auto}.lenis.lenis-smooth{scroll-behavior:auto!important}" +
    ".lenis.lenis-smooth [data-lenis-prevent]{overscroll-behavior:contain}.lenis.lenis-stopped{overflow:hidden}" +
    ".lenis.lenis-smooth iframe{pointer-events:none}";
  document.head.appendChild(st);

  try {
    var useGsap = !!(window.gsap && window.ScrollTrigger);
    /* offset: stop a bit lower on menu links, so the sticky header does not cover the section title */
    var lenis = new Lenis({ duration: 1.1, anchors: { offset: -64 }, autoRaf: !useGsap });
    window.lenis = lenis;
    if (useGsap){
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function(time){ lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
  } catch(e) {}
})();
