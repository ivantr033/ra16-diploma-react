export interface Category {
    id: number;
    title: string;
}

export interface ProductSize {
    size: string;
    available: boolean;
}

export interface ProductSummary {
    id: number;
    category: number;
    title: string;
    price: number;
    images: string[];
}

export interface ProductDetails extends ProductSummary {
    sku?: string;
    manufacturer?: string;
    color?: string;
    material?: string;
    reason?: string;
    season?: string;
    heelSize?: string;
    oldPrice?: number;
    sizes: ProductSize[];
}

export interface CartItem {
    id: number;
    title: string;
    size: string;
    count: number;
    price: number;
}

export interface OrderPayload {
    owner: {
        phone: string;
        address: string;
    };
    items: Array<{
        id: number;
        price: number;
        count: number;
    }>;
}
