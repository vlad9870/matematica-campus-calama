(() => {
  'use strict';
  const galeria = document.querySelector('[data-award-gallery]');
  if (!galeria) return;

  // Para adicionar mais fotos, altere apenas TOTAL_FOTOS e salve os arquivos
  // na pasta imagens: premiados-01.jpg, premiados-02.jpg, ..., premiados-21.jpg etc.
  const TOTAL_FOTOS = 20;
  const fotos = Array.from({ length: TOTAL_FOTOS }, (_, i) => ({
    src: `imagens/premiados-${String(i + 1).padStart(2, '0')}.jpg`,
    alt: `Registro fotográfico ${i + 1} de ${TOTAL_FOTOS} das atividades de Matemática do Campus Calama`,
    legenda: 'Matemática Campus Calama · Registros de 2026'
  }));

  const fotoPrincipal = document.getElementById('award-current-image');
  const legenda = document.getElementById('award-current-caption');
  const contador = document.getElementById('award-count-current');
  const contadorTotal = document.getElementById('award-count-total');
  contadorTotal.textContent = String(fotos.length).padStart(2, '0');
  const faixa = document.getElementById('award-thumbs');
  const pausar = document.getElementById('award-play-pause');
  const icone = document.getElementById('award-play-icon');
  const rotulo = document.getElementById('award-play-label');
  const ampliar = document.getElementById('award-zoom');
  const modal = document.getElementById('award-lightbox');
  const modalFoto = document.getElementById('award-lightbox-image');
  const modalContador = document.getElementById('award-lightbox-count');
  const miniaturas = [];
  const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let indice = 0;
  let timer = null;
  let usuarioPausou = reduzirMovimento;
  let mouseSobre = false;
  let focoDentro = false;
  let toqueInicial = null;

  function parar() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  function iniciar() {
    parar();
    if (!usuarioPausou && !mouseSobre && !focoDentro && !modal.open && !document.hidden) {
      timer = setInterval(() => mostrar(indice + 1), 6500);
    }
  }
  function estadoPausa() {
    icone.textContent = usuarioPausou ? '▶' : 'Ⅱ';
    rotulo.textContent = usuarioPausou ? 'Reproduzir' : 'Pausar';
    pausar.setAttribute('aria-label', usuarioPausou ? 'Reproduzir apresentação automática' : 'Pausar apresentação automática');
  }
  function mostrar(numero, rolar = true) {
    indice = (numero + fotos.length) % fotos.length;
    const foto = fotos[indice];
    fotoPrincipal.src = foto.src;
    fotoPrincipal.alt = foto.alt;
    legenda.textContent = foto.legenda;
    contador.textContent = String(indice + 1).padStart(2, '0');
    modalFoto.src = foto.src;
    modalFoto.alt = foto.alt;
    modalContador.textContent = `${indice + 1} de ${fotos.length}`;
    miniaturas.forEach((b, i) => {
      b.setAttribute('aria-current', String(i === indice));
      b.setAttribute('aria-label', `Mostrar fotografia ${i + 1} de ${fotos.length}` + (i === indice ? ', selecionada' : ''));
    });
    if (rolar && miniaturas[indice]) {
      const alvo = miniaturas[indice];
      const left = alvo.offsetLeft - faixa.offsetLeft - (faixa.clientWidth - alvo.offsetWidth) / 2;
      faixa.scrollTo({ left, behavior: reduzirMovimento ? 'instant' : 'smooth' });
    }
  }
  function navegar(delta) { mostrar(indice + delta); iniciar(); }

  fotos.forEach((foto, i) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'award-thumb';
    const img = document.createElement('img');
    img.src = foto.src;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    botao.appendChild(img);
    botao.addEventListener('click', () => { mostrar(i); iniciar(); });
    faixa.appendChild(botao);
    miniaturas.push(botao);
  });

  document.getElementById('award-prev').addEventListener('click', () => navegar(-1));
  document.getElementById('award-next').addEventListener('click', () => navegar(1));
  document.getElementById('award-lightbox-prev').addEventListener('click', () => navegar(-1));
  document.getElementById('award-lightbox-next').addEventListener('click', () => navegar(1));
  pausar.addEventListener('click', () => {
    usuarioPausou = !usuarioPausou;
    // Ao pressionar 'Reproduzir', a escolha do usuário prevalece sobre hover/foco.
    if (!usuarioPausou) { mouseSobre = false; focoDentro = false; }
    estadoPausa();
    iniciar();
  });
  function abrirModal() {
    parar();
    if (typeof modal.showModal === 'function') modal.showModal();
  }
  ampliar.addEventListener('click', abrirModal);
  fotoPrincipal.addEventListener('click', abrirModal);
  fotoPrincipal.style.cursor = 'zoom-in';
  document.getElementById('award-lightbox-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  modal.addEventListener('close', iniciar);

  galeria.addEventListener('mouseenter', () => { mouseSobre = true; parar(); });
  galeria.addEventListener('mouseleave', () => { mouseSobre = false; iniciar(); });
  galeria.addEventListener('focusin', () => { focoDentro = true; parar(); });
  galeria.addEventListener('focusout', (e) => {
    if (!galeria.contains(e.relatedTarget)) { focoDentro = false; iniciar(); }
  });
  galeria.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); navegar(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); navegar(-1); }
  });
  modal.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); navegar(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); navegar(-1); }
  });
  galeria.addEventListener('touchstart', (e) => {
    toqueInicial = e.changedTouches[0].screenX;
  }, { passive: true });
  galeria.addEventListener('touchend', (e) => {
    if (toqueInicial === null) return;
    const deslocamento = e.changedTouches[0].screenX - toqueInicial;
    toqueInicial = null;
    if (Math.abs(deslocamento) > 60 && !e.target.closest('.award-thumbs')) navegar(deslocamento < 0 ? 1 : -1);
  }, { passive: true });
  document.addEventListener('visibilitychange', iniciar);

  mostrar(0, false);
  estadoPausa();
  iniciar();
})();
