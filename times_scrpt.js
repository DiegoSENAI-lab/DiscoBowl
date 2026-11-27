/* DiscoBowl — Carrossel responsivo, capa/contracapa e menu móvel. */
const albums = [
  { name:'ARRAIAS', description:'Azul elétrico. Mergulho sem volta.', cover:'IMG/Discos/Artes/Arraias_capa_arte.webp', back:'IMG/Discos/Artes/Arraias_contra_arte.webp', glow:'#307aff', glow2:'#167eba' },
  { name:'CELESTES', description:'Violeta neon. Um arco-íris no escuro.', cover:'IMG/Discos/Artes/Unicornio_capa_arte.webp', back:'IMG/Discos/Artes/Unicornio_contra_arte.webp', glow:'#972dd8', glow2:'#e53bba' },
  { name:'FARAÔNICAS', description:'Rosa choque. Realeza na pista.', cover:'IMG/Discos/Artes/Faraó_capa_arte.webp', back:'IMG/Discos/Artes/Faraó_contra_arte.webp', glow:'#ef299b', glow2:'#ee7963' }
];
const $ = s => document.querySelector(s);
const stage = $('.disco-stage');
const card = $('.lp-card');
const inner = $('.lp-inner');
const vinyl = $('.vinyl');
const neon = $('#giant-title');
const thumbnails = [...document.querySelectorAll('.thumbnail')];
const menu = $('#mobileMenu');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = 0, flipped = false, lastWheel = 0, swipeStart = null;

// Desktop: letras grandes atravessam o fundo do vinil (sem cobrir o card).
// Tablet e celular: mesmo título compacto e empilhado da versão responsiva.
function fitNeon() {
  const isDesktop = window.innerWidth > 900;
  const area = isDesktop ? $('.showcase') : $('.lp-visual');
  const limit = isDesktop
    ? Math.max(300, area.clientWidth - 30)
    : Math.max(120, area.clientWidth - 10);
  const max = isDesktop
    ? Math.min(300, Math.max(150, window.innerWidth * .205))
    : Math.min(145, Math.max(52, window.innerWidth * .10));
  neon.style.fontSize = max + 'px';
  const actual = Math.max(neon.scrollWidth, neon.getBoundingClientRect().width);
  if (actual > limit) neon.style.fontSize = (max * limit / actual) + 'px';
}

// Gira APENAS a capa; o disco de vinil continua separado atrás dela.
function flip(force = !flipped) {
  flipped = Boolean(force);
  const album = albums[current];

  inner.dataset.flipped = String(flipped);
  // Mantém o giro funcionando mesmo que haja uma regra CSS concorrente.
  inner.style.transform = flipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
  inner.style.transition = 'transform 0.9s cubic-bezier(.22, 1, .36, 1)';

  card.setAttribute('aria-pressed', String(flipped));
  card.setAttribute('aria-label',
    `${album.name}: ${flipped ? 'mostrar capa' : 'mostrar contracapa'}`);

  vinyl.style.transform = `translateX(${flipped ? '9%' : '37%'})`;
  // Sincroniza o indicador do desktop e os botões do tablet/celular.
  document.querySelectorAll('[data-side="front"], [data-side="back"]').forEach(element => {
    const selected = element.dataset.side === (flipped ? 'back' : 'front');
    element.classList.toggle('is-active', selected);
    if (element.tagName === 'BUTTON') element.setAttribute('aria-pressed', String(selected));
  });
}

function selectAlbum(next) {
  const newIndex = (next + albums.length) % albums.length;
  if (newIndex === current) return;
  current = newIndex;
  const album = albums[current];
  flip(false);
  $('#cover-front').src = album.cover;
  $('#cover-front').alt = `Capa do vinil ${album.name}`;
  $('#cover-back').src = album.back;
  $('#cover-back').alt = `Contracapa do vinil ${album.name}`;
  $('.vinyl-label').style.backgroundImage = `url("${album.cover}")`;
  neon.textContent = album.name;
  fitNeon();
  $('#album-name').textContent = album.name;
  $('#album-description').textContent = album.description;
  $('#album-number').textContent = `LP ${String(current + 1).padStart(2,'0')}`;
  $('#album-count').textContent = String(current + 1).padStart(2,'0');
  stage.style.setProperty('--glow', album.glow);
  stage.style.setProperty('--glow2', album.glow2);
  thumbnails.forEach((button, i) => {
    const selected = i === current;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  if (!reduced.matches) {
    $('.lp-wrap').animate([{opacity:.55,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:370,easing:'ease-out'});
  }
}

// Nos layouts menores, FRENTE sempre mostra a capa e VERSO a contracapa.
document.querySelectorAll('.flip-status--interactive button[data-side]').forEach(button => {
  button.addEventListener('click', () => flip(button.dataset.side === 'back'));
});

card.addEventListener('click', () => flip());
$('#flip-album').addEventListener('click', () => flip());
$('#previous-album').addEventListener('click', () => selectAlbum(current - 1));
$('#next-album').addEventListener('click', () => selectAlbum(current + 1));
$('#explore-albums').addEventListener('click', () => selectAlbum(current + 1));
thumbnails.forEach((button,i) => button.addEventListener('click', () => i === current ? flip() : selectAlbum(i)));

// O menu principal é controlado por menu.js em todas as páginas.
window.addEventListener('resize', fitNeon);

// Mouse/trackpad: não interfere no menu; em celular, preserva rolagem vertical.
stage.addEventListener('wheel', event => {
  if (menu.classList.contains('open') || event.target.closest('.site-header, .navbar--secondary, .controls')) return;
  const dx = event.deltaX, dy = event.deltaY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
  if (window.matchMedia('(max-width: 900px)').matches && Math.abs(dy) > Math.abs(dx)) return;
  const now = Date.now();
  if (now - lastWheel < 750) return;
  lastWheel = now;
  const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
  selectAlbum(current + (delta > 0 ? 1 : -1));
},{passive:true});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (!menu.classList.contains('open')) flip(false);
    return;
  }
  if (menu.classList.contains('open') || event.altKey || event.ctrlKey || event.metaKey) return;
  if (['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) return;
  if (event.key === 'ArrowLeft') {event.preventDefault();selectAlbum(current-1);}
  if (event.key === 'ArrowRight') {event.preventDefault();selectAlbum(current+1);}
});

// Deslize horizontal do dedo; não prende o scroll vertical.
stage.addEventListener('pointerdown', event => {
  if (menu.classList.contains('open') || event.target.closest('button, a, input, select, textarea')) return;
  swipeStart = {x:event.clientX,y:event.clientY};
});
stage.addEventListener('pointerup', event => {
  if (!swipeStart) return;
  const dx = event.clientX-swipeStart.x, dy = event.clientY-swipeStart.y;
  swipeStart = null;
  if (Math.abs(dx) >= 65 && Math.abs(dx) > Math.abs(dy)*1.35) selectAlbum(current + (dx<0?1:-1));
});
stage.addEventListener('pointercancel',()=>{swipeStart=null;});

flip(false);
fitNeon();
if (document.fonts?.ready) document.fonts.ready.then(fitNeon);
