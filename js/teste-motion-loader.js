/* /teste isolada (noindex): carregamento adiado do Theatre.js, mesmo padrão do
   js/motion-loader.js das páginas principais — primeira interação ou ~3s após
   o load, o que vier antes. prefers-reduced-motion: nem baixa a biblioteca. */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var feito = false;
  function carregar() {
    if (feito) return;
    feito = true;
    var v = document.createElement("script");
    v.src = "js/vendor-theatre.js?v=20261230a";
    v.onload = function () {
      var m = document.createElement("script");
      m.src = "js/teste-motion.js?v=1";
      m.onerror = function () { document.documentElement.classList.remove("parallax-ativo"); };
      document.body.appendChild(m);
    };
    v.onerror = function () { document.documentElement.classList.remove("parallax-ativo"); };
    document.body.appendChild(v);
  }
  ["scroll", "pointerdown", "touchstart", "keydown"].forEach(function (e) {
    window.addEventListener(e, carregar, { once: true, passive: true });
  });
  function agendar() { setTimeout(carregar, 3000); }
  if (document.readyState === "complete") agendar();
  else window.addEventListener("load", agendar, { once: true });
})();
