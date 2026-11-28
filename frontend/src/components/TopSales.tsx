import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTopSales } from '../store/topSalesSlice';
import { Preloader } from './Preloader';
import { ErrorAlert } from './ErrorAlert';
import { ProductCard } from './ProductCard';
import type { RootState, AppDispatch } from '../store';

export function TopSales() {
    const dispatch = useDispatch<AppDispatch>();
    const { items, loading, error } = useSelector((state: RootState) => state.topSales);

    useEffect(() => {
        const promise = dispatch(fetchTopSales());
        return () => {
            promise.abort();
        };
    }, [dispatch]);

    if (!loading && !error && items.length === 0) {
        return null;
    }

    return (
        <section className="top-sales">
            <h2 className="text-center">Хиты продаж!</h2>

            {loading && <Preloader />}

            {!loading && error && (
                <ErrorAlert message={error} onRetry={() => dispatch(fetchTopSales())} />
            )}

            {!loading && !error && items.length > 0 && (
                <div className="row">
                    {items.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </section>
    );
}
