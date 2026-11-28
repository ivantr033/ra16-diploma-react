import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getProductDetails } from '../api/shopApi';
import type { ProductDetails } from '../types/shop';

export const fetchProductById = createAsyncThunk<
    ProductDetails,
    number,
    { rejectValue: string }
>('product/fetchProductById', async (id, { signal, rejectWithValue }) => {
    try {
        return await getProductDetails(id, signal);
    } catch (err) {
        return rejectWithValue(
            err instanceof Error ? err.message : 'Ошибка загрузки товара'
        );
    }
});

interface ProductState {
    item: ProductDetails | null;
    loading: boolean;
    error: string | null;
    notFound: boolean;
    currentRequestId: string | null;
}

const initialState: ProductState = {
    item: null,
    loading: false,
    error: null,
    notFound: false,
    currentRequestId: null,
};

const productSlice = createSlice({
    name: 'product',
    initialState,
    reducers: {
        clearProductDetails(state) {
            state.item = null;
            state.loading = false;
            state.error = null;
            state.notFound = false;
            state.currentRequestId = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchProductById.pending, (state, action) => {
                state.loading = true;
                state.error = null;
                state.notFound = false;
                state.item = null;
                state.currentRequestId = action.meta.requestId;
            })
            .addCase(fetchProductById.fulfilled, (state, action) => {
                if (state.currentRequestId !== action.meta.requestId) return;
                state.loading = false;
                state.item = action.payload;
                state.currentRequestId = null;
            })
            .addCase(fetchProductById.rejected, (state, action) => {
                if (state.currentRequestId !== action.meta.requestId) return;
                state.loading = false;
                state.currentRequestId = null;
                if (action.meta.aborted) return;

                if (action.payload === 'NOT_FOUND') {
                    state.notFound = true;
                } else {
                    state.error = action.payload || 'Не удалось загрузить информацию о товаре';
                }
            });
    },
});

export const { clearProductDetails } = productSlice.actions;
export default productSlice.reducer;
