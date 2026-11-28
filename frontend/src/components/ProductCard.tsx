import { Link } from 'react-router-dom';
import { FALLBACK_SHOE_IMG, formatPrice, getSafeImageUrl } from '../utils/format';
import type { ProductSummary } from '../types/shop';

interface ProductCardProps {
    product: ProductSummary;
    isCatalogCard?: boolean;
}

export function ProductCard({ product, isCatalogCard = false }: ProductCardProps) {
    const imageSrc = getSafeImageUrl(product.images);

    return (
        <div className="col-4">
            <div className={`card ${isCatalogCard ? 'catalog-item-card' : 'h-100'}`}>
                <img
                    src={imageSrc}
                    className="card-img-top img-fluid"
                    alt={product.title}
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_SHOE_IMG;
                    }}
                />
                <div className="card-body d-flex flex-column justify-content-between">
                    <div>
                        <p className="card-text">{product.title}</p>
                        <p className="card-text">{formatPrice(product.price)}</p>
                    </div>
                    <div>
                        <Link to={`/catalog/${product.id}.html`} className="btn btn-outline-primary">
                            Заказать
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
