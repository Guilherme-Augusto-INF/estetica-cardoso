/* Páginas principais: timeline única do Theatre.js com scrub sobre a rolagem
   nativa (sem sequestro: listener passivo, só transform; teclado, âncoras e
   barra respondem na hora). Reveal = entrada só por transform (28px -> 0),
   opacidade sempre 1: texto pinta de imediato, nada fica escondido esperando
   a biblioteca adiada (lição 22/12).
   O vendor (js/vendor-theatre.js) expõe getProject direto em window.Theatre,
   sem .core — o acesso é robusto: window.Theatre.core || window.Theatre.
   Schema de trilhas igual ao da /teste (js/teste-motion.js, que funciona):
   sequence.tracksByObject com id de trilha próprio por objeto. */
(function () {
  "use strict";
  var raiz = document.documentElement;
  function liberar() {
    clearTimeout(window.__animSeguranca);
    raiz.classList.remove("anim-pendente");
  }
  var core = window.Theatre && (window.Theatre.core || window.Theatre);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !core || !core.getProject) { liberar(); return; }

  var DESLOC = 28; /* px de entrada, igual ao anti-flash do boot.js/base.css */
  var DUR = 10;
  var itens = [];
  document.querySelectorAll('[data-anim="reveal"]').forEach(function (el, i) {
    itens.push({ el: el, nome: "E" + i, valor: DESLOC, aplicado: DESLOC });
  });
  if (!itens.length) { liberar(); return; }

  function kf(id, pos, val, ultimo) {
    return { id: id, position: pos, value: val, handles: [0.22, 1, 0.36, 1], connectedRight: !ultimo, type: "bezier" };
  }

  var folha = null, rolavel = 1, geracao = 0;
  var intensidade = 0; /* rampa de entrada na 1ª ativação: sem salto se já rolou */

  function aplicar(it) {
    it.aplicado = DESLOC + (it.valor - DESLOC) * intensidade;
    if (it.aplicado <= 0.01) {
      /* terminou: devolve o elemento ao CSS puro (hover dos cards volta) */
      it.el.style.transform = "";
      it.el.classList.remove("reveal-animando");
    } else {
      it.el.style.transform = "translate3d(0," + it.aplicado.toFixed(2) + "px,0)";
      /* com transform inline, sem transition do CSS brigando com o scrub
         (inclusive no retorno instantâneo ao estado deslocado) */
      it.el.classList.add("reveal-animando");
    }
  }
  function aplicarTodos() { itens.forEach(aplicar); }

  function construir() {
    geracao++;
    var vh = window.innerHeight;
    rolavel = Math.max(1, raiz.scrollHeight - vh);
    var span = Math.min(420, Math.max(220, vh * 0.45)); /* px de rolagem da entrada */
    var tracks = {};
    itens.forEach(function (it) {
      /* topo sem o transform já aplicado, p/ reconstruções não acumularem erro */
      var topo = it.el.getBoundingClientRect().top + window.scrollY - it.aplicado;
      var s0 = topo - vh * 0.88; /* começa quando o topo chega a 88% da tela */
      var s1 = s0 + span;
      if (s1 > rolavel) { s1 = rolavel; s0 = Math.min(s0, Math.max(0, rolavel - span)); }
      function valorEm(scroll) {
        var p = Math.min(1, Math.max(0, (scroll - s0) / Math.max(1, s1 - s0)));
        return DESLOC * (1 - p);
      }
      function tempo(scroll) { return Math.min(DUR, Math.max(0, scroll / rolavel * DUR)); }
      var pontos = [[0, valorEm(0)]];
      if (s0 > 0 && s0 < rolavel) pontos.push([tempo(s0), DESLOC]);
      if (s1 > 0 && s1 < rolavel) pontos.push([tempo(s1), 0]);
      pontos.push([DUR, valorEm(rolavel)]);
      var quadros = pontos.map(function (p, j) {
        return kf(String.fromCharCode(97 + j), p[0], p[1], j === pontos.length - 1);
      });
      var dados = {};
      dados[it.nome + "-y"] = { type: "BasicKeyframedTrack", __debugName: it.nome + ":y", keyframes: quadros };
      tracks[it.nome] = { trackData: dados, trackIdByPropPath: { '["y"]': it.nome + "-y" } };
    });
    var estado = {
      sheetsById: {
        Pagina: {
          staticOverrides: { byObject: {} },
          sequence: { type: "PositionalSequence", length: DUR, subUnitsPerUnit: 30, tracksByObject: tracks }
        }
      },
      definitionVersion: "0.4.0",
      revisionHistory: []
    };
    var projeto = core.getProject("CardosoPagina" + geracao, { state: estado });
    folha = projeto.sheet("Pagina");
    itens.forEach(function (it) {
      var tipo = core.types ? core.types.number(DESLOC, { range: [0, DESLOC] }) : DESLOC;
      var obj = folha.object(it.nome, { y: tipo });
      obj.onValuesChange(function (v) { it.valor = v.y; aplicar(it); });
    });
    atualizar();
    if (projeto.ready) projeto.ready.then(atualizar);
  }

  var ticking = false;
  function atualizar() {
    ticking = false;
    if (!folha) return;
    var p = Math.min(1, Math.max(0, window.scrollY / rolavel));
    folha.sequence.position = p * DUR;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(atualizar); }
  }, { passive: true });

  /* FAQ abre/fecha, imagens e resize mudam a altura: reconstrói as faixas */
  var ultimoH = raiz.scrollHeight, ultimoW = window.innerWidth, timer = null;
  function talvezReconstruir() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var h = raiz.scrollHeight, w = window.innerWidth;
      if (Math.abs(h - ultimoH) > 4 || w !== ultimoW) {
        ultimoH = h; ultimoW = w;
        try { construir(); } catch (e) { /* mantém a timeline anterior */ }
      }
    }, 200);
  }
  if (window.ResizeObserver) new ResizeObserver(talvezReconstruir).observe(document.body);
  window.addEventListener("resize", talvezReconstruir);

  try {
    construir();
  } catch (e) {
    itens.forEach(function (it) {
      it.el.style.transform = "";
      it.el.classList.remove("reveal-animando");
    });
    liberar();
    return;
  }
  aplicarTodos(); /* inline assume no mesmo estado do anti-flash, sem salto */
  liberar();

  /* rampa de 500ms só na primeira ativação (depois, scrub direto) */
  var inicio = performance.now();
  (function rampa(agora) {
    var t = Math.min(1, (agora - inicio) / 500);
    intensidade = 1 - Math.pow(1 - t, 3);
    aplicarTodos();
    if (t < 1) requestAnimationFrame(rampa);
  })(inicio);

  window.__movimentoCardoso = {
    get geracao() { return geracao; },
    alvos: itens.length
  };
})();
