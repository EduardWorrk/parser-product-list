import * as fs from 'fs';
import BrowserManager from './parser/browser';
import config from './parser/config';
import Parser, { Product } from './parser/parser';

async function parseProducts(): Promise<Product[]> {
  const browserManager = new BrowserManager();
  
  try {
    await browserManager.launch();
    await browserManager.goto(config.URL);
    // Валидация происходит внутри goto
    
    const parser = new Parser(browserManager.getPage(), config.URL);
    const products = await parser.parse(config.PRICE_RANGE);
    
    if (products.length === 0) {
      const html = await browserManager.getPage().content();
      fs.writeFileSync(config.DEBUG_FILE, html, 'utf8');
      console.log('Товары не найдены. HTML сохранен в', config.DEBUG_FILE);
    } else {
      products.sort((a, b) => a.price - b.price);
      fs.writeFileSync(config.OUTPUT_FILE, JSON.stringify(products, null, 2), 'utf8');
      console.log(`Найдено товаров: ${products.length}. Сохранено в ${config.OUTPUT_FILE}`);
    }
    
    return products;
  } catch (error) {
    console.error('Ошибка:', error instanceof Error ? error.message : String(error));
    throw error;
  } finally {
    await browserManager.close();
  }
}

if (require.main === module) {
  parseProducts()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Ошибка:', error);
      process.exit(1);
    });
}

export { parseProducts };

