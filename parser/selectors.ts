interface Selectors {
  productContainers: string[];
  name: string[];
  price: string[];
  link: string[];
  image: string[];
}

// Универсальные селекторы для товаров
const universalSelectors: Selectors = {
  productContainers: [
    '.product-list > div'
  ],
  name: [
    '.name a',
    '.name',
    '[itemprop="name"]',
    'h3',
    'h2'
  ],
  price: [
    '.price span',
    '.price',
    '[itemprop="price"]',
    'span'
  ],
  link: [
    '.name a',
    '.image a',
    'a[href*="product_id"]',
    'a[href*="route=product"]'
  ],
  image: [
    '.image img',
    '[itemprop="image"]',
    'img[title]'
  ]
};

function getSelectors(customSelector: string | null = null): Selectors {
  if (customSelector) {
    return {
      ...universalSelectors,
      productContainers: [customSelector, ...universalSelectors.productContainers]
    };
  }
  return universalSelectors;
}

export { getSelectors };

