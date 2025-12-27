# Análise e Correção do Bug de Navegação

Este documento detalha a análise e a correção de um bug que impedia a navegação para a página de projetos ao clicar no respectivo botão no menu principal.

## Resumo do Problema

O botão "Projetos", que é um link (`<a>`) para a página `projetos.html`, não estava redirecionando o usuário conforme o esperado. Ao ser clicado, nada acontecia, bloqueando o acesso à seção de projetos do site.

## Análise Detalhada

A investigação revelou que o problema não estava na estrutura do link HTML em si, mas em um script JavaScript que interferia com seu comportamento padrão.

### 1. O Elemento HTML

O link de navegação para projetos no arquivo `index.html` estava definido da seguinte forma:

```html
<a href="projetos.html" class="tab-btn" style="text-decoration: none;">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
    </svg>
    Projetos
</a>
```

A presença da classe `tab-btn` foi o ponto de partida da análise. Esta classe é usada em todo o site para controlar sistemas de abas (tabs), onde clicar em um botão exibe um conteúdo diferente na *mesma página*.

### 2. O Script Problemático (`js/tabs.js`)

O arquivo `js/tabs.js` contém a lógica para o funcionamento das abas. Foi identificado que ele adicionava um "ouvinte" de evento de clique a todos os elementos com a classe `tab-btn`.

Dentro de duas funções principais (`initResumeTabs` e `initializeTabSystem`), o seguinte código era executado:

**Código Original (Problemático):**
```javascript
// ... dentro de um loop para cada botão com a classe .tab-btn
button.addEventListener('click', function(e) {
  e.preventDefault(); // <--- PONTO CRÍTICO
  const tabId = this.getAttribute('data-tab');
  
  // ... lógica para trocar de aba
});
```

A linha `e.preventDefault()` é a causa raiz do bug. Este comando instrui o navegador a **impedir a ação padrão** do elemento clicado. Para um link (`<a>`), a ação padrão é navegar para a URL especificada no atributo `href`.

Como o link "Projetos" possuía a classe `tab-btn`, o script o tratava como um botão de aba, prevenindo a navegação para `projetos.html`.

## Solução Implementada

Para corrigir o bug sem quebrar a funcionalidade de abas existente em outras partes do site, a solução foi tornar a chamada de `e.preventDefault()` condicional.

A lógica implementada foi:
1.  Verificar se o botão clicado possui o atributo `data-tab`.
2.  Se o atributo `data-tab` **não existir**, significa que o elemento não é um botão de aba funcional e deve se comportar como um link normal. Nesse caso, a função é interrompida antes do `e.preventDefault()`.
3.  Se o atributo `data-tab` **existir**, o `e.preventDefault()` é chamado e a lógica de troca de abas continua normalmente.

Abaixo, a comparação do código antes e depois da correção nas duas funções afetadas.

### Função `initResumeTabs`

**Antes:**
```javascript
button.addEventListener('click', function(e) {
  e.preventDefault();
  const tabId = this.getAttribute('data-tab');
  // ...
});
```

**Depois (Corrigido):**
```javascript
button.addEventListener('click', function(e) {
  const tabId = this.getAttribute('data-tab');
  if(!tabId) {
      return; // Permite o comportamento padrão do link
  }
  e.preventDefault(); // Executado apenas se for uma aba
  // ...
});
```

### Função `initializeTabSystem`

**Antes:**
```javascript
button.addEventListener('click', function(e) {
  e.preventDefault();
  const tabId = this.getAttribute('data-tab');
  // ...
});
```

**Depois (Corrigido):**
```javascript
button.addEventListener('click', function(e) {
  const tabId = this.getAttribute('data-tab');
  if (!tabId) {
    return; // Permite o comportamento padrão do link
  }
  e.preventDefault(); // Executado apenas se for uma aba
  // ...
});
```

## Conclusão

A correção foi implementada de forma a resolver o problema de navegação do botão "Projetos", garantindo que ele agora direcione corretamente para a página `projetos.html`. A alteração foi feita de maneira segura, preservando a funcionalidade de todas as outras seções do site que dependem do sistema de abas, garantindo a estabilidade e a usabilidade da aplicação.
