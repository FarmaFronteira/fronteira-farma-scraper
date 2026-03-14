import express from 'express';
import cors from 'cors';
import puppeteer from 'puppeteer';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// ============================================
// FUNÇÃO DE SCRAPING COM PUPPETEER
// ============================================

async function scrapePrice(url, supplierType) {
  let browser;
  
  try {
    console.log(`🌐 Iniciando scraping de: ${url}`);
    console.log(`🏭 Fornecedor: ${supplierType}`);
    
    // Iniciar Puppeteer
    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
    });

    const page = await browser.newPage();
    
    // Configurar user agent
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // Configurar viewport
    await page.setViewport({ width: 1920, height: 1080 });

    console.log('📡 Navegando para a página...');
    
    // Navegar para a página e aguardar até que a rede esteja ociosa
    await page.goto(url, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });

    console.log('⏳ Aguardando carregamento dos preços...');
    
    // Aguardar um pouco mais para garantir que o JavaScript carregou
    await page.waitForTimeout(3000);

    console.log('🔍 Procurando preços na página...');

    // Extrair todos os preços da página
    const prices = await page.evaluate(() => {
      const allPrices = [];
      
      // Estratégia 1: Buscar por elementos com classes do WooCommerce
      const wooCommercePrices = document.querySelectorAll(
        '.woocommerce-Price-amount, .amount, .price, .product-price'
      );
      
      wooCommercePrices.forEach(el => {
        const text = el.textContent.trim();
        const match = text.match(/R\$\s*([\d.,]+)/);
        if (match) {
          const priceStr = match[1].replace(/\./g, '').replace(',', '.');
          const price = parseFloat(priceStr);
          if (!isNaN(price) && price > 0 && price < 100000) {
            allPrices.push(price);
          }
        }
      });

      // Estratégia 2: Buscar por Schema.org JSON-LD
      const scripts = document.querySelectorAll('script[type="application/ld+json"]');
      scripts.forEach(script => {
        try {
          const data = JSON.parse(script.textContent);
          if (data.offers && data.offers.price) {
            const price = parseFloat(String(data.offers.price).replace(/\./g, '').replace(',', '.'));
            if (!isNaN(price) && price > 0 && price < 100000) {
              allPrices.push(price);
            }
          }
          if (data.offers && Array.isArray(data.offers)) {
            data.offers.forEach(offer => {
              if (offer.price) {
                const price = parseFloat(String(offer.price).replace(/\./g, '').replace(',', '.'));
                if (!isNaN(price) && price > 0 && price < 100000) {
                  allPrices.push(price);
                }
              }
            });
          }
        } catch (e) {
          // JSON inválido, ignorar
        }
      });

      // Estratégia 3: Buscar por meta tags
      const metaTags = document.querySelectorAll('meta[property*="price"], meta[name*="price"]');
      metaTags.forEach(meta => {
        const content = meta.getAttribute('content');
        if (content) {
          const price = parseFloat(content.replace(/\./g, '').replace(',', '.'));
          if (!isNaN(price) && price > 0 && price < 100000) {
            allPrices.push(price);
          }
        }
      });

      // Estratégia 4: Buscar por padrão R$ em todo o body
      const bodyText = document.body.innerText;
      const matches = bodyText.matchAll(/R\$\s*([\d.,]+)/g);
      for (const match of matches) {
        const priceStr = match[1].replace(/\./g, '').replace(',', '.');
        const price = parseFloat(priceStr);
        if (!isNaN(price) && price > 0 && price < 100000) {
          allPrices.push(price);
        }
      }

      return allPrices;
    });

    console.log(`📊 Preços encontrados: ${prices.length}`);
    console.log(`💰 Valores: ${prices.map(p => `R$ ${p.toFixed(2)}`).join(', ')}`);

    await browser.close();

    if (prices.length === 0) {
      console.error('❌ Nenhum preço encontrado na página');
      return { success: false, error: 'Nenhum preço encontrado na página' };
    }

    // Remover duplicatas e pegar o maior preço (geralmente é o preço do produto)
    const uniquePrices = [...new Set(prices)];
    const selectedPrice = Math.max(...uniquePrices);

    console.log(`✅ Preço selecionado: R$ ${selectedPrice.toFixed(2)}`);

    return {
      success: true,
      price: selectedPrice,
      allPrices: uniquePrices,
    };

  } catch (error) {
    console.error('❌ Erro durante o scraping:', error);
    
    if (browser) {
      await browser.close();
    }
    
    return {
      success: false,
      error: error.message,
    };
  }
}

// ============================================
// ENDPOINTS
// ============================================

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Fronteira Farma Scraper',
    version: '1.0.0',
  });
});

// Endpoint de scraping
app.post('/scrape-price', async (req, res) => {
  try {
    const { url, supplierType } = req.body;

    console.log('📥 Nova requisição de scraping recebida');
    console.log(`🔗 URL: ${url}`);
    console.log(`🏭 Fornecedor: ${supplierType}`);

    // Validações
    if (!url || !url.startsWith('http')) {
      return res.status(400).json({
        success: false,
        error: 'URL inválida',
      });
    }

    if (!supplierType || (supplierType !== 'CHICOTIRZE' && supplierType !== 'Zahra')) {
      return res.status(400).json({
        success: false,
        error: 'Tipo de fornecedor inválido',
      });
    }

    // Fazer scraping
    const result = await scrapePrice(url, supplierType);

    if (!result.success) {
      return res.status(400).json(result);
    }

    console.log('✅ Scraping concluído com sucesso');
    
    res.json(result);

  } catch (error) {
    console.error('❌ Erro no endpoint:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log('🚀 Fronteira Farma Scraper iniciado!');
  console.log(`📡 Servidor rodando na porta ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log('');
  console.log('Endpoints disponíveis:');
  console.log(`  GET  /health       - Health check`);
  console.log(`  POST /scrape-price - Fazer scraping de preço`);
  console.log('');
});
