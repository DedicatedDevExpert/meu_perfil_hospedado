// news.js - Integração de notícias para a seção "Notícias" no blog
// Este script cria cards no mesmo padrão visual da listagem do blog,
// sem alterar funcionalidades existentes.
(function () {
  const POSTS_SELECTOR = '.posts';
  const API_URL_EVERYTHING = 'https://newsapi.org/v2/everything';
  const API_URL_TOP = 'https://newsapi.org/v2/top-headlines';
  // Controle por URL para habilitar backend quando hospedado
  let URL_PARAMS = null;
  try { URL_PARAMS = new URLSearchParams(window.location.search); } catch (_) { URL_PARAMS = null; }
  const USE_BACKEND = !!(URL_PARAMS && URL_PARAMS.get('usebackend') === '1');
  // Consulta focada em tecnologia (temas principais + vagas) usando apenas OR para compatibilidade ampla
  const QUERY = [
    'tecnologia',
    '"ciência de dados"',
    '"data science"',
    '"desenvolvimento web"',
    'programação',
    'programador',
    'dev',
    '"inteligência artificial"',
    'IA',
    '"machine learning"',
    '"aprendizado de máquina"',
    'cloud',
    '"computação em nuvem"',
    'cibersegurança',
    'cybersecurity',
    '"segurança da informação"',
    'emprego',
    'vaga',
    'vagas',
    'contratação',
    'recrutamento'
  ].join(' OR ');
  const LANGUAGE = 'pt';
  const PAGE_SIZE = 10;
  // ATENÇÃO: expor chave de API no front-end não é recomendado para produção.
  // Use um proxy/backend em produção. Para teste local/estudo, funciona.
  const API_KEY = 'bbc49f6f51ce49ed93a9287498f9f5af';

  // Opcional: restringe a domínios brasileiros de tecnologia para maior relevância
  // Remova itens se preferir ampliar as fontes
  // Para uso somente via script (sem backend), deixar DOMAINS vazio amplia as fontes e evita zero resultados
  const DOMAINS = '';

  const postsSection = document.querySelector(POSTS_SELECTOR);
  if (!postsSection) return;

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('pt-BR', {
        day: '2-digit', month: 'short', year: 'numeric'
      }).replace('.', '');
    } catch (_) { return ''; }
  }

  // Tenta contornar CORS do NewsAPI com múltiplos fallbacks (apenas para teste)
  async function fetchWithCorsFallback(url) {
    // 1) Direto
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err1) {
      // 2) AllOrigins
      try {
        const proxied = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
        const pRes = await fetch(proxied);
        if (!pRes.ok) throw new Error(`Proxy(1) HTTP ${pRes.status}`);
        const payload = await pRes.json();
        const json = JSON.parse(payload.contents || '{}');
        return json;
      } catch (err2) {
        // 3) ThingProxy
        try {
          const proxied2 = `https://thingproxy.freeboard.io/fetch/${encodeURIComponent(url)}`;
          const tRes = await fetch(proxied2);
          if (!tRes.ok) throw new Error(`Proxy(2) HTTP ${tRes.status}`);
          return await tRes.json();
        } catch (err3) {
          throw err1; // preserva erro original
        }
      }
    }
  }

  function createCard(n) {
    const title = n.title || 'Sem título';
    const description = n.description || 'Sem descrição disponível.';
    const url = n.url || '#';
    // Compatível com NewsAPI (urlToImage)
    const img = n.urlToImage || 'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=1200&auto=format&fit=crop';
    const published = n.publishedAt ? formatDate(n.publishedAt) : '';

    const article = document.createElement('article');
    article.className = 'post-card';
    article.setAttribute('data-category', 'noticias');

    article.innerHTML = `
      <a class="post-thumb" href="${url}" target="_blank" rel="noopener" aria-label="Abrir notícia: ${title}">
        <img src="${img}" alt="Imagem da notícia" loading="lazy" />
      </a>
      <div class="post-content">
        <header class="post-header">
          <h2 class="post-title">${title}</h2>
          ${published ? `<time class="post-date" datetime="${n.publishedAt}">${published}</time>` : ''}
        </header>
        <p class="post-excerpt">${description}</p>
        <a class="post-readmore btn btn--primary" href="${url}" target="_blank" rel="noopener" aria-label="Leia mais: ${title}">Leia mais</a>
      </div>
    `;

    // Acessibilidade/UX: replicar comportamento de foco dos cards existentes
    article.addEventListener('focusin', () => article.classList.add('hover'));
    article.addEventListener('focusout', () => article.classList.remove('hover'));

    return article;
  }

  function createErrorBlock(message) {
    const wrap = document.createElement('div');
    wrap.className = 'post-card';
    wrap.setAttribute('data-category', 'noticias');
    wrap.innerHTML = `
      <div class="post-content">
        <header class="post-header">
          <h2 class="post-title">Não foi possível carregar notícias</h2>
        </header>
        <p class="post-excerpt">${message || 'Tente novamente mais tarde.'}</p>
      </div>
    `;
    return wrap;
  }

  function getActiveCategory() {
    // 1) Query string
    try {
      const params = new URLSearchParams(window.location.search);
      const initialCat = params.get('cat');
      if (initialCat) return initialCat;
    } catch (_) {}
    // 2) Link com classe active
    const activeLink = document.querySelector('a[data-category].active');
    if (activeLink) return activeLink.getAttribute('data-category');
    return null;
  }

  async function loadNews() {
    let lastError = '';
    // Estratégia: Backend primeiro (/api/news), depois NewsAPI direta
    const terms = [
      'tecnologia',
      'programação',
      '"ciência de dados"',
      'IA',
      '"inteligência artificial"',
      '"desenvolvimento web"',
    ];

    const attemptsBackend = [
      // top-headlines backend BR/PT
      { type: 'top', params: { category: 'technology', country: 'br', pageSize: String(PAGE_SIZE) } },
      { type: 'top', params: { category: 'technology', country: 'pt', pageSize: String(PAGE_SIZE) } },
      // search backend por termos
      ...terms.map(q => ({ type: 'search', params: { q, pageSize: String(PAGE_SIZE), language: LANGUAGE, domains: DOMAINS, sortBy: 'publishedAt' } })),
    ];

    const attemptsDirect = [
      // everything primeiro (mais amplo), sem restrição de domínios
      ...terms.map(q => ({ type: 'everything', params: new URLSearchParams({ q, language: LANGUAGE, sortBy: 'publishedAt', pageSize: String(PAGE_SIZE), apiKey: API_KEY }) })),
      // top-headlines tecnologia BR/PT
      { type: 'top', params: new URLSearchParams({ category: 'technology', country: 'br', pageSize: String(PAGE_SIZE), apiKey: API_KEY }) },
      { type: 'top', params: new URLSearchParams({ category: 'technology', country: 'pt', pageSize: String(PAGE_SIZE), apiKey: API_KEY }) },
    ];

    try {
      let data = null;

      // 1) Backend opcional (somente se ?usebackend=1)
      if (USE_BACKEND) {
        for (const a of attemptsBackend) {
          const qs = new URLSearchParams(a.params).toString();
          // Use caminho relativo (sem barra inicial) para funcionar em subpastas/subdomínios
          const url = a.type === 'top' ? `api/news.php?mode=top&${qs}` : `api/news.php?mode=search&${qs}`;
          console.debug('[news] tentando Backend:', url);
          try {
            const resp = await fetch(url, { headers: { 'Accept': 'application/json' } });
            if (resp.ok) {
              const ct = resp.headers.get('content-type') || '';
              if (!ct.includes('application/json')) {
                throw new Error(`Resposta não-JSON do backend (content-type: ${ct})`);
              }
              const json = await resp.json();
              if (json && Array.isArray(json.articles) && json.articles.length > 0) {
                data = json;
                break;
              }
            } else {
              lastError = `Backend HTTP ${resp.status}`;
            }
          } catch (e) {
            console.warn('[news] backend indisponível:', e);
            lastError = `Backend falhou: ${e?.message || e}`;
          }
        }
      } else {
        lastError = 'Backend desativado (use ?usebackend=1 para ativar quando hospedado)';
      }

      // 2) NewsAPI direta (com CORS fallbacks)
      if (!data) {
        for (const a of attemptsDirect) {
          const base = a.type === 'everything' ? API_URL_EVERYTHING : API_URL_TOP;
          const url = `${base}?${a.params.toString()}`;
          console.debug('[news] tentando NewsAPI direta:', url);
          let resp = null;
          try {
            resp = await fetchWithCorsFallback(url);
          } catch (e) {
            lastError = `NewsAPI falhou: ${e?.message || e}`;
            console.warn('[news] erro tentativa NewsAPI:', e);
          }
          if (resp && (!resp.status || resp.status === 'ok') && Array.isArray(resp.articles) && resp.articles.length > 0) {
            data = resp;
            break;
          }
        }
      }

      if (!data || !Array.isArray(data.articles) || data.articles.length === 0) {
        const msg = lastError ? `Nenhuma notícia de tecnologia encontrada no momento. Detalhes: ${lastError}` : 'Nenhuma notícia de tecnologia encontrada no momento.';
        postsSection.appendChild(createErrorBlock(msg));
        return;
      }

      const fragment = document.createDocumentFragment();
      data.articles.slice(0, PAGE_SIZE).forEach(n => {
        const card = createCard(n);
        fragment.appendChild(card);
      });

      postsSection.appendChild(fragment);

      // Reaplicar filtro atual para incluir os novos cards (mesma lógica do blog.js)
      const currentCat = getActiveCategory();
      if (currentCat) {
        document.querySelectorAll('.post-card').forEach(card => {
          const c = card.getAttribute('data-category');
          const show = !currentCat || c === currentCat;
          card.style.display = show ? '' : 'none';
        });
      }
    } catch (err) {
      console.error('Erro ao carregar notícias:', err);
      const msg = `Erro ao carregar notícias externas. ${err?.message ? 'Detalhes: ' + err.message : ''}`;
      postsSection.appendChild(createErrorBlock(msg));
    }
  }

  // Carrega após o restante (não bloqueia conteúdo do blog)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadNews);
  } else {
    loadNews();
  }
})();
