import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getTopSales } from '../api/shopApi';
import type { ProductSummary } from '../types/shop';

export const fetchTopSales = createAsyncThunk<ProductSummary[], void, { rejectValue: string }>('topSales/fetchTopSales', async (_, { signal, rejectWithValue }) => {
    try {
        return await getTopSales(signal);
    } catch (err) {
        return rejectWithValue(
            err instanceof Error ? err.message : 'Ошибка загрузки хитов продаж'
        );
    }
});

interface TopSalesState {
    items: ProductSummary[];
    loading: boolean;
    error: string | null;
    currentRequestId: string | null;
}

const initialState: TopSalesState = {
    items: [],
    loading: false,
    error: null,
    currentRequestId: null,
};

const topSalesSlice = createSlice({
    name: 'topSales',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchTopSales.pending, (state, action) => {
                state.loading = true;
                state.error = null;
                state.currentRequestId = action.meta.requestId;
            })
            .addCase(fetchTopSales.fulfilled, (state, action) => {
                if (state.currentRequestId !== action.meta.requestId) return;
                state.loading = false;
                state.items = action.payload;
                state.currentRequestId = null;
            })
            .addCase(fetchTopSales.rejected, (state, action) => {
                if (state.currentRequestId !== action.meta.requestId) return;
                state.loading = false;
                state.currentRequestId = null;
                if (!action.meta.aborted) {
                    state.error = action.payload || 'Ошибка сети при загрузке хитов продаж';
                }
            });
    },
});

export default topSalesSlice.reducer;
