// Script de teste para o scraper
// Execute com: node test.js

console.log('🧪 Testando servidor de scraping localmente...\n');

const testUrl = 'https://chicotirze.com/produto/kit-degusta-2/';
const supplierType = 'CHICOTIRZE';

console.log(`🔗 URL: ${testUrl}`);
console.log(`🏭 Fornecedor: ${supplierType}\n`);

console.log('📡 Fazendo requisição...\n');

fetch('http://localhost:3000/scrape-price', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    url: testUrl,
    supplierType: supplierType,
  }),
})
  .then(res => res.json())
  .then(data => {
    console.log('✅ RESULTADO:\n');
    console.log(JSON.stringify(data, null, 2));
    console.log('');
    
    if (data.success) {
      console.log('✅ SUCESSO! Preço encontrado: R$', data.price.toFixed(2));
      console.log('');
      console.log('📊 CÁLCULOS AUTOMÁTICOS:');
      console.log('');
      
      // Calcular preços CHICOTIRZE
      const basePr ice = data.price;
      const priceNoWarranty = basePrice + 400 + 450;
      const priceWithWarranty = basePrice + 600 + 450;
      const promoNoWarranty = priceNoWarranty - 200;
      const promoWithWarranty = priceWithWarranty - 200;
      
      console.log('💰 Preço Base:', `R$ ${basePrice.toFixed(2)}`);
      console.log('');
      console.log('📦 SEM GARANTIA:');
      console.log('  - Preço Final:', `R$ ${priceNoWarranty.toFixed(2)}`);
      console.log('  - Promocional:', `R$ ${promoNoWarranty.toFixed(2)}`);
      console.log('');
      console.log('🛡️  COM GARANTIA:');
      console.log('  - Preço Final:', `R$ ${priceWithWarranty.toFixed(2)}`);
      console.log('  - Promocional:', `R$ ${promoWithWarranty.toFixed(2)}`);
      console.log('');
      console.log('🎉 TESTE PASSOU! O scraper está funcionando corretamente!');
    } else {
      console.log('❌ ERRO:', data.error);
    }
  })
  .catch(err => {
    console.log('❌ ERRO NA REQUISIÇÃO:', err.message);
    console.log('');
    console.log('💡 DICA: Certifique-se de que o servidor está rodando:');
    console.log('   npm start');
  });
