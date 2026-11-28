import type { Category, ProductSummary, ProductDetails, OrderPayload } from '../types/shop';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:7070/api';

export async function getTopSales(signal?: AbortSignal): Promise<ProductSummary[]> {
    const response = await fetch(`${API_BASE_URL}/top-sales`, { signal });
    if (!response.ok) {
        throw new Error('Не удалось загрузить хиты продаж');
    }
    return response.json();
}

export async function getCategories(signal?: AbortSignal): Promise<Category[]> {
    const response = await fetch(`${API_BASE_URL}/categories`, { signal });
    if (!response.ok) {
        throw new Error('Не удалось загрузить категории каталога');
    }
    return response.json();
}

export interface ItemsQueryParams {
    categoryId?: number;
    offset?: number;
    q?: string;
}

export async function getCatalogItems(
    params: ItemsQueryParams = {},
    signal?: AbortSignal
): Promise<ProductSummary[]> {
    const url = new URL(`${API_BASE_URL}/items`);
    if (params.categoryId && params.categoryId !== 0) {
        url.searchParams.set('categoryId', String(params.categoryId));
    }
    if (params.offset && params.offset > 0) {
        url.searchParams.set('offset', String(params.offset));
    }
    if (params.q && params.q.trim() !== '') {
        url.searchParams.set('q', params.q.trim());
    }

    const response = await fetch(url.toString(), { signal });
    if (!response.ok) {
        throw new Error('Не удалось загрузить товары каталога');
    }
    return response.json();
}

export async function getProductDetails(
    id: number,
    signal?: AbortSignal
): Promise<ProductDetails> {
    const response = await fetch(`${API_BASE_URL}/items/${id}`, { signal });
    if (response.status === 404) {
        throw new Error('NOT_FOUND');
    }
    if (!response.ok) {
        throw new Error('Не удалось загрузить информацию о товаре');
    }
    return response.json();
}

export async function submitOrder(
    payload: OrderPayload,
    signal?: AbortSignal
): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal,
    });
    if (!response.ok) {
        throw new Error('Ошибка при оформлении заказа. Попробуйте ещё раз');
    }
}