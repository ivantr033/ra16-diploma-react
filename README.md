# Итоговая pабота по модулю «React» — Интернет-магазин обуви «Bosa Noga»

Полнофункциональный интернет-магазин обуви с каталогом, фильтрацией по категориям, поиском, карточкой товара с выбором размеров, корзиной с сохранением в `localStorage` и оформлением заказа, разработанный на React 19, TypeScript 5, Redux Toolkit и React Router.

[![Build Status](https://github.com/ivantr033/ra16-diploma-react/actions/workflows/deploy.yml/badge.svg)](https://github.com/ivantr033/ra16-diploma-react/actions/workflows/deploy.yml)

## 🌐 Ссылка на развертывание (GitHub Pages)

* **Bosa Noga Store (Frontend):** [Открыть приложение](https://ivantr033.github.io/ra16-diploma-react/)

*(Примечание: для работы с API требуется запущенный локально backend-сервер на порту `7070` или настроенная переменная окружения `VITE_API_URL`).*

## ⚙️ Реализованные требования и технические характеристики

1. **Маршрутизация (React Router):** Реализованы все обязательные маршруты приложения: главная страница (`/`), каталог (`/catalog.html`), карточка товара (`/catalog/:id.html`), корзина (`/cart.html`), информационные страницы (`/about.html`, `/contacts.html`) и страница ошибки `404`.
2. **Архитектура Redux Toolkit (`createSlice` + `createAsyncThunk`):** Состояние разделено на модульные слайсы (`topSales`, `catalog`, `product`, `cart`) с независимыми индикаторами загрузки (`Preloader`) и обработкой сетевых ошибок с возможностью повторного запроса (`ErrorAlert`).
3. **Каталог, фильтрация и пагинация:** Реализована загрузка хитов продаж, динамическая фильтрация по категориям, сквозной поиск из шапки сайта и постраничная дозагрузка товаров по кнопке «Загрузить ещё» (`offset`).
4. **Карточка товара и корзина (`localStorage`):** Реализован выбор доступного размера, регулировка количества (от 1 до 10), фиксация цены на момент добавления в корзину, синхронизация позиций (`id + size`) с `localStorage` через middleware и отправка заказа (`POST /api/order`).

## 🛠️ Технологический стек

* **Фронтенд:** React 19, TypeScript 5, Redux Toolkit, React-Redux, React Router DOM, Bootstrap 4
* **Бэкенд:** Node.js (native HTTP server, порт `7070`)
* **Сборщик и CI/CD:** Vite, GitHub Actions (`gh-pages`)

## 🔧 Инструкция по локальному запуску

### 1. Запуск Backend (порт 7070)

```bash
cd backend
npm install
npm start
```

### 2. Запуск Frontend (порт 5173)

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```
