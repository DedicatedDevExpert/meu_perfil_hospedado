# INSTRUÇÕES PARA CONFIGURAR O SISTEMA DE BLOG

## 1. CRIAR AS TABELAS NO BANCO DE DADOS

Acesse o phpMyAdmin no seu painel do Hostigator e execute o código SQL do arquivo `create_tables.sql`:

```sql
-- Tabela para armazenar curtidas
CREATE TABLE IF NOT EXISTS curtidas (
    id INT PRIMARY KEY,
    total INT DEFAULT 0
);

-- Insere registro inicial para curtidas
INSERT IGNORE INTO curtidas (id, total) VALUES (1, 0);

-- Tabela para armazenar comentários
CREATE TABLE IF NOT EXISTS comentarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    comentario TEXT NOT NULL,
    data TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 2. FAZER UPLOAD DOS ARQUIVOS

Faça upload dos seguintes arquivos para o seu servidor:

- `db.php` - Configuração do banco de dados
- `blog_api.php` - API para curtidas e comentários
- `blog_final.js` - JavaScript frontend
- `blog.html` - Página do blog (atualizada)
- `blog.css` - Estilos (atualizado)

## 3. TESTAR A CONEXÃO

1. Acesse `seusite.com/test_db.php` para verificar se a conexão está funcionando
2. Deve mostrar "Conexão OK!" e listar as tabelas criadas

## 4. TESTAR O SISTEMA

1. Acesse `seusite.com/blog.html`
2. Teste o botão "❤️ Curtir" na sidebar
3. Teste o formulário de comentários na sidebar
4. Verifique se os dados estão sendo salvos no banco

## 5. ARQUIVOS CRIADOS/ATUALIZADOS

✅ `db.php` - Conexão MySQL
✅ `blog_api.php` - API com criação automática de tabelas
✅ `blog_final.js` - Frontend JavaScript
✅ `blog.css` - Estilos para comentários
✅ `create_tables.sql` - SQL para criar tabelas
✅ `test_db.php` - Teste de conexão
✅ `INSTRUCOES.md` - Este arquivo

## 6. CREDENCIAIS DO BANCO

- Host: localhost
- Database: mar16553_blog
- Username: mar16553_bloguser
- Password: KmG2yc10*

## 7. SOLUÇÃO DE PROBLEMAS

Se não funcionar:
1. Verifique se as tabelas foram criadas no phpMyAdmin
2. Teste o arquivo `test_db.php`
3. Verifique o console do navegador para erros JavaScript
4. Confirme se todos os arquivos foram enviados corretamente

O sistema agora deve funcionar com dados persistentes no MySQL!