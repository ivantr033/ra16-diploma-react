import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById, clearProductDetails } from '../store/productSlice';
import { addToCart } from '../store/cartSlice';
import { Preloader } from '../components/Preloader';
import { ErrorAlert } from '../components/ErrorAlert';
import { NotFoundPage } from './NotFoundPage';
import { FALLBACK_SHOE_IMG, getSafeImageUrl } from '../utils/format';
import type { RootState, AppDispatch } from '../store';

export function ProductPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();

    const { item: product, loading, error, notFound } = useSelector(
        (state: RootState) => state.product
    );

    const [selectedSize, setSelectedSize] = useState<string | null>(null);
    const [quantity, setQuantity] = useState<number>(1);

    const rawId = id?.replace(/\.html$/, '') ?? '';
    const numericId = /^\d+$/.test(rawId) ? Number(rawId) : NaN;
    const isValidId = !Number.isNaN(numericId) && numericId > 0;

    useEffect(() => {
        if (!isValidId) return undefined;

        const promise = dispatch(fetchProductById(numericId));
        return () => {
            promise.abort();
            dispatch(clearProductDetails());
        };
    }, [isValidId, numericId, dispatch]);

    if (!isValidId || notFound) {
        return <NotFoundPage />;
    }

    if (loading) {
        return (
            <section className="catalog-item">
                <Preloader />
            </section>
        );
    }

    if (error) {
        return (
            <section className="catalog-item">
                <ErrorAlert
                    message={error}
                    onRetry={() => dispatch(fetchProductById(numericId))}
                />
            </section>
        );
    }

    if (!product) return null;

    const availableSizes = product.sizes.filter((s) => s.available);
    const imageSrc = getSafeImageUrl(product.images);

    const handleDecrease = () => {
        setQuantity((prev) => Math.max(1, prev - 1));
    };

    const handleIncrease = () => {
        setQuantity((prev) => Math.min(10, prev + 1));
    };

    const handleAddToCart = () => {
        if (!selectedSize) return;

        dispatch(
            addToCart({
                id: product.id,
                title: product.title,
                size: selectedSize,
                count: quantity,
                price: product.price,
            })
        );

        navigate('/cart.html');
    };

    return (
        <section className="catalog-item">
            <h2 className="text-center">{product.title}</h2>
            <div className="row">
                <div className="col-5">
                    <img
                        src={imageSrc}
                        className="img-fluid"
                        alt={product.title}
                        onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_SHOE_IMG;
                        }}
                    />
                </div>

                <div className="col-7">
                    <table className="table table-bordered">
                        <tbody>
                            <tr>
                                <td>Артикул</td>
                                <td>{product.sku || ''}</td>
                            </tr>
                            <tr>
                                <td>Производитель</td>
                                <td>{product.manufacturer || ''}</td>
                            </tr>
                            <tr>
                                <td>Цвет</td>
                                <td>{product.color || ''}</td>
                            </tr>
                            <tr>
                                <td>Материалы</td>
                                <td>{product.material || ''}</td>
                            </tr>
                            <tr>
                                <td>Сезон</td>
                                <td>{product.season || ''}</td>
                            </tr>
                            <tr>
                                <td>Повод</td>
                                <td>{product.reason || ''}</td>
                            </tr>
                        </tbody>
                    </table>

                    {availableSizes.length > 0 && (
                        <>
                            <div className="text-center">
                                <p>
                                    Размеры в наличии:{' '}
                                    {availableSizes.map((s) => (
                                        <button
                                            type="button"
                                            key={s.size}
                                            className={`catalog-item-size ${selectedSize === s.size ? 'selected' : ''
                                                }`}
                                            onClick={() => setSelectedSize(s.size)}
                                        >
                                            {s.size}
                                        </button>
                                    ))}
                                </p>

                                <p>
                                    Количество:{' '}
                                    <span className="btn-group btn-group-sm pl-2">
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            disabled={quantity <= 1}
                                            onClick={handleDecrease}
                                        >
                                            -
                                        </button>
                                        <span className="btn btn-outline-primary">{quantity}</span>
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            disabled={quantity >= 10}
                                            onClick={handleIncrease}
                                        >
                                            +
                                        </button>
                                    </span>
                                </p>
                            </div>

                            <button
                                type="button"
                                className="btn btn-danger btn-block btn-lg"
                                disabled={!selectedSize}
                                onClick={handleAddToCart}
                            >
                                В корзину
                            </button>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
