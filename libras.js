/* DiscoBowl - mostra apenas o carregamento inicial do botão VLibras.
   Não altera a janela interna ou o carregamento do avatar. */
(() => {
  'use strict';

  function iniciar() {
    // A integração oficial precisa estar presente no mesmo HTML.
    const scriptOficial = Array.from(document.scripts).some(
      (s) => s.src.includes('vlibras.gov.br/app/vlibras-plugin.js')
    );
    if (!scriptOficial && !window.VLibrasWidget) return;
    if (document.getElementById('db-vlibras-loading')) return;

    const tela = document.createElement('div');
    tela.id = 'db-vlibras-loading';
    tela.setAttribute('role', 'status');
    tela.setAttribute('aria-live', 'polite');
    tela.innerHTML = `
      <div class="db-vlibras-loading__card">
        <span class="db-vlibras-loading__spinner" aria-hidden="true"></span>
        <strong class="db-vlibras-loading__brand">DISCOBOWL</strong>
        <p class="db-vlibras-loading__title">Preparando acessibilidade</p>
        <p class="db-vlibras-loading__subtitle">Inicializando o VLibras...</p>
      </div>`;
    document.body.appendChild(tela);

    let concluido = false;
    let observador;
    let limite;
    let verificacao;
    const botao = () => window.VLibrasWidget?.initBtn || document.querySelector('[vw-access-button]');

    function encerrar() {
      if (concluido) return;
      concluido = true;
      observador?.disconnect();
      clearTimeout(limite);
      clearInterval(verificacao);
      tela.hidden = true;
      // O botão oficial é estilizado por variáveis CSS; não mexemos no avatar.
    }

    // A inicialização do widget pode acontecer antes de o nosso JS executar.
    if (botao()) { encerrar(); return; }

    observador = new MutationObserver(() => {
      if (botao()) encerrar();
    });
    observador.observe(document.documentElement, { childList: true, subtree: true });

    // Se o serviço externo falhar, o aviso desaparece automaticamente.
    verificacao = setInterval(() => {
      if (botao()) encerrar();
    }, 150);
    limite = setTimeout(encerrar, 7000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar, { once: true });
  } else {
    iniciar();
  }
})();
