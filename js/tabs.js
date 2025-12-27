document.addEventListener("DOMContentLoaded", function() {
  // Função para inicializar as abas do currículo
  function initResumeTabs() {
    const resumeTabs = document.querySelector('.resume-tabs');
    if (!resumeTabs) return;

    const tabButtons = resumeTabs.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.resume-content > .tab-content');
    
    // Mostrar a primeira aba por padrão se nenhuma estiver ativa
    const hasActiveTab = Array.from(tabButtons).some(btn => btn.classList.contains('active'));
    if (!hasActiveTab && tabButtons.length > 0) {
      tabButtons[0].classList.add('active');
      const firstTabId = tabButtons[0].getAttribute('data-tab');
      const firstTabContent = document.getElementById(firstTabId);
      if (firstTabContent) firstTabContent.classList.add('active');
    }

    // Adicionar evento de clique em cada botão de aba
    tabButtons.forEach(button => {
      button.addEventListener('click', function(e) {
        const tabId = this.getAttribute('data-tab');
        if(!tabId) {
            return;
        }
        e.preventDefault();
        
        // Remover classe ativa de todos os botões e conteúdos
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        // Adicionar classe ativa ao botão clicado e ao conteúdo correspondente
        this.classList.add('active');
        const activeContent = document.getElementById(tabId);
        if (activeContent) {
          activeContent.classList.add('active');
          
          // Rolar suavemente para a seção de currículo se não estiver visível
          const resumeSection = document.getElementById('curriculo');
          if (resumeSection) {
            resumeSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });
    
    // Verificar se há um hash na URL (ex: #curriculo) e ativar a aba correspondente
    const hash = window.location.hash;
    if (hash) {
      const targetTab = document.querySelector(`.resume-tabs .tab-btn[data-tab="${hash.substring(1)}"]`);
      if (targetTab) {
        targetTab.click();
      }
    }
  }

  // Função para inicializar sistema de abas genérico
  function initializeTabSystem(container) {
    const tabButtons = container.querySelectorAll('.tab-btn');
    const tabPanels = container.querySelectorAll('.tab-panel');
    const tabIndicator = container.querySelector('.tab-indicator');

    if (tabButtons.length === 0) return;

    // Mostrar primeira aba por padrão
    const hasActive = Array.from(tabButtons).some(btn => btn.classList.contains('active'));
    if (!hasActive) {
      tabButtons[0].classList.add('active');
      const firstPanelId = tabButtons[0].getAttribute('data-tab');
      const firstPanel = container.querySelector(`#${firstPanelId}`);
      if (firstPanel) firstPanel.classList.add('active');
      if (tabIndicator) updateIndicator(tabButtons[0], tabIndicator, container);
    }

    tabButtons.forEach(button => {
      button.addEventListener('click', function(e) {
        const tabId = this.getAttribute('data-tab');

        if (!tabId) {
          return;
        }
        e.preventDefault();

        if (this.classList.contains('active')) return;

        // Remover ativa de todos
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabPanels.forEach(panel => panel.classList.remove('active'));

        // Ativar clicado
        this.classList.add('active');
        const activePanel = container.querySelector(`#${tabId}`);
        if (activePanel) activePanel.classList.add('active');
        if (tabIndicator) updateIndicator(this, tabIndicator, container);
      });
    });
  }

  // Função para atualizar o indicador de aba ativa
  function updateIndicator(activeButton, tabIndicator, container) {
    if (!tabIndicator || !activeButton) return;

    const buttonRect = activeButton.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    tabIndicator.style.width = `${buttonRect.width}px`;
    tabIndicator.style.left = `${buttonRect.left - containerRect.left}px`;
  }

  // Função para animar as barras de habilidade
  function animateSkillBars() {
    const skillBars = document.querySelectorAll(".skill-progress");

    skillBars.forEach((bar) => {
      const skillCard = bar.closest(".skill-card");
      const skillLevel = skillCard.getAttribute("data-skill-level");

      // Resetar largura para 0
      bar.style.width = "0";

      // Animar para o nível de habilidade
      setTimeout(() => {
        bar.style.width = `${skillLevel}%`;
      }, 100);
    });
  }

  // Inicializar todas as abas
  function initializeAllTabs() {
    document.querySelectorAll('.tabs-container, .resume-tabs').forEach(container => {
      // Skip if already initialized
      if (container.hasAttribute('data-tabs-initialized')) return;
      
      initializeTabSystem(container);
      container.setAttribute('data-tabs-initialized', 'true');
    });
  }

  // Inicializar abas do currículo
  initResumeTabs();

  // Initial tab initialization
  initializeAllTabs();

  // Re-initialize tabs when content is shown (for tabs in hidden sections)
  document.addEventListener('showSection', function(e) {
    if (e.detail && e.detail.section) {
      const tabContainers = e.detail.section.querySelectorAll('.tabs-container, .resume-tabs');
      tabContainers.forEach(container => {
        initializeTabSystem(container);
      });
    }
  });

  // Initialize tabs on window load as well
  window.addEventListener('load', function() {
    initializeAllTabs();

    // Animar barras de habilidade quando a aba de tecnologias estiver visível
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id === "tecnologias") {
            animateSkillBars();
            observer.unobserve(entry.target); // Parar de observar após a animação
          }
        });
      },
      { threshold: 0.1 }
    );

    // Observar a seção de habilidades e projetos
    const habilidadesSection = document.getElementById("habilidades-projetos");
    if (habilidadesSection) {
      observer.observe(habilidadesSection);
    }
  });

  // Atualizar indicador ao redimensionar a janela
  window.addEventListener("resize", () => {
    document.querySelectorAll('.tabs-container, .resume-tabs').forEach(container => {
      const activeButton = container.querySelector(".tab-btn.active");
      const tabIndicator = container.querySelector(".tab-indicator");
      if (activeButton && tabIndicator) {
        updateIndicator(activeButton, tabIndicator, container);
      }
    });
  });
});
