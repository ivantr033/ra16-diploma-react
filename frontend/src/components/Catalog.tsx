import { useEffect, type FormEvent, type MouseEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchCategories,
    fetchInitialItems,
    fetchMoreItems,
    setSelectedCategory,
    setSearchQuery,
    resetCatalogFilters,
} from '../store/catalogSlice';
import { Preloader } from './Preloader';
import { ErrorAlert } from './ErrorAlert';
import { ProductCard } from './ProductCard';
import type { RootState, AppDispatch } from '../store';

interface CatalogProps {
    showSearch?: boolean;
    resetFiltersOnMount?: boolean;
}

export function Catalog({ showSearch = false, resetFiltersOnMount = false }: CatalogProps) {
    const dispatch = useDispatch<AppDispatch>();
    const {
        categories,
        categoriesLoading,
        categoriesError,
        selectedCategoryId,
        searchQuery,
        items,
        itemsLoading,
        itemsError,
        moreLoading,
        moreError,
        hasMore,
    } = useSelector((state: RootState) => state.catalog);

    useEffect(() => {
        if (categories.length > 1) return undefined;

        const promise = dispatch(fetchCategories());
        return () => {
            promise.abort();
        };
    }, [dispatch, categories.length]);

    useEffect(() => {
        if (resetFiltersOnMount) {
            dispatch(resetCatalogFilters());
        }
        const promise = dispatch(fetchInitialItems());
        return () => {
            promise.abort();
        };
    }, [dispatch, resetFiltersOnMount]);

    const handleCategoryClick = (
        e: MouseEvent<HTMLAnchorElement>,
        categoryId: number
    ) => {
        e.preventDefault();
        if (categoryId !== selectedCategoryId) {
            dispatch(setSelectedCategory(categoryId));
            dispatch(fetchInitialItems());
        }
    };

    const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        dispatch(fetchInitialItems());
    };

    return (
        <section className="catalog">
            <h2 className="text-center">Каталог</h2>

            {showSearch && (
                <form className="catalog-search-form form-inline" onSubmit={handleSearchSubmit}>
                    <input
                        className="form-control"
                        placeholder="Поиск"
                        value={searchQuery}
                        onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                    />
                </form>
            )}

            {categoriesLoading && <Preloader />}

            {!categoriesLoading && categoriesError && (
                <ErrorAlert
                    message={categoriesError}
                    onRetry={() => dispatch(fetchCategories())}
                />
            )}

            {!categoriesLoading && !categoriesError && (
                <ul className="catalog-categories nav justify-content-center">
                    {categories.map((cat) => (
                        <li key={cat.id} className="nav-item">
                            <a
                                className={`nav-link ${cat.id === selectedCategoryId ? 'active' : ''}`}
                                href="#"
                                onClick={(e) => handleCategoryClick(e, cat.id)}
                            >
                                {cat.title}
                            </a>
                        </li>
                    ))}
                </ul>
            )}

            {itemsLoading && <Preloader />}

            {!itemsLoading && itemsError && (
                <ErrorAlert message={itemsError} onRetry={() => dispatch(fetchInitialItems())} />
            )}

            {!itemsLoading && !itemsError && items.length === 0 && (
                <p className="text-center text-muted my-4">
                    По вашему запросу товаров не найдено.
                </p>
            )}

            {!itemsLoading && !itemsError && items.length > 0 && (
                <>
                    <div className="row">
                        {items.map((product) => (
                            <ProductCard key={product.id} product={product} isCatalogCard />
                        ))}
                    </div>

                    {moreLoading && <Preloader />}

                    {!moreLoading && moreError && (
                        <ErrorAlert message={moreError} onRetry={() => dispatch(fetchMoreItems())} />
                    )}

                    {hasMore && (
                        <div className="text-center mt-3">
                            <button
                                type="button"
                                className="btn btn-outline-primary"
                                disabled={moreLoading}
                                onClick={() => dispatch(fetchMoreItems())}
                            >
                                Загрузить ещё
                            </button>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}
