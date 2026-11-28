export const FALLBACK_SHOE_IMG = `${import.meta.env.BASE_URL}img/products/sandals_myer.jpg`;

export function formatPrice(price: number): string {
    return `${price.toLocaleString('ru-RU')} руб.`;
}

export function getSafeImageUrl(images?: string[]): string {
    if (!images || images.length === 0) {
        return FALLBACK_SHOE_IMG;
    }

    const candidate = images[0].trim();
    const isSafeProtocol =
        candidate.startsWith('https://') ||
        candidate.startsWith('http://') ||
        candidate.startsWith('/') ||
        candidate.startsWith('./');

    return isSafeProtocol ? candidate : FALLBACK_SHOE_IMG;
}