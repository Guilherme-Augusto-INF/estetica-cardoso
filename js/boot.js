/* Anti-flash das páginas principais, antes da primeira pintura: marca que o
   movimento é permitido e a CSS desloca os reveals 28px (só transform,
   opacidade 1 — texto nunca fica escondido esperando o Theatre adiado).
   prefers-reduced-motion: nenhuma marca, nenhum download depois. */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("anim-pendente");
  /* segurança: se o Theatre não assumir (rede/bloqueio), volta ao layout puro */
  window.__animSeguranca = setTimeout(function () {
    document.documentElement.classList.remove("anim-pendente");
  }, 12000);
})();
