# Blog Profissional - Portfólio e Plataforma de Conteúdo

> Sistema completo de blog com frontend responsivo, backend PHP e funcionalidades interativas para publicação de artigos, comentários e engajamento de usuários.

## 🚀 Visão Geral

Este projeto é um **blog profissional completo** desenvolvido para servir como site institucional e portfólio. Combina design moderno, performance otimizada e funcionalidades robustas para criar uma experiência de usuário excepcional.

### ✨ Características Principais

- **Frontend Responsivo**: Interface moderna e adaptável a todos os dispositivos
- **Sistema de Artigos**: Publicação e organização por categorias
- **Interações Sociais**: Sistema de likes e comentários com controle anti-spam
- **Formulário de Contato**: Envio de mensagens via SMTP
- **Performance Otimizada**: Carregamento rápido e experiência fluida
- **SEO Friendly**: Estrutura otimizada para mecanismos de busca

## 🛠️ Tecnologias Utilizadas

### Frontend
- **HTML5**: Estrutura semântica e acessível
- **CSS3**: Estilos modernos com Flexbox e Grid
- **JavaScript (ES6+)**: Interatividade e comunicação com APIs
- **Responsive Design**: Mobile-first approach

### Backend
- **PHP 7.4+**: Lógica de servidor e APIs REST
- **MySQL/MariaDB**: Banco de dados relacional
- **Apache**: Servidor web (compatível com XAMPP/LAMP)

### Recursos Adicionais
- **SMTP**: Configuração para envio de emails
- **Font Awesome**: Ícones vetoriais
- **Google Fonts**: Tipografia profissional
- **Unsplash API**: Imagens de alta qualidade

## 📁 Estrutura do Projeto

```
blog/
├── 📄 index.html              # Página principal
├── 📄 blog.html               # Lista de artigos
├── 📁 articles/               # Artigos individuais
│   ├── livros-5-indispensaveis.html
│   ├── novidades-front-end-2025.html
│   ├── performance-web-2025.html
│   └── ...
├── 📁 categories/             # Páginas de categorias
│   ├── livros.html
│   ├── reviews.html
│   ├── noticias.html
│   └── outros.html
├── 📁 api/                    # Backend PHP
│   ├── db.php                 # Conexão com banco
│   ├── like.php               # Sistema de likes
│   ├── comment.php            # Criação de comentários
│   ├── comments.php           # Listagem de comentários
│   └── news.php               # API de notícias
├── 📁 assets/                 # Recursos estáticos
│   ├── css/
│   ├── images/
│   └── fonts/
├── 📁 js/                     # Scripts JavaScript
│   ├── blog.js                # Funcionalidades do blog
│   ├── contact.js             # Formulário de contato
│   └── animation.js           # Animações
├── 📁 services/               # Serviços auxiliares
│   └── email/                 # Configuração SMTP
└── 📄 setup.php               # Configuração do banco
```

## 🎯 Funcionalidades Implementadas

### 📝 Sistema de Publicação
- **Artigos Organizados**: Categorização por temas (Livros, Reviews, Notícias, Outros)
- **Navegação Intuitiva**: Breadcrumbs e menu responsivo
- **Conteúdo Rico**: Suporte a imagens, listas, citações e código

### 💬 Interações Sociais
- **Sistema de Likes**: Controle por IP para prevenir spam
- **Comentários**: Limitação de 1 comentário por IP por artigo
- **Feedback Visual**: Indicadores claros de ações realizadas
- **Validação Robusta**: Tratamento de erros e mensagens informativas

### 📧 Comunicação
- **Formulário de Contato**: Envio via SMTP configurável
- **Validação Frontend/Backend**: Dupla verificação de dados
- **Resposta Automática**: Confirmação de recebimento

### 🎨 Interface e UX
- **Design Responsivo**: Adaptação perfeita a mobile, tablet e desktop
- **Animações Suaves**: Transições CSS e JavaScript
- **Acessibilidade**: Conformidade com padrões WCAG
- **Performance**: Otimização de imagens e carregamento assíncrono

## 🗄️ Banco de Dados

### Estrutura das Tabelas

```sql
-- Posts do blog
CREATE TABLE posts (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255) NOT NULL
);

-- Sistema de likes
CREATE TABLE likes (
    post_id VARCHAR(255) PRIMARY KEY,
    count INT DEFAULT 0,
    FOREIGN KEY (post_id) REFERENCES posts(id)
);

-- Controle de IPs que curtiram
CREATE TABLE likes_ip (
    id INT AUTO_INCREMENT PRIMARY KEY,
    post_id VARCHAR(255),
    ip VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_like (post_id, ip)
);

-- Comentários
CREATE TABLE comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    post_id VARCHAR(255),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    text TEXT NOT NULL,
    ip VARCHAR(45) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id)
);
```

## ⚡ Instalação e Configuração

### Pré-requisitos
- PHP 7.4 ou superior
- MySQL/MariaDB
- Servidor Apache (XAMPP recomendado para desenvolvimento)

### Passo a Passo

1. **Clone o repositório**
   ```bash
   git clone [url-do-repositorio]
   cd blog
   ```

2. **Configure o servidor local**
   - Coloque os arquivos em `htdocs/blog` (XAMPP)
   - Inicie Apache e MySQL

3. **Configure o banco de dados**
   ```bash
   # Acesse via navegador
   http://localhost/blog/setup.php
   ```

4. **Configure credenciais**
   - Edite `api/db.php` com suas credenciais MySQL
   - Configure SMTP em `services/email/config.php`

5. **Teste a instalação**
   ```bash
   http://localhost/blog/index.html
   ```

## 🔧 Configuração Avançada

### Banco de Dados
```php
// api/db.php
$host = "localhost";
$user = "seu_usuario";
$pass = "sua_senha";
$dbname = "blog";
$port = 3306; // ou 3316 para XAMPP
```

### Email SMTP
```php
// services/email/config.php
define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 587);
define('SMTP_USER', 'seu@email.com');
define('SMTP_PASS', 'sua_senha');
```

## 📱 Responsividade

### Breakpoints
- **Mobile**: < 720px
- **Tablet**: 720px - 1024px
- **Desktop**: > 1024px

### Otimizações Mobile
- Menu hambúrguer
- Imagens adaptáveis
- Touch-friendly buttons
- Carregamento otimizado

## 🔒 Segurança

### Medidas Implementadas
- **Validação de Entrada**: Sanitização de dados PHP
- **Controle de Spam**: Limitação por IP
- **Prepared Statements**: Prevenção de SQL Injection
- **Headers de Segurança**: CORS e Content-Type adequados
- **Validação Dupla**: Frontend e Backend

## 📊 Performance

### Otimizações
- **Lazy Loading**: Carregamento sob demanda
- **Minificação**: CSS e JavaScript otimizados
- **Cache**: Headers apropriados
- **Imagens**: Formatos modernos e compressão
- **CDN Ready**: Estrutura preparada para CDN

## 🎨 Personalização

### Cores e Temas
```css
:root {
  --color-primary: #1a1a2e;
  --color-accent: #e91e63;
  --color-white: #ffffff;
  --color-gray-light: #a0a0a0;
}
```

### Adicionando Novos Artigos
1. Crie arquivo HTML em `articles/`
2. Use template existente como base
3. Adicione entrada no banco via `setup.php`
4. Configure `data-post-id` único

## 🚀 Deploy

### Hospedagem Compartilhada
1. Upload via FTP
2. Importe banco de dados
3. Configure credenciais
4. Teste funcionalidades

### VPS/Servidor Dedicado
1. Configure LAMP stack
2. Clone repositório
3. Configure virtual host
4. SSL/HTTPS recomendado

## 📈 Analytics e Monitoramento

### Métricas Disponíveis
- Contagem de likes por artigo
- Comentários e engajamento
- IPs únicos (para analytics)
- Timestamps de interações

### Logs
- Erros PHP em logs do servidor
- JavaScript errors no console
- Interações no banco de dados

## 🤝 Contribuição

### Como Contribuir
1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

### Padrões de Código
- **PHP**: PSR-12
- **JavaScript**: ES6+
- **CSS**: BEM methodology
- **HTML**: Semântico e acessível

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Contato

- **Email**: marcos@devdatascience.com
- **Telefone**: +55 64 99660-7188
- **LinkedIn**: [Seu LinkedIn]
- **GitHub**: [Seu GitHub]

## 🙏 Agradecimentos

- **Unsplash**: Pelas imagens de alta qualidade
- **Google Fonts**: Pela tipografia
- **Comunidade PHP**: Pelas melhores práticas
- **MDN Web Docs**: Pela documentação excelente

---

**Desenvolvido com ❤️ por Marcos Roberto**

*Este projeto demonstra habilidades em desenvolvimento full-stack, desde o design responsivo até a implementação de APIs robustas e seguras.*
