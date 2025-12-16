import { Page } from 'puppeteer';
import { getSelectors } from './selectors';

export interface Product {
  name: string;
  price: number;
  link: string;
  image: string;
}

interface PriceRange {
  MIN: number;
  MAX: number;
}

class Parser {
  private page: Page;
  private url: string;
  private baseUrl: string;
  private selectors: ReturnType<typeof getSelectors>;

  constructor(page: Page, url: string) {
    if (!page) throw new Error('Parser: page is required');
    if (!url) throw new Error('Parser: url is required');

    this.page = page;
    this.url = url;
    this.baseUrl = new URL(url).origin;
    this.selectors = getSelectors();
  }

  /**
   * Парсинг списка товаров
   * @param {Object} priceRange
   * @param {number} priceRange.minPrice
   * @param {number} priceRange.maxPrice
   * @returns {Promise<Array<{name:string, price:number, link:string, image:string}>>}
   */
  async parse(priceRange: PriceRange = { MIN: 0, MAX: Infinity }): Promise<Product[]> {
    return this.page.evaluate(
      ({ selectors, baseUrl, minPrice, maxPrice }) => {
  
        const normalizeUrl = (url: string | null | undefined) => {
          if (!url) return '';
          if (url.startsWith('http')) return url;

          try {
            return new URL(url, baseUrl).href;
          } catch {
            return url;
          }
        };

        const extractText = (root: Element, selectorList: string[]) => {
          for (const selector of selectorList) {
            const el = root.querySelector(selector);
            if (!el) continue;

            const text = el.textContent?.trim();
            if (text) return text;
          }
          return '';
        };

        const extractPrice = (text: string) => {
          if (!text) return null;
          const value = Number(text.replace(/[^\d]/g, ''));
          return Number.isFinite(value) ? value : null;
        };

        /**
         * Поиск контейнеров товаров
         */
        const findProductContainers = () => {
          for (const selector of selectors.productContainers) {
            const nodes = document.querySelectorAll(selector);
            if (nodes.length) {
              return Array.from(nodes);
            }
          }
          return [];
        };

        /**
         * Fallback — поиск по ценам (ограниченный, без перебора *)
         */
        const findByPriceFallback = () => {
          const priceNodes = document.querySelectorAll(
            selectors.price.join(',')
          );

          const containers = new Set();

          priceNodes.forEach((priceEl: any) => {
            let current = priceEl;

            for (let i = 0; i < 4 && current; i++) {
              if (
                current.querySelector(
                  'h1, h2, h3, [class*="title"], [class*="name"]'
                )
              ) {
                containers.add(current);
                break;
              }
              current = current.parentElement;
            }
          });

          return Array.from(containers);
        };

        /**
         * Основная логика
         */
        const items = [];
        let productElements: any[] = findProductContainers();

        if (!productElements.length) {
          productElements = findByPriceFallback();
        }

        for (const element of productElements as any[]) {
          const name = extractText(element, selectors.name);
          if (!name) continue;

          const priceText = extractText(element, selectors.price);
          const price = extractPrice(priceText);

          if (!price || price < minPrice || price > maxPrice) continue;

          const linkEl = element.querySelector(selectors.link[0]);
          const imageEl = element.querySelector(selectors.image[0]);

          items.push({
            name,
            price,
            link: normalizeUrl(linkEl?.href),
            image: normalizeUrl(
              imageEl?.src || imageEl?.getAttribute('data-src')
            )
          });
        }

        return items;
      },
      {
        selectors: this.selectors,
        baseUrl: this.baseUrl,
        minPrice: priceRange.MIN || 0,
        maxPrice: priceRange.MAX || Infinity
      }
    );
  }
}

export default Parser;
