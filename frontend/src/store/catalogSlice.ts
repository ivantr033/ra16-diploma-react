import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { getCategories, getCatalogItems } from '../api/shopApi';
import type { Category, ProductSummary } from '../types/shop';
import type { RootState } from './index';

const PAGE_SIZE = 6;
const ALL_CATEGORY: Category = { id: 0, title: 'Все' };

let initialItemsAbortController: AbortController | null = null;
let moreItemsAbortController: AbortController | null = null;

function createLinkedController(signal: AbortSignal): AbortController {
    const controller = new AbortController();
    if (signal.aborted) {
        controller.abort();
    } else {
        signal.addEventListener('abort', () => controller.abort(), { once: true });
    }
    return controller;
}

export const fetchCategories = createAsyncThunk<Category[], void, { rejectValue: string }>('catalog/fetchCategories', async (_, { signal, rejectWithValue }) => {
    try {
        const serverCategories = await getCategories(signal);
        return [ALL_CATEGORY, ...serverCategories];
    } catch (err) {
        return rejectWithValue(
            err instanceof Error ? err.message : 'Ошибка загрузки категорий'
        );
    }
});

export const fetchInitialItems = createAsyncThunk<
    ProductSummary[],
    void,
    { state: RootState; rejectValue: string }
>('catalog/fetchInitialItems', async (_, { getState, signal, rejectWithValue }) => {
    if (initialItemsAbortController) {
        initialItemsAbortController.abort();
    }
    if (moreItemsAbortController) {
        moreItemsAbortController.abort();
        moreItemsAbortController = null;
    }

    const controller = createLinkedController(signal);
    initialItemsAbortController = controller;

    try {
        const { selectedCategoryId, searchQuery } = getState().catalog;
        return await getCatalogItems(
            {
                categoryId: selectedCategoryId,
                q: searchQuery,
                offset: 0,
            },
            controller.signal
        );
    } catch (err) {
        return rejectWithValue(
            err instanceof Error ? err.message : 'Ошибка загрузки каталога'
        );
    }
});

export const fetchMoreItems = createAsyncThunk<ProductSummary[], void, { state: RootState; rejectValue: string }>('catalog/fetchMoreItems', async (_, { getState, signal, rejectWithValue }) => {
    if (moreItemsAbortController) {
        moreItemsAbortController.abort();
    }

    const controller = createLinkedController(signal);
    moreItemsAbortController = controller;

    try {
        const { selectedCategoryId, searchQuery, items } = getState().catalog;
        return await getCatalogItems(
            {
                categoryId: selectedCategoryId,
                q: searchQuery,
                offset: items.length,
            },
            controller.signal
        );
    } catch (err) {
        return rejectWithValue(
            err instanceof Error ? err.message : 'Ошибка при дозагрузке товаров'
        );
    }
});

interface CatalogState {
    categories: Category[];
    categoriesLoading: boolean;
    categoriesError: string | null;
    categoriesRequestId: string | null;
    selectedCategoryId: number;
    searchQuery: string;
    items: ProductSummary[];
    itemsLoading: boolean;
    itemsError: string | null;
    itemsRequestId: string | null;
    moreLoading: boolean;
    moreError: string | null;
    moreRequestId: string | null;
    hasMore: boolean;
}

const initialState: CatalogState = {
    categories: [ALL_CATEGORY],
    categoriesLoading: false,
    categoriesError: null,
    categoriesRequestId: null,
    selectedCategoryId: 0,
    searchQuery: '',
    items: [],
    itemsLoading: false,
    itemsError: null,
    itemsRequestId: null,
    moreLoading: false,
    moreError: null,
    moreRequestId: null,
    hasMore: true,
};

const catalogSlice = createSlice({
    name: 'catalog',
    initialState,
    reducers: {
        setSelectedCategory(state, action: PayloadAction<number>) {
            state.selectedCategoryId = action.payload;
            state.items = [];
            state.hasMore = true;
            state.itemsError = null;
            state.moreError = null;
            state.moreLoading = false;
            state.moreRequestId = null;
        },
        setSearchQuery(state, action: PayloadAction<string>) {
            state.searchQuery = action.payload;
        },
        applyHeaderSearch(state, action: PayloadAction<string>) {
            state.searchQuery = action.payload;
            state.selectedCategoryId = 0;
            state.items = [];
            state.hasMore = true;
            state.itemsError = null;
            state.moreError = null;
            state.moreLoading = false;
            state.moreRequestId = null;
        },
        resetCatalogFilters(state) {
            state.selectedCategoryId = 0;
            state.searchQuery = '';
            state.items = [];
            state.hasMore = true;
            state.itemsError = null;
            state.moreError = null;
            state.moreLoading = false;
            state.moreRequestId = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Categories
            .addCase(fetchCategories.pending, (state, action) => {
                state.categoriesLoading = true;
                state.categoriesError = null;
                state.categoriesRequestId = action.meta.requestId;
            })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                if (state.categoriesRequestId !== action.meta.requestId) return;
                state.categoriesLoading = false;
                state.categories = action.payload;
                state.categoriesRequestId = null;
            })
            .addCase(fetchCategories.rejected, (state, action) => {
                if (state.categoriesRequestId !== action.meta.requestId) return;
                state.categoriesLoading = false;
                state.categoriesRequestId = null;
                if (!action.meta.aborted) {
                    state.categoriesError = action.payload || 'Ошибка загрузки категорий';
                }
            })

            // Initial / filtered items
            .addCase(fetchInitialItems.pending, (state, action) => {
                state.itemsLoading = true;
                state.itemsError = null;
                state.moreError = null;
                state.moreLoading = false;
                state.moreRequestId = null;
                state.itemsRequestId = action.meta.requestId;
            })
            .addCase(fetchInitialItems.fulfilled, (state, action) => {
                if (state.itemsRequestId !== action.meta.requestId) return;
                state.itemsLoading = false;
                state.items = action.payload;
                state.hasMore = action.payload.length === PAGE_SIZE;
                state.itemsRequestId = null;
            })
            .addCase(fetchInitialItems.rejected, (state, action) => {
                if (state.itemsRequestId !== action.meta.requestId) return;
                state.itemsLoading = false;
                state.itemsRequestId = null;
                if (!action.meta.aborted) {
                    state.itemsError = action.payload || 'Ошибка загрузки товаров';
                }
            })

            // Load more items
            .addCase(fetchMoreItems.pending, (state, action) => {
                state.moreLoading = true;
                state.moreError = null;
                state.moreRequestId = action.meta.requestId;
            })
            .addCase(fetchMoreItems.fulfilled, (state, action) => {
                if (state.moreRequestId !== action.meta.requestId) return;
                state.moreLoading = false;
                state.moreRequestId = null;
                const existingIds = new Set(state.items.map((i) => i.id));
                const uniqueItems = action.payload.filter((i) => !existingIds.has(i.id));
                state.items.push(...uniqueItems);
                state.hasMore = action.payload.length === PAGE_SIZE;
            })
            .addCase(fetchMoreItems.rejected, (state, action) => {
                if (state.moreRequestId !== action.meta.requestId) return;
                state.moreLoading = false;
                state.moreRequestId = null;
                if (!action.meta.aborted) {
                    state.moreError = action.payload || 'Не удалось загрузить ещё товары';
                }
            });
    },
});

export const {
    setSelectedCategory,
    setSearchQuery,
    applyHeaderSearch,
    resetCatalogFilters,
} = catalogSlice.actions;
export default catalogSlice.reducer;
