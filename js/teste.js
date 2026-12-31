/* /teste isolada (noindex): estrutura da réplica, identidade da nossa Cardoso. Sem envio de dados. */
(function () {
  "use strict";

  /* Loops duplicados (marquee, galeria, avaliações): clona o grupo p/ rolagem contínua */
  document.querySelectorAll("[data-loop], [data-loop-vertical]").forEach(function (trilha) {
    var grupo = trilha.firstElementChild;
    if (!grupo) return;
    var clone = grupo.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a, button").forEach(function (el) { el.setAttribute("tabindex", "-1"); });
    trilha.appendChild(clone);
  });

  /* Menu mobile */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav-principal");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var aberta = nav.classList.toggle("aberta");
      menuBtn.setAttribute("aria-expanded", String(aberta));
      menuBtn.setAttribute("aria-label", aberta ? "Fechar menu" : "Abrir menu");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("aberta");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Catálogo de serviços */
  var WHATS = "5527995040760";
  var CATALOGO = {
    limpeza: [
      { nome: "Limpeza Simples", desc: "Limpeza básica interna/externa.", preco: "R$ 100,00", prazo: "Entrega em 2 horas",
        itens: ["Limpeza de tapetes, portas e painel", "Aspiração completa", "Pretinho nos pneus"] },
      { nome: "Limpeza Detalhada", desc: "Limpeza interna/externa detalhada.", preco: "R$ 150,00", prazo: "Entrega em 4 horas", destaque: true,
        itens: ["Acabamento de caixa de roda", "Revitalização de plásticos internos/externos", "Selante em pintura e nos pneus"] },
      { nome: "Limpeza Premium", desc: "Limpeza interna/externa detalhada com proteção extra.", preco: "R$ 200,00", prazo: "Entrega em 6 horas",
        itens: ["Acabamentos em caixa de rodas e plásticos", "Descontaminação de pintura + cera pasta", "Revitalização de plásticos externos/internos", "Selante nos pneus"] }
    ],
    higienizacao: [
      { nome: "Higienização de Bancos", desc: "Remove sujeiras difíceis, odores e bactérias dos bancos.", preco: "R$ 250,00", prazo: "Entrega em 4 horas",
        itens: ["Limpeza detalhada dos bancos", "Remoção de manchas e sujeiras encrustadas", "Tratamento contra odores e bactérias"] },
      { nome: "Higienização Completa", desc: "Higienização interna completa with inspeção detalhada do interior.", preco: "R$ 450,00", prazo: "Entrega em 8 horas", destaque: true,
        itens: ["Desmontagem dos bancos", "Limpeza profunda do interior", "Tratamento contra odores e bactérias"] },
      { nome: "Limpeza de Motor", desc: "Limpeza técnica com isolamento de partes sensíveis.", preco: "R$ 150,00", prazo: "Entrega em 2 horas",
        itens: ["Inspeção técnica", "Isolamento de partes sensíveis", "Limpeza especializada do motor"] }
    ],
    polimento: [
      { nome: "Polimento Técnico", desc: "Polimento técnico que corrige os defeitos da pintura e devolve o brilho.", preco: "R$ 800,00", prazo: "Entrega em 2 dias", destaque: true,
        itens: ["Lavagem e descontaminação", "Correção do verniz", "Brilho profundo de showroom"] },
      { nome: "Vitrificação 9H", desc: "Correção + aplicação de revestimento cerâmico 9H.", preco: "R$ 1.500,00", prazo: "Entrega em 3 dias", destaque: true,
        itens: ["Correção de pintura", "Aplicação de revestimento cerâmico", "Brilho e proteção de longa duração"] }
    ],
    restauracao: [
      { nome: "Restauração de Faróis", desc: "Recuperação do brilho e transparência dos faróis oxidados ou amarelados.", preco: "R$ 250,00", prazo: "Entrega em 3 horas",
        itens: ["Remoção da oxidação e amarelamento", "Polimento e recuperação da lente", "Aplicação de proteção UV"] }
    ]
  };

  var veiculos = document.getElementById("veiculos");
  var area = document.getElementById("pacotes-area");
  var grade = document.getElementById("pacotes-grade");
  var nomeVeiculo = document.getElementById("veiculo-nome");
  var veiculoAtual = "";
  var abaAtual = "limpeza";

  function linkOrcamento(pacote) {
    var texto = 'Olá, Cardoso! Tenho interesse no pacote "' + pacote + '" para o meu veículo (' + veiculoAtual + ").";
    return "https://wa.me/" + WHATS + "?text=" + encodeURIComponent(texto);
  }

  function renderPacotes() {
    grade.innerHTML = "";
    CATALOGO[abaAtual].forEach(function (p) {
      var card = document.createElement("article");
      card.className = "pacote-card";

      var cabeca = document.createElement("div");
      cabeca.className = "pacote-cabeca";
      var tituloWrap = document.createElement("div");
      var h3 = document.createElement("h3");
      h3.textContent = p.nome;
      var desc = document.createElement("p");
      desc.className = "pacote-desc";
      desc.textContent = p.desc;
      tituloWrap.appendChild(h3);
      tituloWrap.appendChild(desc);
      cabeca.appendChild(tituloWrap);
      if (p.destaque) {
        var selo = document.createElement("span");
        selo.className = "destaque";
        selo.textContent = "Destaque";
        cabeca.appendChild(selo);
      }
      card.appendChild(cabeca);

      var ul = document.createElement("ul");
      ul.className = "pacote-itens";
      p.itens.forEach(function (item) {
        var li = document.createElement("li");
        li.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>';
        var span = document.createElement("span");
        span.textContent = item;
        li.appendChild(span);
        ul.appendChild(li);
      });
      card.appendChild(ul);

      var preco = document.createElement("div");
      preco.className = "pacote-preco";
      var rotulo = document.createElement("small");
      rotulo.textContent = veiculoAtual;
      var valor = document.createElement("strong");
      valor.textContent = p.preco;
      preco.appendChild(rotulo);
      preco.appendChild(valor);
      card.appendChild(preco);

      var rodape = document.createElement("div");
      rodape.className = "pacote-rodape";
      var prazo = document.createElement("span");
      prazo.className = "pacote-prazo";
      prazo.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
      prazo.appendChild(document.createTextNode(p.prazo));
      var cta = document.createElement("a");
      cta.className = "btn-orcamento";
      cta.href = linkOrcamento(p.nome);
      cta.target = "_blank";
      cta.rel = "noopener";
      cta.textContent = "Solicitar Orçamento";
      rodape.appendChild(prazo);
      rodape.appendChild(cta);
      card.appendChild(rodape);

      grade.appendChild(card);
    });
  }

  document.querySelectorAll("[data-veiculo]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      veiculoAtual = btn.getAttribute("data-veiculo");
      nomeVeiculo.textContent = veiculoAtual;
      veiculos.hidden = true;
      area.hidden = false;
      renderPacotes();
      area.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.querySelectorAll("[data-aba]").forEach(function (aba) {
    aba.addEventListener("click", function () {
      document.querySelectorAll("[data-aba]").forEach(function (a) {
        a.setAttribute("aria-selected", String(a === aba));
      });
      abaAtual = aba.getAttribute("data-aba");
      renderPacotes();
    });
  });

  var trocar = document.getElementById("trocar-veiculo");
  if (trocar) {
    trocar.addEventListener("click", function () {
      area.hidden = true;
      veiculos.hidden = false;
      veiculos.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* Lightbox da galeria */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var fechar = lightbox ? lightbox.querySelector(".lightbox-fechar") : null;
  var ultimoFoco = null;

  function abrirLightbox(img, origem) {
    ultimoFoco = origem;
    lightboxImg.src = img.getAttribute("src");
    lightboxImg.alt = img.getAttribute("alt") || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    fechar.focus();
  }
  function fecharLightbox() {
    lightbox.hidden = true;
    lightboxImg.removeAttribute("src");
    document.body.style.overflow = "";
    if (ultimoFoco) ultimoFoco.focus();
  }
  document.querySelectorAll("[data-ampliar]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var img = btn.querySelector("img");
      if (img) abrirLightbox(img, btn);
    });
  });
  if (lightbox && fechar) {
    fechar.addEventListener("click", fecharLightbox);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) fecharLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !lightbox.hidden) fecharLightbox();
    });
  }
})();
