/* JavaScript mínimo: tema, copiar e-mail e item ativo da navbar. */
(function () {
  var raiz = document.documentElement;

  /* Tema */
  var botao = document.getElementById("tema-botao");
  function iconeDoTema() {
    var escuro = raiz.getAttribute("data-theme") === "dark";
    var sol = botao.querySelector(".icone-sol"), lua = botao.querySelector(".icone-lua");
    sol.classList.toggle("hidden", !escuro);
    lua.classList.toggle("hidden", escuro);
    botao.setAttribute("aria-label", escuro ? "Mudar para o tema claro" : "Mudar para o tema escuro");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", escuro ? "#232a14" : "#f2eee3");
    /* o gato tem um modo pro fundo escuro (cobra mais clara e contorno claro fininho) */
    Array.prototype.forEach.call(document.querySelectorAll("cat-snake"), function (g) {
      if (escuro) g.setAttribute("theme", "dark"); else g.removeAttribute("theme");
    });
  }
  if (botao) {
    iconeDoTema();
    botao.addEventListener("click", function () {
      var novo = raiz.getAttribute("data-theme") === "dark" ? "light" : "dark";
      raiz.setAttribute("data-theme", novo);
      try { localStorage.setItem("tema", novo); } catch (e) {}
      iconeDoTema();
    });
  }

  /* Copiar e-mail */
  var copiar = document.getElementById("copiar-email");
  var aviso = document.getElementById("copiar-aviso");
  if (copiar) {
    copiar.addEventListener("click", function () {
      var email = copiar.getAttribute("data-email");
      function feito(ok) {
        if (!aviso) return;
        aviso.textContent = ok ? "E-mail copiado." : "Não consegui copiar. Selecione o e-mail no botão ao lado.";
        setTimeout(function () { aviso.textContent = ""; }, 2500);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () { feito(true); }, function () { feito(false); });
      } else {
        feito(false);
      }
    });
  }

  /* Navbar: menu do celular */
  var navbar = document.getElementById("navbar"), menuBotao = document.getElementById("menu-botao");
  if (navbar && menuBotao) {
    var menu = function (abrir) {
      navbar.classList.toggle("menu-aberto", abrir);
      menuBotao.setAttribute("aria-expanded", abrir ? "true" : "false");
      menuBotao.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
    };
    menuBotao.addEventListener("click", function () { menu(!navbar.classList.contains("menu-aberto")); });
    Array.prototype.forEach.call(navbar.querySelectorAll(".menu-link"), function (a) { a.addEventListener("click", function () { menu(false); }); });
    document.addEventListener("click", function (e) { if (!navbar.contains(e.target)) menu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && navbar.classList.contains("menu-aberto")) { menu(false); menuBotao.focus(); } });
  }

  /* Navbar: no topo fica na horizontal. Ao descer um pouco:
     - PC largo (1536px ou mais): os itens voam pra uma coluna fixa na esquerda (classe .lateral), estilo brittanychiang.com
     - telas menores: vira a pílula flutuante (classe .flutuando)
     Voltando pro topo, os itens voam de volta. */
  var LARGO = window.matchMedia ? matchMedia("(min-width: 1536px)") : { matches: false };
  var reduzNav = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (navbar) {
    var estadoNav = "topo";
    var pecasNav = function () {
      return Array.prototype.slice.call(navbar.querySelectorAll(":scope > ul > li, :scope > div > a, :scope > div > #tema-botao"));
    };
    var vooAtual = [];
    var mudarNav = function (novo) {
      if (novo === estadoNav) return;
      var voa = !reduzNav && (novo === "lateral" || estadoNav === "lateral");
      var els = voa ? pecasNav() : [];
      /* mede onde cada item está AGORA (mesmo no meio de um voo), cancela o voo anterior e parte dali */
      var antes = els.map(function (el) { return el.getBoundingClientRect(); });
      vooAtual.forEach(function (an) { an.cancel(); }); vooAtual = [];
      navbar.classList.toggle("flutuando", novo === "flutuando");
      navbar.classList.toggle("lateral", novo === "lateral");
      var indo = novo === "lateral";
      estadoNav = novo;
      /* cada item voa por uma curva: primeiro na vertical, depois faz a volta pro lado */
      els.forEach(function (el, i) {
        var a = antes[i], d = el.getBoundingClientRect();
        if (!a.width || !d.width || !el.animate) return;
        var x0 = a.left - d.left, y0 = a.top - d.top;
        var cx = x0 * 0.9, cy = y0 * 0.1 + (indo ? 28 : -28);
        var quadros = [], N = 16;
        for (var k = 0; k <= N; k++) {
          var t = k / N, u = 1 - t;
          var x = u * u * x0 + 2 * u * t * cx, y = u * u * y0 + 2 * u * t * cy;
          quadros.push({ transform: "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + (u * u * (indo ? -8 : 8)).toFixed(2) + "deg)" });
        }
        vooAtual.push(el.animate(quadros, { duration: 620, delay: i * 35 + (i % 2) * 8, easing: "cubic-bezier(.77,0,.175,1)", fill: "backwards" }));
      });
    };
    var posNav = function () {
      if (navbar.classList.contains("menu-aberto")) return;
      var desceu = window.scrollY > 140;
      mudarNav(!desceu ? "topo" : (LARGO.matches ? "lateral" : "flutuando"));
    };
    window.addEventListener("scroll", posNav, { passive: true });
    window.addEventListener("resize", posNav);
    posNav();
  }

  /* Lambe-lambe do Contractsys: no hover o papel ondula uma vez, como se um vento passasse por ele */
  var onda = document.getElementById("papel-onda-forca"), cartaz = document.querySelector(".lambe--contractsys");
  if (onda && cartaz && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    var turb = onda.previousElementSibling, ondaRodando = false;
    cartaz.addEventListener("pointerenter", function () {
      if (ondaRodando) return; ondaRodando = true; cartaz.classList.add("ondulando");
      var t0 = performance.now(), DUR = 900;
      (function passo(t) {
        var p = Math.min(1, (t - t0) / DUR);
        onda.setAttribute("scale", (Math.sin(p * Math.PI) * 7).toFixed(2));
        turb.setAttribute("baseFrequency", (0.010 + 0.006 * p).toFixed(4) + " " + (0.026 + 0.012 * p).toFixed(4));
        if (p < 1) requestAnimationFrame(passo);
        else { onda.setAttribute("scale", "0"); cartaz.classList.remove("ondulando"); ondaRodando = false; }
      })(t0);
    });
  }

  /* Gato da caixa: na primeira vez que o Contato aparece, a cobra dá um susto */
  var gatoCaixa = document.querySelector(".gato-caixa");
  if (gatoCaixa && "IntersectionObserver" in window) {
    var assustou = false;
    new IntersectionObserver(function (en, obs) {
      if (en[0].isIntersecting && !assustou) {
        assustou = true; obs.disconnect();
        setTimeout(function () { if (gatoCaixa.startle) gatoCaixa.startle(); }, 600);
      }
    }, { threshold: 0.9 }).observe(gatoCaixa);
  }

  /* Item ativo da navbar */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var secoes = links.map(function (a) { return document.getElementById(a.getAttribute("data-nav")); }).filter(Boolean);
  function marcar(id) {
    links.forEach(function (a) { a.setAttribute("aria-current", a.getAttribute("data-nav") === id ? "true" : "false"); });
  }
  function atualizar() {
    var corte = window.innerHeight * 0.35, atual = secoes[0] && secoes[0].id;
    var melhor = -Infinity; /* a seção que passou do corte por último na página (pela posição, não pela ordem do menu) */
    secoes.forEach(function (s) { var t = s.getBoundingClientRect().top; if (t <= corte && t > melhor) { melhor = t; atual = s.id; } });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && secoes.length) atual = secoes[secoes.length - 1].id;
    marcar(atual);
  }
  if (secoes.length) {
    window.addEventListener("scroll", atualizar, { passive: true });
    window.addEventListener("resize", atualizar);
    atualizar();
  }

  var reduz = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Portal dos repositórios de estudo (inspirado no nick.computer).
     Abrir: o card verde cresce até a tela inteira com efeito de mola; o título e a seta do card
     voam até o lugar final (a seta ↗ gira e vira o ←); o resto da seção sai de cena; a lista entra em cascata.
     Fechar (←, Esc ou voltar do navegador) faz tudo ao contrário. */
  var abrir = document.getElementById("portal-abrir"), portal = document.getElementById("portal-estudos");
  if (abrir && portal) {
    var voltar = document.getElementById("portal-voltar"), pagina = document.getElementById("pagina"), cabecalho = document.querySelector("body > header");
    var tituloCard = abrir.querySelector(".card-titulo"), setaCard = abrir.querySelector(".card-seta");
    var tituloPortal = document.getElementById("portal-titulo"), setaPortal = voltar.querySelector("svg");
    var vizinhos = document.querySelectorAll(".portal-vizinho");
    var aberto = false, anims = [], rolagem = 0;
    try { history.scrollRestoration = "manual"; } catch (e) {}

    /* curva de mola (passa um pouquinho e volta), no formato linear() do CSS */
    var MOLA = (function () {
      try { if (!CSS.supports("animation-timing-function", "linear(0, 1)")) return "cubic-bezier(.3,1.25,.5,1)"; } catch (e) { return "cubic-bezier(.3,1.25,.5,1)"; }
      var z = 0.68, w = 9.5, pts = [];
      for (var k = 0; k <= 48; k++) {
        var t = k / 48, wd = w * Math.sqrt(1 - z * z);
        var x = 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
        pts.push(k === 48 ? "1" : x.toFixed(4));
      }
      return "linear(" + pts.join(", ") + ")";
    })();
    function recorte(r) {
      var W = window.innerWidth, H = window.innerHeight;
      return "inset(" + r.top + "px " + (W - r.right) + "px " + (H - r.bottom) + "px " + r.left + "px round .6rem)";
    }
    var CHEIO = "inset(0px 0px 0px 0px round 0rem)";
    function bloquear(sim) {
      document.documentElement.style.overflow = sim ? "hidden" : "";
      [pagina, cabecalho].forEach(function (x) { if (x) { if (sim) x.setAttribute("inert", ""); else x.removeAttribute("inert"); } });
    }
    /* transform que leva o elemento "b" (no lugar final) até onde está "a" */
    function de(a, b, escala) {
      return "translate(" + (a.left - b.left) + "px," + (a.top - b.top) + "px) scale(" + escala + ")";
    }
    function pararTudo() { anims.forEach(function (a) { a.cancel(); }); anims = []; }

    function abrirPortal(empurraHistorico) {
      if (aberto) return; aberto = true;
      rolagem = window.scrollY;
      var rCard = abrir.getBoundingClientRect(), rTit = tituloCard.getBoundingClientRect(), rSeta = setaCard.getBoundingClientRect();
      portal.hidden = false; portal.scrollTop = 0; bloquear(true);
      if (empurraHistorico) { try { history.pushState({ portal: 1 }, "", "#estudos"); } catch (e) {} }
      pararTudo();
      if (reduz || !portal.animate) { portal.classList.add("aberto"); voltar.focus(); return; }
      var fTit = tituloPortal.getBoundingClientRect(), fSeta = voltar.getBoundingClientRect();
      var escTit = parseFloat(getComputedStyle(tituloCard).fontSize) / parseFloat(getComputedStyle(tituloPortal).fontSize);
      abrir.classList.add("viajando");
      Array.prototype.forEach.call(vizinhos, function (v) { v.classList.add("saindo"); });
      anims.push(portal.animate([{ clipPath: recorte(rCard) }, { clipPath: CHEIO }], { duration: 900, easing: MOLA }));
      anims.push(tituloPortal.animate([{ transform: de(rTit, fTit, escTit) }, { transform: "none" }], { duration: 950, easing: MOLA }));
      anims.push(voltar.animate([{ transform: de(rSeta, fSeta, rSeta.width / fSeta.width) }, { transform: "none" }], { duration: 950, easing: MOLA }));
      anims.push(setaPortal.animate([{ transform: "rotate(135deg)" }, { transform: "rotate(0deg)" }], { duration: 950, easing: MOLA }));
      requestAnimationFrame(function () { portal.classList.add("aberto"); });
      anims[0].onfinish = function () { voltar.focus({ preventScroll: true }); };
    }
    function fecharPortal(doHistorico) {
      if (!aberto) return; aberto = false;
      if (!doHistorico && location.hash === "#estudos") { try { history.back(); } catch (e) {} }
      function fim() {
        pararTudo(); portal.hidden = true; bloquear(false); window.scrollTo(0, rolagem);
        abrir.classList.remove("viajando");
        Array.prototype.forEach.call(vizinhos, function (v) { v.classList.remove("saindo"); });
        abrir.focus({ preventScroll: true });
      }
      portal.classList.remove("aberto");
      if (reduz || !portal.animate) { fim(); return; }
      pararTudo();
      portal.scrollTop = 0;
      window.scrollTo(0, rolagem); /* o "voltar" do navegador não pode mexer na rolagem */
      var rCard = abrir.getBoundingClientRect(), rTit = tituloCard.getBoundingClientRect(), rSeta = setaCard.getBoundingClientRect();
      var fTit = tituloPortal.getBoundingClientRect(), fSeta = voltar.getBoundingClientRect();
      var escTit = parseFloat(getComputedStyle(tituloCard).fontSize) / parseFloat(getComputedStyle(tituloPortal).fontSize);
      Array.prototype.forEach.call(vizinhos, function (v) { v.classList.remove("saindo"); });
      var op = { duration: 700, easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" };
      anims.push(portal.animate([{ clipPath: CHEIO }, { clipPath: recorte(rCard) }], op));
      anims.push(tituloPortal.animate([{ transform: "none" }, { transform: de(rTit, fTit, escTit) }], op));
      anims.push(voltar.animate([{ transform: "none" }, { transform: de(rSeta, fSeta, rSeta.width / fSeta.width) }], op));
      anims.push(setaPortal.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(135deg)" }], op));
      anims[0].onfinish = fim;
    }
    abrir.addEventListener("click", function () { abrirPortal(true); });
    voltar.addEventListener("click", function () { fecharPortal(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && aberto) fecharPortal(false); });
    window.addEventListener("popstate", function () { if (aberto) fecharPortal(true); });
  }

  /* Visor do currículo: os botões "Currículo" abrem o CV aqui mesmo, no lugar de baixar.
     Abre crescendo a partir do botão clicado; fecha com a seta, Esc ou o voltar do navegador. */
  var visor = document.getElementById("cv-visor");
  if (visor) {
    var cvVoltar = document.getElementById("cv-voltar"), cvPagina = document.getElementById("pagina"), cvCabecalho = document.querySelector("body > header");
    var cvAberto = false, cvOrigem = null, cvRolagem = 0, cvAnim = null;
    var cvRecorte = function (r) {
      return "inset(" + r.top + "px " + (window.innerWidth - r.right) + "px " + (window.innerHeight - r.bottom) + "px " + r.left + "px round .6rem)";
    };
    var cvBloquear = function (sim) {
      document.documentElement.style.overflow = sim ? "hidden" : "";
      [cvPagina, cvCabecalho].forEach(function (x) { if (x) { if (sim) x.setAttribute("inert", ""); else x.removeAttribute("inert"); } });
    };
    var abrirCV = function (origem, empurra) {
      if (cvAberto) return; cvAberto = true; cvOrigem = origem; cvRolagem = window.scrollY;
      visor.hidden = false; visor.scrollTop = 0; cvBloquear(true);
      if (empurra) { try { history.pushState({ cv: 1 }, "", "#curriculo"); } catch (e) {} }
      if (cvAnim) cvAnim.cancel();
      if (!reduz && visor.animate && origem) {
        cvAnim = visor.animate([{ clipPath: cvRecorte(origem.getBoundingClientRect()) }, { clipPath: "inset(0px 0px 0px 0px round 0rem)" }], { duration: 650, easing: "cubic-bezier(.65,0,.25,1)" });
      }
      requestAnimationFrame(function () { visor.classList.add("aberto"); });
      cvVoltar.focus({ preventScroll: true });
    };
    var fecharCV = function (doHistorico) {
      if (!cvAberto) return; cvAberto = false;
      if (!doHistorico && location.hash === "#curriculo") { try { history.back(); } catch (e) {} }
      visor.classList.remove("aberto");
      var fim = function () {
        visor.hidden = true; cvBloquear(false); window.scrollTo(0, cvRolagem);
        if (cvOrigem) cvOrigem.focus({ preventScroll: true });
      };
      if (cvAnim) cvAnim.cancel();
      var alvo = cvOrigem && cvOrigem.getClientRects().length ? cvOrigem.getBoundingClientRect() : null;
      if (reduz || !visor.animate || !alvo) { fim(); return; }
      cvAnim = visor.animate([{ clipPath: "inset(0px 0px 0px 0px round 0rem)" }, { clipPath: cvRecorte(alvo) }], { duration: 500, easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" });
      cvAnim.onfinish = function () { fim(); cvAnim.cancel(); cvAnim = null; };
    };
    Array.prototype.forEach.call(document.querySelectorAll("[data-abrir-cv]"), function (b) {
      b.addEventListener("click", function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return; /* ctrl+clique continua abrindo o PDF em outra aba */
        e.preventDefault();
        if (navbar && navbar.classList.contains("menu-aberto")) navbar.classList.remove("menu-aberto");
        abrirCV(b, true);
      });
    });
    cvVoltar.addEventListener("click", function () { fecharCV(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && cvAberto) fecharCV(false); });
    window.addEventListener("popstate", function () { if (cvAberto) fecharCV(true); });
    if (location.hash === "#curriculo") { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
  }
})();
