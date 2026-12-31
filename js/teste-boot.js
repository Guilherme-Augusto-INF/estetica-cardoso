/* /teste isolada (noindex): anti-flash do parallax, espelho do js/boot.js das
   páginas principais, sem esconder texto: só marca que o movimento é permitido
   (a CSS usa a marca p/ dar folga à foto do hero antes da primeira pintura).
   prefers-reduced-motion: nenhuma marca, nenhum download depois. */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("parallax-ativo");
  /* segurança: se o Theatre não assumir (rede/bloqueio), volta ao layout puro */
  window.__parallaxSeguranca = setTimeout(function () {
    if (!document.documentElement.classList.contains("parallax-pronto")) {
      document.documentElement.classList.remove("parallax-ativo");
    }
  }, 12000);
})();
