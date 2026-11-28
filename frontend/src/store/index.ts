import { configureStore, combineReducers, type Middleware, } from '@reduxjs/toolkit';
import topSalesReducer from './topSalesSlice';
import catalogReducer from './catalogSlice';
import productReducer from './productSlice';
import cartReducer, { CART_STORAGE_KEY } from './cartSlice';

const rootReducer = combineReducers({
    topSales: topSalesReducer,
    catalog: catalogReducer,
    product: productReducer,
    cart: cartReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

const cartStorageMiddleware: Middleware<object, RootState> =
    (storeApi) => (next) => (action) => {
        const prevItems = storeApi.getState().cart.items;
        const result = next(action);
        const nextItems = storeApi.getState().cart.items;

        if (prevItems !== nextItems) {
            try {
                localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextItems));
            } catch {
                // Ignore storage quota or private mode errors
            }
        }

        return result;
    };

export const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(cartStorageMiddleware),
});

export type AppDispatch = typeof store.dispatch;
