class DataScienceCarousel {
  constructor() {
    this.track = document.querySelector(".carousel-track");
    this.cards = document.querySelectorAll(".pricing-card");
    this.prevBtn = document.querySelector(".carousel-prev");
    this.nextBtn = document.querySelector(".carousel-next");
    this.dots = document.querySelectorAll(".dot");

    this.currentIndex = 0;
    this.cardWidth = 0;
    this.visibleCards = this.calculateVisibleCards();
    this.isAnimating = false;

    this.init();
  }

  init() {
    console.log('Initializing carousel...');
    console.log('Prev button found:', this.prevBtn);
    console.log('Next button found:', this.nextBtn);
    console.log('Number of cards:', this.cards.length);
    
    this.setupEventListeners();
    this.updateCarousel();
    this.setCardWidth();

    // Initial active state for dots
    this.updateDots();

    // Set up auto-advance
    this.setupAutoAdvance();
    
    console.log('Carousel initialized');
  }

  next() {
    console.log('Next button clicked');
    this.nextSlide();
  }

  prev() {
    console.log('Prev button clicked');
    this.prevSlide();
  }

  setupEventListeners() {
    // Navigation buttons
    this.prevBtn.addEventListener("click", () => this.prev());
    this.nextBtn.addEventListener("click", () => this.next());

    // Dot navigation
    this.dots.forEach((dot, index) => {
      dot.addEventListener("click", () => this.goToSlide(index));
    });

    // Touch events
    this.track.addEventListener(
      "touchstart",
      this.handleTouchStart.bind(this),
      { passive: true }
    );
    this.track.addEventListener("touchend", this.handleTouchEnd.bind(this), {
      passive: true,
    });

    // Keyboard navigation
    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") this.prev();
      if (e.key === "ArrowRight") this.next();
    });

    // Handle window resize
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const newVisibleCards = this.calculateVisibleCards();
        if (newVisibleCards !== this.visibleCards) {
          this.visibleCards = newVisibleCards;
          this.setCardWidth();
          this.updateCarousel();
        }
      }, 250);
    });
  }

  calculateVisibleCards() {
    // Retorna o número de cards visíveis com base no tamanho da tela
    if (window.innerWidth >= 1200) return 3;  // Desktop grande - 3 cards
    if (window.innerWidth >= 768) return 2;   // Tablet - 2 cards
    return 1;                                 // Mobile - 1 card
  }

  setCardWidth() {
    if (this.cards.length === 0) return;

    const container = document.querySelector('.carousel-container');
    const containerWidth = container.offsetWidth;
    const isMobile = window.innerWidth < 768;
    const isTablet = window.innerWidth >= 768 && window.innerWidth < 1200;
    
    if (isMobile) {
      // Layout para mobile - 1 card por vez
      const gap = 16; // 1rem gap
      const cardWidth = containerWidth - (gap * 2);
      
      this.cards.forEach((card) => {
        card.style.width = `${cardWidth}px`;
        card.style.flex = `0 0 ${cardWidth}px`;
        card.style.margin = `0 ${gap/2}px`;
        card.style.scrollSnapAlign = 'center';
      });
      
      this.cardWidth = cardWidth + gap;
    } else if (isTablet) {
      // Layout para tablet - 2 cards por vez
      const gap = 24; // 1.5rem gap
      const cardWidth = (containerWidth - (gap * 3)) / 2;
      
      this.cards.forEach((card) => {
        card.style.width = `${cardWidth}px`;
        card.style.flex = `0 0 ${cardWidth}px`;
        card.style.margin = `0 ${gap/2}px`;
        card.style.scrollSnapAlign = 'start';
      });
      
      this.cardWidth = cardWidth + gap;
    } else {
      // Layout para desktop - 3 cards por vez
      const gap = 24; // 1.5rem gap
      const cardWidth = (containerWidth - (gap * 4)) / 3;
      
      this.cards.forEach((card) => {
        card.style.width = `${cardWidth}px`;
        card.style.flex = `0 0 ${cardWidth}px`;
        card.style.margin = `0 ${gap/2}px`;
        card.style.scrollSnapAlign = 'start';
      });
      
      this.cardWidth = cardWidth + gap;
    }
    
    // Ajusta a largura total do track
    this.track.style.width = `${(this.cardWidth * this.cards.length)}px`;
    
    // Atualiza a navegação
    this.updateNavigation();
    
    // Centraliza o carrossel
    this.updateCarousel();
  }

  // Verifica se o navegador suporta scroll suave nativo
  supportsSmoothScrolling() {
    const el = document.createElement('div');
    return 'scrollBehavior' in el.style || 
           'webkitScrollBehavior' in el.style ||
           'msScrollBehavior' in el.style;
  }

  // Verifica se é um navegador baseado no Edge/IE
  isEdgeOrIE() {
    return /Edge\/|Trident\/|MSIE /.test(navigator.userAgent);
  }

  // Verifica se é o Safari
  isSafari() {
    return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  }

  // Scroll suave personalizado com fallback
  smoothScroll(element, position, duration = 500) {
    const start = element.scrollLeft;
    const change = position - start;
    const startTime = performance.now();
    
    const animateScroll = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Função de easing para suavizar a animação
      const easeInOutQuad = (t) => t < 0.5 
        ? 2 * t * t 
        : -1 + (4 - 2 * t) * t;
      
      element.scrollLeft = start + change * easeInOutQuad(progress);
      
      if (elapsed < duration) {
        window.requestAnimationFrame(animateScroll);
      } else {
        this.isAnimating = false;
      }
    };
    
    window.requestAnimationFrame(animateScroll);
  }

  updateCarousel() {
    if (this.isAnimating) return;
    this.isAnimating = true;
    
    // Remove a classe 'active' de todos os cards
    this.cards.forEach(card => card.classList.remove('active'));
    
    // Adiciona a classe 'active' apenas ao card atual
    const currentCard = this.cards[this.currentIndex];
    if (!currentCard) {
      this.isAnimating = false;
      return;
    }
    
    currentCard.classList.add('active');
    
    // Em telas pequenas (mobile)
    if (window.innerWidth < 768) {
      const container = document.querySelector('.carousel-container');
      if (!container) {
        this.isAnimating = false;
        return;
      }
      
      try {
        const containerRect = container.getBoundingClientRect();
        const cardRect = currentCard.getBoundingClientRect();
        const scrollLeft = cardRect.left - containerRect.left - (containerRect.width / 2) + (cardRect.width / 2);
        const targetPosition = container.scrollLeft + scrollLeft;
        
        // Tenta métodos nativos primeiro
        if ('scrollBehavior' in document.documentElement.style) {
          container.scrollTo({
            left: targetPosition,
            behavior: 'smooth'
          });
          
          // Configura um timeout para garantir que isAnimating seja desativado
          setTimeout(() => {
            this.isAnimating = false;
          }, 500);
        } 
        // Usa o polyfill para navegadores mais antigos
        else if (typeof this.smoothScroll === 'function') {
          this.smoothScroll(container, targetPosition);
        } 
        // Fallback para navegadores muito antigos
        else {
          container.scrollLeft = targetPosition;
          this.isAnimating = false;
        }
      } catch (e) {
        console.error('Erro ao rolar o carrossel:', e);
        this.isAnimating = false;
      }
    } 
    // Em telas maiores (desktop/tablet)
    else {
      const card = this.cards[0];
      if (!card) return;
      
      // Calcula a largura total do card incluindo margens
      const cardStyle = window.getComputedStyle(card);
      const cardWidth = card.offsetWidth + 
                       parseInt(cardStyle.marginLeft) + 
                       parseInt(cardStyle.marginRight);
      
      // Calcula o deslocamento baseado no card atual
      const offset = -this.currentIndex * cardWidth;
      
      // Aplica a transição suave
      this.track.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
      
      // Aplica a transformação com prefixos para compatibilidade
      this.track.style.transform = `translateX(${offset}px)`;
      
      // Adiciona suporte para versões antigas
      if (!('transform' in document.documentElement.style)) {
        this.track.style.WebkitTransform = `translateX(${offset}px)`;
        this.track.style.msTransform = `translateX(${offset}px)`;
      }
    }
    
    // Atualiza a navegação após a transição
    setTimeout(() => {
      this.isAnimating = false;
    }, 500);
  }

  updateNavigation() {
    this.prevBtn.disabled = this.currentIndex === 0;
    this.nextBtn.disabled =
      this.currentIndex >= this.cards.length - this.visibleCards;

    // Update ARIA attributes
    this.prevBtn.setAttribute("aria-disabled", this.currentIndex === 0);
    this.nextBtn.setAttribute(
      "aria-disabled",
      this.currentIndex >= this.cards.length - this.visibleCards
    );
  }

  updateDots() {
    const activeDotIndex = Math.floor(
      this.currentIndex / Math.max(1, this.visibleCards - 1)
    );
    this.dots.forEach((dot, index) => {
      const isActive = index === activeDotIndex;
      dot.classList.toggle("active", isActive);
      dot.setAttribute("aria-current", isActive);
    });
  }

  nextSlide() {
    if (this.currentIndex < this.cards.length - this.visibleCards) {
      this.currentIndex++;
      this.updateCarousel();
      this.updateNavigation();
    } else if (window.innerWidth < 768) {
      // Em telas pequenas, permitir rolagem suave para o próximo card
      this.currentIndex = Math.min(this.currentIndex + 1, this.cards.length - 1);
      this.updateCarousel();
      this.updateNavigation();
    }
  }

  prevSlide() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.updateCarousel();
      this.updateNavigation();
    }
  }

  goToSlide(index) {
    this.currentIndex = index * this.visibleCards;
    if (this.currentIndex > this.cards.length - this.visibleCards) {
      this.currentIndex = this.cards.length - this.visibleCards;
    }
    this.updateCarousel();
  }

  handleTouchStart(e) {
    this.touchStartX = e.changedTouches[0].screenX;
  }

  handleTouchEnd(e) {
    this.touchEndX = e.changedTouches[0].screenX;
    this.handleSwipe();
  }

  handleSwipe() {
    const swipeThreshold = 50;
    const swipeDistance = this.touchEndX - this.touchStartX;

    if (Math.abs(swipeDistance) > swipeThreshold) {
      if (swipeDistance > 0) {
        this.prev();
      } else {
        this.next();
      }
    }
  }

  setupAutoAdvance() {
    // Auto-advance every 5 seconds (optional)
    // setInterval(() => {
    //   if (this.currentIndex < this.cards.length - this.visibleCards) {
    //     this.next();
    //   } else {
    //     this.goToSlide(0);
    //   }
    // }, 5000);
  }
}

// Initialize the carousel when the DOM is fully loaded
console.log('DOM fully loaded, initializing carousel...');
document.addEventListener("DOMContentLoaded", () => {
  console.log('DOMContentLoaded event fired');
  const carouselElement = document.querySelector(".data-science-carousel");
  console.log('Carousel element found:', carouselElement);
  
  // Only initialize if the carousel exists on the page
  if (carouselElement) {
    console.log('Creating new DataScienceCarousel instance...');
    window.dataScienceCarousel = new DataScienceCarousel();
    console.log('DataScienceCarousel instance created:', window.dataScienceCarousel);
  } else {
    console.warn('Carousel element not found. Make sure the element with class "data-science-carousel" exists in the DOM.');
  }
});
