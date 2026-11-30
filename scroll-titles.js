/* ===== Section titles appear word by word while scrolling (GSAP + ScrollTrigger) =====
   If GSAP does not load, or the visitor prefers less motion, titles stay normal text.
   app.js rewrites the titles on every language change, so we wrap render() and split again. */
(function(){
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);

  var st = document.createElement("style");
  st.textContent = ".rz-w{display:inline-block}";
  document.head.appendChild(st);

  function wordsOf(text, lang){
    if (/^(zh|ja|th)/.test(lang) && window.Intl && Intl.Segmenter){
      var out = [];
      try {
        var it = new Intl.Segmenter(lang, {granularity:"word"}).segment(text);
        for (var s of it){ if (s.isWordLike || !out.length) out.push(s.segment); else out[out.length-1] += s.segment; }
        if (out.length) return out;
      } catch(e) {}
    }
    return text.split(" ").filter(Boolean);
  }

  function splitTitle(h, lang){
    var text = h.textContent.replace(/\s+/g, " ").trim();
    if (!text || h.querySelector(".rz-w")) return;
    var noSpace = /^(zh|ja|th)/.test(lang);
    var parts = wordsOf(text, lang);
    if (h._rz){
      if (h._rz.scrollTrigger) h._rz.scrollTrigger.kill();
      h._rz.kill();
      h._rz = null;
    }
    h.setAttribute("aria-label", text);
    h.textContent = "";
    parts.forEach(function(p, i){
      var w = document.createElement("span");
      w.className = "rz-w";
      w.setAttribute("aria-hidden", "true");
      w.textContent = p;
      h.appendChild(w);
      if (!noSpace && i < parts.length - 1) h.appendChild(document.createTextNode(" "));
    });
    h._rz = gsap.from(h.querySelectorAll(".rz-w"), {
      y: 28, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.08, clearProps: "all",
      scrollTrigger: { trigger: h, start: "top 88%", end: "max", once: true, toggleActions: "play none none none" }
    });
  }

  function run(){
    var lang = document.documentElement.lang || "en";
    document.querySelectorAll("main h2").forEach(function(h){ splitTitle(h, lang); });
    requestAnimationFrame(function(){ ScrollTrigger.refresh(); });
  }

  var orig = window.render;
  if (typeof orig === "function"){
    window.render = function(){
      var r = orig.apply(this, arguments);
      try { run(); } catch(e) {}
      return r;
    };
  }
  try { run(); } catch(e) {}
})();
