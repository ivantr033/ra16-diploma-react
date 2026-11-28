import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { submitOrder } from '../api/shopApi';
import type { CartItem, OrderPayload } from '../types/shop';
import type { RootState } from './index';

export const CART_STORAGE_KEY = 'bosa_noga_cart';

function isValidCartItem(value: unknown): value is CartItem {
    if (typeof value !== 'object' || value === null) return false;
    const item = value as Record<string, unknown>;
    return (
        typeof item.id === 'number' &&
        Number.isFinite(item.id) &&
        item.id > 0 &&
        typeof item.title === 'string' &&
        typeof item.size === 'string' &&
        item.size.trim() !== '' &&
        typeof item.count === 'number' &&
        Number.isInteger(item.count) &&
        item.count > 0 &&
        typeof item.price === 'number' &&
        Number.isFinite(item.price) &&
        item.price >= 0
    );
}

function loadCartFromStorage(): CartItem[] {
    try {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        if (!raw) return [];
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(isValidCartItem);
    } catch {
        return [];
    }
}

export const placeOrder = createAsyncThunk<
    void,
    { phone: string; address: string },
    { state: RootState; rejectValue: string }
>('cart/placeOrder', async ({ phone, address }, { getState, signal, rejectWithValue }) => {
    try {
        const cartItems = getState().cart.items;
        const payload: OrderPayload = {
            owner: { phone, address },
            items: cartItems.map((item) => ({
                id: item.id,
                price: item.price,
                count: item.count,
            })),
        };
        await submitOrder(payload, signal);
    } catch (err) {
        return rejectWithValue(
            err instanceof Error ? err.message : 'Ошибка при оформлении заказа'
        );
    }
});

interface CartState {
    items: CartItem[];
    orderLoading: boolean;
    orderError: string | null;
    orderSuccess: boolean;
}

const initialState: CartState = {
    items: loadCartFromStorage(),
    orderLoading: false,
    orderError: null,
    orderSuccess: false,
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addToCart(state, action: PayloadAction<CartItem>) {
            state.orderSuccess = false;
            state.orderError = null;
            const existing = state.items.find(
                (item) => item.id === action.payload.id && item.size === action.payload.size
            );
            if (existing) {
                existing.count += action.payload.count;
            } else {
                state.items.push(action.payload);
            }
        },
        removeFromCart(state, action: PayloadAction<{ id: number; size: string }>) {
            state.items = state.items.filter(
                (item) => !(item.id === action.payload.id && item.size === action.payload.size)
            );
        },
        resetOrderStatus(state) {
            state.orderSuccess = false;
            state.orderError = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(placeOrder.pending, (state) => {
                state.orderLoading = true;
                state.orderError = null;
                state.orderSuccess = false;
            })
            .addCase(placeOrder.fulfilled, (state) => {
                state.orderLoading = false;
                state.orderSuccess = true;
                state.items = [];
            })
            .addCase(placeOrder.rejected, (state, action) => {
                state.orderLoading = false;
                if (!action.meta.aborted) {
                    state.orderError = action.payload || 'Не удалось оформить заказ';
                }
            });
    },
});

export const { addToCart, removeFromCart, resetOrderStatus } = cartSlice.actions;
export default cartSlice.reducer;
