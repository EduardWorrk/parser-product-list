import puppeteer, { Browser, Page } from 'puppeteer';
import config from './config';

class BrowserManager {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private _launched = false;

  constructor() {}

  /**
   * Запуск браузера и инициализация страницы
   */
  async launch(): Promise<Page> {
    if (this._launched) {
      throw new Error('BrowserManager: browser already launched');
    }

    this.browser = await puppeteer.launch({
      headless: config.HEADLESS,
      ...config.BROWSER
    });

    this.page = await this.browser.newPage();

    await this._configurePage(this.page);

    this._launched = true;
    return this.page;
  }

  /**
   * Базовая конфигурация страницы (anti-detection, headers, viewport)
   * @private
   */
  async _configurePage(page: Page) {
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined
      });

      // Минимальная имитация chrome
      (window as any).chrome = {
        runtime: {}
      };

      // plugins / languages — частые сигналы ботов
      Object.defineProperty(navigator, 'plugins', {
        get: () => [1, 2, 3]
      });

      Object.defineProperty(navigator, 'languages', {
        get: () => ['ru-RU', 'ru']
      });
    });

    if (config.HTTP_HEADERS) {
      await page.setExtraHTTPHeaders(config.HTTP_HEADERS);
    }
  }

  /**
   * Переход на страницу
   * @param {string} url
   */
  async goto(url: string) {
    this._assertLaunched();

    await this.page!.goto(url, config.NAVIGATION as any);

    await this._postNavigationDelay();
    await this._validatePage();
  }

  /**
   * Проверка страницы на блокировки
   * @private
   */
  async _validatePage() {
    const title = await this.page!.title();

    if (/403|forbidden|access denied/i.test(title)) {
      throw new Error('Access blocked (403)');
    }

    const bodyText = await this.page!.evaluate(() =>
      (document.body as HTMLElement)?.innerText || ''
    );

    if (/captcha|cloudflare|ddos/i.test(bodyText)) {
      throw new Error('Bot protection detected (captcha / cloudflare)');
    }
  }

  /**
   * Задержка после навигации
   * @private
   */
  async _postNavigationDelay() {
    if (config.DELAYS?.AFTER_PAGE_LOAD) {
      await this._delay(config.DELAYS.AFTER_PAGE_LOAD);
    }
  }

  /**
   * Проверка состояния
   * @private
   */
  _assertLaunched() {
    if (!this.page || !this.browser) {
      throw new Error('BrowserManager: browser not launched');
    }
  }

  /**
   * Promise-based delay
   * @param {number} ms
   * @private
   */
  _delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Закрытие браузера
   */
  async close() {
    if (!this.browser) return;

    try {
      if (config.DELAYS?.BEFORE_CLOSE) {
        await this._delay(config.DELAYS.BEFORE_CLOSE);
      }
      await this.browser.close();
    } finally {
      this.browser = null;
      this.page = null;
      this._launched = false;
    }
  }

  /**
   * Получить текущую страницу
   */
  getPage(): Page {
    this._assertLaunched();
    return this.page!;
  }
}

export default BrowserManager;
