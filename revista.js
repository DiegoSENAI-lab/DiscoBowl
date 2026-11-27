/* DiscoBowl — Revista Digital | Interações do flipbook */

// 1. Páginas da revista e fontes das imagens.
const IDS = [
    ["Capa", "IMG/PáginasRevista/Capa.jpg"],
    ["Página01", "IMG/PáginasRevista/Página01.jpg"],
    ["Página02", "IMG/PáginasRevista/Página02.jpg"],
    ["Página03", "IMG/PáginasRevista/Página03.jpg"],
    ["Página04", "IMG/PáginasRevista/Página04.jpg"],
    ["Página05", "IMG/PáginasRevista/Página05.jpg"],
    ["Página06", "IMG/PáginasRevista/Página06.jpg"],
    ["Página07", "IMG/PáginasRevista/Página07.jpg"],
    ["Página08", "IMG/PáginasRevista/Página08.jpg"],
    ["Página09", "IMG/PáginasRevista/Página09.jpg"],
    ["Página10", "IMG/PáginasRevista/Página10.jpg"],
    ["Página11", "IMG/PáginasRevista/Página11.jpg"],
    ["Página12", "IMG/PáginasRevista/Página12.jpg"],
    ["Página13", "IMG/PáginasRevista/Página13.jpg"],
    ["Página14", "IMG/PáginasRevista/Página14.jpg"],
    ["Página15", "IMG/PáginasRevista/Página15.jpg"],
    ["Página16", "IMG/PáginasRevista/Página16.jpg"],
    ["Página17", "IMG/PáginasRevista/Página17.jpg"],
    ["Página18", "IMG/PáginasRevista/Página18.jpg"],
    ["ContraCapa", "IMG/PáginasRevista/ContraCapa.jpg"]
];
const N = IDS.length;

/* As imagens são carregadas diretamente da pasta IMG/PáginasRevista do site. */
const src = (i) => IDS[i][1];

function svgPh(i) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 707 1000">
        <defs><linearGradient id="g" x2="1" y2="1">
            <stop stop-color="#ff2bd6"/>
            <stop offset=".5" stop-color="#8b2bff"/>
            <stop offset="1" stop-color="#20f0ff"/>
        </linearGradient></defs>
        <rect width="707" height="1000" fill="#0a0410"/>
        <rect x="30" y="30" width="647" height="940" fill="none" stroke="url(#g)" stroke-width="4"/>
        <text x="50%" y="52%" fill="url(#g)" font-family="Impact" font-size="90" text-anchor="middle">${IDS[i][0].toUpperCase()}</text>
    </svg>`;
    return "data:image/svg+xml," + encodeURIComponent(svg);
}

function img(i) {
    const image = new Image();
    image.alt = IDS[i][0];
    image.loading = i < 4 ? "eager" : "lazy";
    image.draggable = false;
    image.src = src(i);

    // Se o arquivo não existir, mostra um aviso visual sem tentar usar o Drive.
    image.onerror = () => {
        image.onerror = null;
        image.src = svgPh(i);
    };
    return image;
}

// 2. Estado e elementos da interface.
const $ = (id) => document.getElementById(id);
const book = $("book");
const thumbs = $("thumbs");
const count = $("count");
const wrap = $("wrap");
const mediaQuery = matchMedia("(max-width:760px)");

let single = mediaQuery.matches;
let leaves = [];
let pos = 0; // Número de folhas viradas (desktop) ou índice da página (mobile).

// 3. Criação da revista.
function mk(frontIndex, backIndex) {
    const leaf = document.createElement("div");
    leaf.className = "leaf";

    const front = document.createElement("div");
    front.className = "face front";
    if (frontIndex != null) front.appendChild(img(frontIndex));
    else front.style.background = "transparent";
    leaf.appendChild(front);

    if (backIndex != null) {
        const back = document.createElement("div");
        back.className = "face back";
        back.appendChild(img(backIndex));
        leaf.appendChild(back);
    }

    return leaf;
}

function build() {
    book.querySelectorAll(".leaf").forEach((leaf) => leaf.remove());
    leaves = [];
    book.classList.toggle("single", single);
    book.style.setProperty("--ar", single ? 0.707 : 1.414);

    if (single) {
        for (let i = 0; i < N; i++) {
            const leaf = mk(i, null);
            leaf.style.zIndex = N - i;
            leaves.push(leaf);
        }
    } else {
        const totalLeaves = Math.ceil((N + 1) / 2);
        for (let k = 0; k < totalLeaves; k++) {
            const front = k * 2 < N - 1 || k === 0 ? k * 2 : null;
            const back = k * 2 + 1 < N ? k * 2 + 1 : null;
            leaves.push(mk(front, back));
        }
        leaves.forEach((leaf, k) => { leaf.style.zIndex = leaves.length - k; });
    }

    leaves.forEach((leaf) => book.appendChild(leaf));
    render();
}

// 4. Navegação e atualização visual.
function max() {
    return single ? N - 1 : leaves.length - 1;
}

function cur() {
    return single ? pos : Math.min(pos * 2, N - 1);
}

function render() {
    leaves.forEach((leaf, k) => {
        const flipped = k < pos;
        leaf.classList.toggle("flipped", flipped);
        leaf.style.zIndex = flipped ? k + 1 : leaves.length - k;
    });

    if (single) {
        leaves.forEach((leaf, k) => {
            leaf.style.display = Math.abs(k - pos) <= 1 ? "" : "none";
        });
    }

    // Centraliza a revista quando está fechada.
    if (!single) {
        const offset = pos === 0 ? "-25%" : pos >= leaves.length - 1 && N % 2 === 0 ? "25%" : "0";
        book.style.translate = `${offset} 0`;
    } else {
        book.style.translate = "0";
    }

    const current = cur();
    count.innerHTML = `${String(current + 1).padStart(2, "0")} <em>/ ${N}</em>`;
    thumbs.querySelectorAll(".thumb").forEach((thumb, i) => {
        thumb.classList.toggle("on", single ? i === current : i === current || i === current - 1);
    });
}

function go(page) {
    pos = Math.max(0, Math.min(max(), page));
    render();
}

function goPage(i) {
    go(single ? i : Math.ceil(i / 2));
}

// 5. Miniaturas das páginas.
IDS.forEach(([name], i) => {
    const thumb = document.createElement("div");
    thumb.className = "thumb";
    thumb.appendChild(img(i));
    thumb.append(name);
    thumb.onclick = () => goPage(i);
    thumbs.appendChild(thumb);
});

// 6. Botões e modos de visualização.
$("next").onclick = () => go(pos + 1);
$("prev").onclick = () => go(pos - 1);
$("first").onclick = () => go(0);
$("last").onclick = () => go(max());

function zoom() {
    book.classList.toggle("zoom");
}

function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else $("stage").requestFullscreen?.();
}

$("zoom").onclick = zoom;
$("fs").onclick = fullscreen;

// 7. Mouse, teclado, toque e responsividade.
book.addEventListener("click", (event) => {
    if (book.classList.contains("zoom")) {
        zoom();
        return;
    }
    const rect = book.getBoundingClientRect();
    go(pos + (event.clientX - rect.left < rect.width / 2 ? -1 : 1));
});

book.addEventListener("dblclick", zoom);

addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === " ") go(pos + 1);
    else if (event.key === "ArrowLeft") go(pos - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(max());
    else if (event.key.toLowerCase() === "z") zoom();
    else if (event.key.toLowerCase() === "f") fullscreen();
    else if (event.key === "Escape") book.classList.remove("zoom");
});

let swipeStartX = null;
wrap.addEventListener("touchstart", (event) => {
    swipeStartX = event.touches[0].clientX;
}, { passive: true });

wrap.addEventListener("touchend", (event) => {
    if (swipeStartX == null) return;
    const deltaX = event.changedTouches[0].clientX - swipeStartX;
    if (Math.abs(deltaX) > 40) go(pos + (deltaX < 0 ? 1 : -1));
    swipeStartX = null;
});

mediaQuery.addEventListener("change", (event) => {
    const current = cur();
    single = event.matches;
    build();
    goPage(current);
});

// Inicialização.
build();

// O menu principal é controlado exclusivamente por menu.js.
