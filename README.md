# Парсер товаров

Парсит товары с сайта rybalka-kazan.ru с фильтрацией по диапазону цен.

## Установка

```bash
npm install
```

## Компиляция

```bash
npm run build  # Компилирует TypeScript в JavaScript
npm run dev    # Компиляция в режиме watch
```

## Использование

```bash
npm start
```

Результаты сохраняются в `products.json`.

## Настройка диапазона цен

По умолчанию парсер ищет товары в диапазоне 5000-30000 руб.


```bash
MIN_PRICE=10000 MAX_PRICE=50000 npm start
```

Или измените значения в `parser/config.js`:
```javascript
PRICE_RANGE: {
  MIN: 10000,
  MAX: 50000
}
```

## Структура товаров

Каждый товар содержит:
- `name` - название
- `price` - цена в рублях
- `link` - ссылка на товар
- `image` - ссылка на изображение
