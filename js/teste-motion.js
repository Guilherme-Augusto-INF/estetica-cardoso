/* /teste isolada (noindex): parallax de rolagem no padrão Galc — timeline única
   do Theatre.js com scrub sobre a rolagem nativa (sem sequestro: só transform,
   listener passivo; teclado, âncoras e barra respondem na hora).
   Cada alvo declara o deslocamento no HTML: data-px-de / data-px-para (px, no
   desktop; tablet x0,8 e celular x0,6). Faixa padrão: da entrada da seção pela
   base da tela até a saída pelo topo. data-px-faixa="hero": da rolagem 0 até
   85% da altura da seção (foto atrasa, texto adianta). */
(function () {
  "use strict";
  var raiz = document.documentElement;
  function desligar() { raiz.classList.remove("parallax-ativo"); }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.Theatre) { desligar(); return; }

  var DUR = 10;
  var alvos = [];
  document.querySelectorAll("[data-px-de][data-px-para]").forEach(function (el) {
    alvos.push({
      el: el,
      de: parseFloat(el.getAttribute("data-px-de")) || 0,
      para: parseFloat(el.getAttribute("data-px-para")) || 0,
      faixaHero: el.getAttribute("data-px-faixa") === "hero",
      valor: 0, aplicado: 0
    });
  });
  if (!alvos.length) { desligar(); return; }

  function fator() {
    var w = window.innerWidth;
    return w >= 1020 ? 1 : (w >= 640 ? 0.8 : 0.6);
  }
  function kf(id, pos, val, ultimo) {
    /* handles [0,0,1,1] = linear: parallax acompanha a rolagem 1:1, sem easing */
    return { id: id, position: pos, value: val, handles: [0, 0, 1, 1], connectedRight: !ultimo, type: "bezier" };
  }

  var folha = null, rolavel = 1, geracao = 0;
  var intensidade = 0; /* rampa de entrada na 1ª ativação: sem salto se a pessoa já rolou */

  function aplicar(a) {
    a.aplicado = a.valor * intensidade;
    a.el.style.transform = "translate3d(0," + a.aplicado.toFixed(2) + "px,0)";
  }
  function aplicarTodos() { alvos.forEach(aplicar); }

  function construir() {
    geracao++;
    var vh = window.innerHeight;
    rolavel = Math.max(1, raiz.scrollHeight - vh);
    var f = fator();
    var tracks = {};
    alvos.forEach(function (a, i) {
      var nome = "P" + i;
      var de = a.de * f, para = a.para * f;
      var s0, s1;
      if (a.faixaHero) {
        var secao = a.el.closest("section") || a.el;
        var topoSecao = secao.getBoundingClientRect().top + window.scrollY;
        s0 = topoSecao;
        s1 = topoSecao + secao.offsetHeight * 0.85;
      } else {
        /* topo sem o transform já aplicado, p/ reconstruções não acumularem erro */
        var topo = a.el.getBoundingClientRect().top + window.scrollY - a.aplicado;
        s0 = topo - vh;
        s1 = topo + a.el.offsetHeight;
      }
      function valorEm(scroll) {
        var p = Math.min(1, Math.max(0, (scroll - s0) / Math.max(1, s1 - s0)));
        return de + (para - de) * p;
      }
      function tempo(scroll) { return Math.min(DUR, Math.max(0, scroll / rolavel * DUR)); }
      var pontos = [[0, valorEm(0)]];
      if (s0 > 0 && s0 < rolavel) pontos.push([tempo(s0), de]);
      if (s1 > 0 && s1 < rolavel) pontos.push([tempo(s1), para]);
      pontos.push([DUR, valorEm(rolavel)]);
      var quadros = pontos.map(function (p, j) {
        return kf(String.fromCharCode(97 + j), p[0], p[1], j === pontos.length - 1);
      });
      /* schema do teste aprovado (teste-theatre-hero): trilhas em
         sequence.tracksByObject, id de trilha próprio por objeto */
      var dados = {};
      dados[nome + "-y"] = { type: "BasicKeyframedTrack", __debugName: nome + ":y", keyframes: quadros };
      tracks[nome] = { trackData: dados, trackIdByPropPath: { '["y"]': nome + "-y" } };
      a.nome = nome;
    });
    /* o vendor expõe getProject direto em window.Theatre (sem .core) */
    var core = window.Theatre.core || window.Theatre;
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
    var projeto = core.getProject("TesteParallax" + geracao, { state: estado });
    folha = projeto.sheet("Pagina");
    alvos.forEach(function (a) {
      var obj = folha.object(a.nome, { y: core.types.number(0, { range: [-120, 120] }) });
      obj.onValuesChange(function (v) { a.valor = v.y; aplicar(a); });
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

  /* catálogo abre/fecha e resize mudam a altura: reconstrói as faixas */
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
  } catch (e) { desligar(); return; }
  clearTimeout(window.__parallaxSeguranca);
  raiz.classList.add("parallax-ativo");
  raiz.classList.add("parallax-pronto");

  /* rampa de 500ms só na primeira ativação (depois, scrub direto) */
  var inicio = performance.now();
  (function rampa(agora) {
    var t = Math.min(1, (agora - inicio) / 500);
    intensidade = 1 - Math.pow(1 - t, 3);
    aplicarTodos();
    if (t < 1) requestAnimationFrame(rampa);
  })(inicio);

  window.__parallaxTeste = {
    get geracao() { return geracao; },
    get fator() { return fator(); },
    alvos: alvos.length
  };
})();
