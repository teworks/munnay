/* =========================================================
   CONFIGURAÇÕES DA MUNNÄY
   1. Coloque o WhatsApp com DDI + DDD, somente números.
      Exemplo de formato: 5511999999999
   2. Cadastre os sabores no array products abaixo.
   3. Preencha os caminhos das fotos de cada sabor.
========================================================= */
const WHATSAPP_NUMBER = "5511966061656"; // Ex.: 5511999999999

// Sabores demonstrativos. Troque nomes, descrições, preços e imagens pelos dados reais.
const products = [
  { id: 1, name: "Carne", description: "Massa crocante com recheio bem temperado.", price: 15.00, image: "assets/sabor-carne.jpg" },
  { id: 2, name: "Frango", description: "Frango desfiado com temperos especiais.", price: 15.00, image: "assets/sabor-frango.jpg" },
  { id: 3, name: "Pizza", description: "Muçarela, tomate e orégano.", price: 15.00, image: "assets/sabor-pizza.jpg" },
  { id: 4, name: "Doce de leite", description: "Uma opção doce e deliciosa.", price: 14.00, image: "assets/sabor-doce-de-leite.jpg" },
  { id: 5, name: "Carne", description: "Massa crocante com recheio bem temperado.", price: 15.00, image: "assets/sabor-carne.jpg" },
  { id: 6, name: "Frango", description: "Frango desfiado com temperos especiais.", price: 15.00, image: "assets/sabor-frango.jpg" },
];
let selectedProducts = [];

const flavorTrack = document.querySelector("#flavor-track");
const toast = document.querySelector("#toast");
const quickOrderTitle = document.querySelector("#quick-order-title");
const quickOrderButton = document.querySelector("#quick-order-button");

function formatPrice(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 3200);
}

function renderProducts() {
  flavorTrack.innerHTML = "";

  products.forEach((product) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "flavor-card";
    card.dataset.productId = product.id;
    card.setAttribute("aria-pressed", "false");
    card.innerHTML = `
      <div class="flavor-image">
        <img src="${product.image}" alt="Empanada sabor ${product.name}" loading="lazy">
        <span class="image-hint">Adicione a foto<br>${product.name}</span>
      </div>
      <h3>${product.name}</h3>
      <p>${product.description}</p>
      <span class="flavor-price">${formatPrice(product.price)}</span>
      <span class="select-label">Clique para selecionar</span>
    `;
    const img = card.querySelector("img");
    img.addEventListener("error", () => {
      img.style.display = "none";
      img.parentElement.classList.add("image-empty");
    });
    card.addEventListener("click", () => selectProduct(product.id));
    flavorTrack.appendChild(card);
  });
}

function selectProduct(productId) {
  const product = products.find((item) => item.id === productId);

  const alreadySelected = selectedProducts.some(
    (item) => item.id === productId
  );

  if (alreadySelected) {
    selectedProducts = selectedProducts.filter(
      (item) => item.id !== productId
    );
  } else {
    selectedProducts.push(product);
  }

  document.querySelectorAll(".flavor-card").forEach((card) => {
    const isSelected = selectedProducts.some(
      (item) => item.id === Number(card.dataset.productId)
    );

    card.classList.toggle("selected", isSelected);
    card.setAttribute("aria-pressed", String(isSelected));

    const label = card.querySelector(".select-label");
    label.textContent = isSelected
      ? "Selecionado ✓"
      : "Clique para selecionar";
  });

  // Atualiza o card de pedido rápido.
  const quickOrderTitle = document.querySelector("#quick-order-title");
  const quickOrderButton = document.querySelector("#quick-order-button");

  if (quickOrderTitle && quickOrderButton) {
    if (selectedProducts.length > 0) {
      quickOrderTitle.innerHTML = "Finalize seu pedido<br>pelo WhatsApp!";
      quickOrderButton.textContent = "Finalizar meu pedido";
    } else {
      quickOrderTitle.innerHTML = "Faça seu pedido<br>pelo WhatsApp!";
      quickOrderButton.textContent = "Pedidos Rápidos";
    }
  }

  if (alreadySelected) {
    showToast(`${product.name} removida da seleção.`);
  } else {
    showToast(`${product.name} adicionada ao pedido!`);
  }
}

function buildOrderMessage() {
  if (selectedProducts.length === 0) {
    return "Olá! Gostaria de conhecer o cardápio da Munnäy Empanadas.";
  }

  const total = selectedProducts.reduce(
    (sum, product) => sum + product.price,
    0
  );

  const orderItems = selectedProducts.map((product, index) => {
    return `${index + 1}. ${product.name} - ${formatPrice(product.price)}`;
  });

  return [
    "Olá! Gostaria de fazer um pedido na Munnäy Empanadas.",
    "",
    "Sabores selecionados:",
    ...orderItems,
    "",
    `Quantidade de sabores: ${selectedProducts.length}`,
    `Total: ${formatPrice(total)}`,
    "",
    "Por favor, me orientem sobre a confirmação do pedido."
  ].join("\n");
}
function openWhatsApp(message) {
  if (!WHATSAPP_NUMBER.trim()) {
    showToast("O WhatsApp ainda não foi configurado. Preencha WHATSAPP_NUMBER no arquivo js/script.js.");
    return;
  }
  const phone = WHATSAPP_NUMBER.replace(/\D/g, "");
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

// Botões do carrossel: avançam aproximadamente a largura de um card.
document.querySelector("#next-flavor").addEventListener("click", () => {
  flavorTrack.scrollBy({ left: flavorTrack.clientWidth * 0.8, behavior: "smooth" });
});
document.querySelector("#prev-flavor").addEventListener("click", () => {
  flavorTrack.scrollBy({ left: -flavorTrack.clientWidth * 0.8, behavior: "smooth" });
});

// Links gerais de WhatsApp: usam o sabor selecionado, se houver.
document.querySelectorAll(".js-whatsapp-link").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openWhatsApp(buildOrderMessage());
  });
});

// Menu mobile.
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
});
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Atualiza o menu conforme a seção visível na tela.
const sections = document.querySelectorAll(
  "#inicio, #historia, #cardapio, #loja, #contato"
);

const navLinks = mainNav.querySelectorAll("a");

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const currentId = entry.target.id;

      navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${currentId}`;
        link.classList.toggle("active", isActive);
      });
    }
  });
}, {
  rootMargin: "-25% 0px -60% 0px",
  threshold: 0
});

sections.forEach((section) => {
  sectionObserver.observe(section);
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
renderProducts();



/* ================================
   CARROSSEL DE AVALIAÇÕES
================================= */

const reviewsTrack = document.querySelector("#reviewsTrack");
const reviewsViewport = document.querySelector(".reviews-viewport");
const reviewsPrev = document.querySelector(".reviews-prev");
const reviewsNext = document.querySelector(".reviews-next");
const reviewsDots = document.querySelector("#reviewsDots");

if (reviewsTrack && reviewsViewport && reviewsDots) {

  const reviewCards = Array.from(
    reviewsTrack.querySelectorAll(".review-card")
  );

  let currentReview = 0;
  let visibleReviews = 3;
  let maxReview = 0;
  let autoplay;

  // DEFINE QUANTOS CARDS APARECEM NA TELA

  function getVisibleReviews() {
    if (window.innerWidth <= 600) return 1;
    if (window.innerWidth <= 900) return 2;
    return 3;
  }

  // CRIA OS INDICADORES

  function createReviewDots() {

    reviewsDots.innerHTML = "";

    maxReview = Math.max(0, reviewCards.length - visibleReviews);

    for (let i = 0; i <= maxReview; i++) {

      const dot = document.createElement("button");

      dot.type = "button";
      dot.classList.add("reviews-dot");
      dot.setAttribute("aria-label", `Ir para o grupo ${i + 1}`);

      dot.addEventListener("click", () => {
        currentReview = i;
        updateReviewCarousel();
        restartReviewAutoplay();
      });

      reviewsDots.appendChild(dot);
    }
  }

  // ATUALIZA A POSIÇÃO DOS CARDS

  function updateReviewCarousel() {

    const card = reviewCards[0];

    if (!card) return;

    const cardWidth = card.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(reviewsTrack).gap) || 0;

    const position = currentReview * (cardWidth + gap);

    reviewsTrack.style.transform = `translateX(-${position}px)`;

    // ATUALIZA OS INDICADORES

    const dots = reviewsDots.querySelectorAll(".reviews-dot");

    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === currentReview);
      dot.setAttribute("aria-current", index === currentReview ? "true" : "false");
    });

    // ATUALIZA AS SETAS

    if (reviewsPrev) {
      reviewsPrev.disabled = currentReview === 0;
    }

    if (reviewsNext) {
      reviewsNext.disabled = currentReview === maxReview;
    }
  }

  // PRÓXIMA AVALIAÇÃO

  function nextReview() {

    if (currentReview >= maxReview) {
      currentReview = 0;
    } else {
      currentReview++;
    }

    updateReviewCarousel();
  }

  // AVALIAÇÃO ANTERIOR

  function previousReview() {

    if (currentReview <= 0) {
      currentReview = maxReview;
    } else {
      currentReview--;
    }

    updateReviewCarousel();
  }

  // BOTÕES DE NAVEGAÇÃO

  reviewsNext?.addEventListener("click", () => {
    nextReview();
    restartReviewAutoplay();
  });

  reviewsPrev?.addEventListener("click", () => {
    previousReview();
    restartReviewAutoplay();
  });

  // MOVIMENTAÇÃO AUTOMÁTICA

  function startReviewAutoplay() {

    clearInterval(autoplay);

    if (maxReview === 0) return;

    autoplay = setInterval(() => {
      nextReview();
    }, 4500);
  }

  function restartReviewAutoplay() {
    startReviewAutoplay();
  }

  // PAUSA QUANDO O MOUSE ESTIVER SOBRE O CARROSSEL

  reviewsViewport.addEventListener("mouseenter", () => {
    clearInterval(autoplay);
  });

  reviewsViewport.addEventListener("mouseleave", () => {
    startReviewAutoplay();
  });

  // PAUSA QUANDO O VISITANTE INTERAGIR COM O TECLADO

  reviewsViewport.addEventListener("focusin", () => {
    clearInterval(autoplay);
  });

  reviewsViewport.addEventListener("focusout", () => {
    startReviewAutoplay();
  });

  // SUPORTE PARA ARRASTAR NO CELULAR E NO COMPUTADOR

  let dragStart = 0;
  let isDragging = false;

  reviewsViewport.addEventListener("pointerdown", (event) => {

    if (event.target.closest("a")) return;

    dragStart = event.clientX;
    isDragging = true;

  });

  reviewsViewport.addEventListener("pointerup", (event) => {

    if (!isDragging) return;

    const dragDistance = event.clientX - dragStart;

    if (Math.abs(dragDistance) > 50) {

      if (dragDistance < 0) {
        nextReview();
      } else {
        previousReview();
      }

      restartReviewAutoplay();
    }

    isDragging = false;

  });

  reviewsViewport.addEventListener("pointercancel", () => {
    isDragging = false;
  });

  // AJUSTA O CARROSSEL QUANDO A TELA MUDA DE TAMANHO

  function resizeReviewCarousel() {

    visibleReviews = getVisibleReviews();

    currentReview = 0;

    createReviewDots();
    updateReviewCarousel();

    startReviewAutoplay();
  }

  window.addEventListener("resize", resizeReviewCarousel);

  // EVITA ANIMAÇÃO QUANDO O VISITANTE NÃO ESTÁ NA PÁGINA

  document.addEventListener("visibilitychange", () => {

    if (document.hidden) {
      clearInterval(autoplay);
    } else {
      startReviewAutoplay();
    }

  });

  // INICIALIZAÇÃO

  resizeReviewCarousel();

}

