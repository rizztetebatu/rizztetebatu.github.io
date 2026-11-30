/* ===== Cards fade in on scroll, tour cards lift on hover (Motion, motion.dev) =====
   If Motion does not load, or the visitor prefers less motion, cards stay normal.
   app.js rebuilds the cards on every render(), so we wrap render() and run again. */
(function(){
  if (!window.Motion) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var animate = Motion.animate, inView = Motion.inView, hover = Motion.hover;
  if (!animate || !inView || !hover) return;

  var GROUPS = [".promises li", ".tour", ".step"];
  var seen = {};            /* cards that already faded in: a re-render must not hide them again */
  var SHADOW_OFF = "0 0 0 rgba(0,0,0,0)";
  var SHADOW_ON = "0 14px 30px rgba(0,0,0,.16)";

  function reveal(){
    GROUPS.forEach(function(sel){
      var fresh = [];
      Array.prototype.slice.call(document.querySelectorAll(sel)).forEach(function(el, i){
        var key = sel + "#" + i;
        if (seen[key]) return;
        el._moKey = key;
        fresh.push(el);
      });
      if (!fresh.length) return;
      try {
        fresh.forEach(function(el){ el.style.opacity = "0"; });
        inView(fresh, function(el){
          seen[el._moKey] = true;
          var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
          animate(el, { opacity: [0, 1], y: [28, 0] }, { type: "spring", duration: 0.7, bounce: 0, delay: Math.min(idx, 2) * 0.08 });
        }, { margin: "0px 0px -10% 0px" });
      } catch(e) {
        fresh.forEach(function(el){ el.style.opacity = ""; });   /* never leave a card hidden */
      }
    });
  }

  function hovers(){
    var els = Array.prototype.slice.call(document.querySelectorAll(".tour:not([data-mo])"));
    if (!els.length) return;
    els.forEach(function(el){ el.setAttribute("data-mo", "1"); el.style.boxShadow = SHADOW_OFF; });
    hover(els, function(el){
      var img = el.querySelector(".photo img");
      animate(el, { y: -6, boxShadow: SHADOW_ON }, { type: "spring", stiffness: 300, damping: 24 });
      if (img) animate(img, { scale: 1.06 }, { duration: 0.4, ease: "easeOut" });
      return function(){
        animate(el, { y: 0, boxShadow: SHADOW_OFF }, { type: "spring", stiffness: 300, damping: 24 });
        if (img) animate(img, { scale: 1 }, { duration: 0.4, ease: "easeOut" });
      };
    });
  }

  function run(){
    try { reveal(); } catch(e) {}
    try { hovers(); } catch(e) {}
  }

  var orig = window.render;
  if (typeof orig === "function"){
    window.render = function(){
      var r = orig.apply(this, arguments);
      run();
      return r;
    };
  }
  run();
})();
