/**
 * Polyfill para scroll suave em navegadores antigos
 * Implementação simplificada para melhor performance
 */

// Verifica se o navegador já suporta scroll suave nativo
if (!('scrollBehavior' in document.documentElement.style)) {
  // Adiciona suporte para scroll suave
  const smoothScrollTo = function(element, to, duration = 500) {
    const start = element.scrollLeft;
    const change = to - start;
    const startTime = performance.now();
    
    const animateScroll = function(timestamp) {
      const currentTime = timestamp - startTime;
      const progress = Math.min(currentTime / duration, 1);
      
      // Usa uma função de easing para suavizar a animação
      const easeInOutQuad = function(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      };
      
      element.scrollLeft = start + change * easeInOutQuad(progress);
      
      if (currentTime < duration) {
        window.requestAnimationFrame(animateScroll);
      }
    };
    
    window.requestAnimationFrame(animateScroll);
  };
  
  // Sobrescreve o método scrollTo para suportar comportamento suave
  const originalScrollTo = Element.prototype.scrollTo;
  Element.prototype.scrollTo = function(options) {
    if (typeof options === 'object' && options.behavior === 'smooth') {
      const left = options.left !== undefined ? options.left : this.scrollLeft;
      smoothScrollTo(this, left, 500);
    } else {
      originalScrollTo.apply(this, arguments);
    }
  };
  
  // Adiciona suporte para scrollIntoView com opções
  const originalScrollIntoView = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function(options) {
    if (typeof options === 'object' && options.behavior === 'smooth') {
      const container = this.parentElement;
      const containerRect = container.getBoundingClientRect();
      const elementRect = this.getBoundingClientRect();
      const scrollLeft = elementRect.left - containerRect.left - (containerRect.width / 2) + (elementRect.width / 2);
      
      smoothScrollTo(container, container.scrollLeft + scrollLeft, 500);
    } else {
      originalScrollIntoView.apply(this, arguments);
    }
  };
}
