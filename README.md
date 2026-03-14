# 🚀 Fronteira Farma - Serviço de Scraping de Preços

Servidor Node.js com Puppeteer para fazer scraping de preços dos fornecedores CHICOTIRZE e Zahra.

## 📋 Pré-requisitos

- Node.js 18+
- Railway account (gratuito)

## 🔧 Deploy no Railway (GRÁTIS)

### Passo 1: Criar conta no Railway

1. Acesse: https://railway.app/
2. Clique em "Start a New Project"
3. Faça login com GitHub

### Passo 2: Deploy do código

#### OPÇÃO A: Deploy via GitHub (Recomendado)

1. Crie um repositório no GitHub
2. Faça upload da pasta `/scraper-service/` para o repositório
3. No Railway, clique em "Deploy from GitHub repo"
4. Selecione o repositório
5. Railway vai detectar automaticamente e fazer o deploy

#### OPÇÃO B: Deploy via Railway CLI

1. Instale o Railway CLI:
```bash
npm install -g @railway/cli
```

2. Faça login:
```bash
railway login
```

3. Na pasta `/scraper-service/`, execute:
```bash
railway init
railway up
```

### Passo 3: Configurar o serviço

1. No Railway, vá em "Settings"
2. Clique em "Generate Domain"
3. Copie a URL gerada (ex: `https://seu-projeto.railway.app`)
4. **GUARDE ESSA URL** - você vai precisar dela para configurar no Supabase

### Passo 4: Testar o serviço

Acesse no navegador:
```
https://seu-projeto.railway.app/health
```

Deve retornar:
```json
{
  "status": "ok",
  "service": "Fronteira Farma Scraper",
  "version": "1.0.0"
}
```

## 🧪 Testar localmente

```bash
npm install
npm start
```

O servidor vai rodar em `http://localhost:3000`

## 📡 Endpoints

### GET /health
Health check do serviço

### POST /scrape-price
Fazer scraping de preço

**Body:**
```json
{
  "url": "https://chicotirze.com/produto/kit-degusta-2/",
  "supplierType": "CHICOTIRZE"
}
```

**Response:**
```json
{
  "success": true,
  "price": 1050.00,
  "allPrices": [1050.00]
}
```

## 🔒 Segurança

- O serviço aceita requisições de qualquer origem (CORS aberto)
- Você pode adicionar autenticação via token se necessário

## 💰 Custo

- **Railway:** Gratuito (500 horas/mês)
- **Alternativas gratuitas:**
  - Render.com (gratuito)
  - Fly.io (gratuito)
  - Heroku (pago)

## 🆘 Problemas comuns

### "Port already in use"
Mude a porta no `.env`:
```
PORT=3001
```

### "Puppeteer timeout"
Aumente o timeout no código:
```javascript
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
```

### "Chrome not found"
No Railway, o Dockerfile já instala o Chrome automaticamente.

## 📞 Suporte

Se tiver problemas, verifique:
1. Os logs do Railway
2. Se a URL está acessível
3. Se o health check retorna OK
