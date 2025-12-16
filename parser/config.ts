interface PriceRange {
  MIN: number;
  MAX: number;
}

interface Delays {
  AFTER_PAGE_LOAD: number;
  BEFORE_CLOSE: number;
}

interface BrowserConfig {
  slowMo: number;
  args: string[];
}

interface NavigationConfig {
  waitUntil: string;
  timeout: number;
}

interface Config {
  URL: string;
  PRICE_RANGE: PriceRange;
  HEADLESS: boolean;
  DELAYS: Delays;
  BROWSER: BrowserConfig;
  USER_AGENT: string;
  HTTP_HEADERS: Record<string, string>;
  NAVIGATION: NavigationConfig;
  OUTPUT_FILE: string;
  DEBUG_FILE: string;
}

const config: Config = {
  URL: process.env.PARSER_URL || 'https://rybalka-kazan.ru/product/',
  PRICE_RANGE: {
    MIN: 5000,
    MAX: 30000
  },
  HEADLESS: process.env.HEADLESS === 'true',
  DELAYS: {
    AFTER_PAGE_LOAD: parseInt(process.env.DELAY_AFTER_PAGE_LOAD || '15000', 10),
    BEFORE_CLOSE: parseInt(process.env.DELAY_BEFORE_CLOSE || '3000', 10)
  },
  BROWSER: {
    slowMo: 250,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-blink-features=AutomationControlled',
      '--disable-features=IsolateOrigins,site-per-process',
      '--window-size=1920,1080'
    ]
  },
  USER_AGENT: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  HTTP_HEADERS: {
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
    'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
    'Accept-Encoding': 'gzip, deflate, br',
    'Connection': 'keep-alive',
    'Upgrade-Insecure-Requests': '1',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
    'Sec-Fetch-User': '?1',
    'Cache-Control': 'max-age=0'
  },
  NAVIGATION: {
    waitUntil: 'networkidle2',
    timeout: 60000
  },
  OUTPUT_FILE: 'products.json',
  DEBUG_FILE: 'debug.html'
};

export default config;
