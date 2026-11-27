/**
 * DISCOBOWL | FORMULÁRIO DE EVENTOS
 * Envio real por AJAX usando FormSubmit.
 * Destinatário: discobowlcatanduva@gmail.com
 *
 * IMPORTANTE: é necessário ativar o formulário no e-mail de destino após
 * o primeiro envio. Publicar em servidor web (não abrir o HTML por file://).
 */
(() => {
  'use strict';

  const TIPOS = [
    'Festas de aniversário',
    'Confraternizações',
    'Eventos corporativos',
    'Torneios amadores',
  ];

  const EMAIL_EMPRESA = 'discobowlcatanduva@gmail.com';
  const URL_ENVIO = `https://formsubmit.co/ajax/${EMAIL_EMPRESA}`;

  const form = document.querySelector('#planejar form');
  if (!form) return;

  const campos = {
    nome: form.elements.namedItem('nome'),
    email: form.elements.namedItem('email'),
    tipo: form.elements.namedItem('tipo'),
    data: form.elements.namedItem('data'),
    pessoas: form.elements.namedItem('pessoas'),
    mensagem: form.elements.namedItem('mensagem'),
  };
  const consentimento = form.elements.namedItem('consentimento');
  const campoIsca = form.elements.namedItem('_honey');
  const botaoEnviar = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[role="status"]');
  let enviando = false;

  function dataAtual() {
    const agora = new Date();
    const doisDigitos = (valor) => String(valor).padStart(2, '0');
    return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`;
  }

  function mostrarStatus(sucesso, mensagem) {
    if (!status) return;
    status.replaceChildren();
    const aviso = document.createElement('p');
    aviso.className = `rounded-xl border px-4 py-3 text-sm ${
      sucesso ? 'border-success/40 text-success' : 'border-destructive/40 text-destructive'
    }`;
    aviso.textContent = mensagem;
    status.appendChild(aviso);
  }

  function validar(dados) {
    const erros = {};
    if (dados.nome.trim().length < 2) erros.nome = 'Informe seu nome.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email.trim())) {
      erros.email = 'Informe um e-mail válido.';
    }
    if (!TIPOS.includes(dados.tipo)) erros.tipo = 'Escolha o tipo de evento.';
    if (dados.data && dados.data < dataAtual()) {
      erros.data = 'A data não pode ser anterior a hoje.';
    }
    const pessoas = Number(dados.pessoas);
    if (!dados.pessoas || !Number.isInteger(pessoas) || pessoas < 1 || pessoas > 1000) {
      erros.pessoas = 'Informe um número entre 1 e 1000.';
    }
    if (!consentimento.checked) {
      erros.consentimento = 'Autorize o uso dos dados para enviarmos sua solicitação.';
    }
    return erros;
  }

  function exibirErros(erros) {
    form.querySelectorAll('.js-err').forEach((item) => item.remove());
    Object.entries(campos).forEach(([nome, campo]) => {
      campo.setAttribute('aria-invalid', String(Boolean(erros[nome])));
      if (!erros[nome]) return;
      const aviso = document.createElement('p');
      aviso.className = 'js-err mt-1 text-sm text-destructive';
      aviso.textContent = erros[nome];
      campo.after(aviso);
    });
    consentimento.setAttribute('aria-invalid', String(Boolean(erros.consentimento)));
    if (erros.consentimento) {
      const aviso = document.createElement('p');
      aviso.className = 'js-err text-sm text-destructive md:col-span-2';
      aviso.textContent = erros.consentimento;
      consentimento.closest('label').after(aviso);
    }
  }

  campos.data.min = dataAtual();

  // Botões dos cards selecionam o tipo no formulário.
  document.querySelectorAll('button[aria-label^="Quero planejar: "]').forEach((botao) => {
    botao.addEventListener('click', () => {
      campos.tipo.value = botao.getAttribute('aria-label').replace('Quero planejar: ', '');
      document.getElementById('planejar').scrollIntoView({ behavior: 'smooth' });
    });
  });

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (enviando) return;

    const dados = Object.fromEntries(
      Object.entries(campos).map(([nome, campo]) => [nome, campo.value]),
    );
    const erros = validar(dados);
    exibirErros(erros);
    if (Object.keys(erros).length) {
      mostrarStatus(false, 'Revise os campos destacados antes de enviar.');
      return;
    }

    // Reduz o recebimento de solicitações automatizadas.
    if (campoIsca && campoIsca.value.trim()) return;

    enviando = true;
    botaoEnviar.disabled = true;
    botaoEnviar.textContent = 'Enviando...';
    if (status) status.replaceChildren();

    const controlador = new AbortController();
    const limite = setTimeout(() => controlador.abort(), 20000);

    try {
      const resposta = await fetch(URL_ENVIO, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        signal: controlador.signal,
        body: JSON.stringify({
          nome: dados.nome.trim(),
          email: dados.email.trim(),
          tipo_de_evento: dados.tipo,
          data_desejada: dados.data ? dados.data.split('-').reverse().join('/') : 'A definir',
          quantidade_de_pessoas: dados.pessoas,
          mensagem: dados.mensagem.trim() || 'Sem observações',
          _subject: 'Nova solicitação de reserva - DiscoBowl Catanduva',
          _template: 'table',
          _replyto: dados.email.trim(),
          _honey: '',
        }),
      });

      // O FormSubmit pode retornar HTTP 200 junto com success: 'false'.
      // Por isso, sempre verificamos o campo success explicitamente.
      const resultado = await resposta.json();
      const confirmouRecebimento = resultado?.success === true || resultado?.success === 'true';
      if (!resposta.ok || !confirmouRecebimento) {
        const mensagemServico = String(resultado?.message || '');
        if (/activat|confirm.*(e-?mail|email|form)/i.test(mensagemServico)) {
          mostrarStatus(false, 'O formulário da DiscoBowl ainda precisa ser ativado pela empresa. Tente novamente mais tarde.');
          return;
        }
        throw new Error(mensagemServico || `Erro HTTP ${resposta.status}`);
      }

      form.reset();
      exibirErros({});
      mostrarStatus(true, 'Solicitação enviada! A equipe DiscoBowl analisará a disponibilidade e entrará em contato por e-mail. O envio não confirma a reserva.');
    } catch (erro) {
      console.error('DiscoBowl — erro ao enviar solicitação:', erro);
      mostrarStatus(false, 'Não foi possível confirmar o envio. Confira sua conexão e tente novamente; se o problema continuar, entre em contato com a DiscoBowl.');
    } finally {
      clearTimeout(limite);
      enviando = false;
      botaoEnviar.disabled = false;
      botaoEnviar.textContent = 'Enviar solicitação';
    }
  });
})();
