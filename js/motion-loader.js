/* Carregamento adiado do Theatre.js nas páginas principais: primeira
   interação ou ~3s após o load, o que vier antes (fora do caminho crítico).
   prefers-reduced-motion: nem baixa a biblioteca. Página sem reveal
   (privacidade, termos, 404): também não baixa nada. */
(function () {
  var raiz = document.documentElement;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!document.querySelector('[data-anim="reveal"]')) {
    raiz.classList.remove("anim-pendente");
    return;
  }
  var feito = false;
  function carregar() {
    if (feito) return;
    feito = true;
    var v = document.createElement("script");
    v.src = "js/vendor-theatre.js?v=20261230a";
    v.onload = function () {
      var m = document.createElement("script");
      m.src = "js/motion.js?v=20261231a";
      m.onerror = function () { raiz.classList.remove("anim-pendente"); };
      document.body.appendChild(m);
    };
    v.onerror = function () { raiz.classList.remove("anim-pendente"); };
    document.body.appendChild(v);
  }
  ["scroll", "pointerdown", "touchstart", "keydown"].forEach(function (e) {
    window.addEventListener(e, carregar, { once: true, passive: true });
  });
  function agendar() { setTimeout(carregar, 3000); }
  if (document.readyState === "complete") agendar();
  else window.addEventListener("load", agendar, { once: true });
})();
