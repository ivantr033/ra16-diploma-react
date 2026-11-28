import { useState, useEffect, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { removeFromCart, placeOrder, resetOrderStatus } from '../store/cartSlice';
import { Preloader } from '../components/Preloader';
import { ErrorAlert } from '../components/ErrorAlert';
import { formatPrice } from '../utils/format';
import type { RootState, AppDispatch } from '../store';

const PHONE_REGEX = /^\+?[\d\s\-()]{7,20}$/;

export function CartPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { items, orderLoading, orderError, orderSuccess } = useSelector(
        (state: RootState) => state.cart
    );

    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [agreement, setAgreement] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);

    useEffect(() => {
        return () => {
            dispatch(resetOrderStatus());
        };
    }, [dispatch]);

    const totalAmount = items.reduce(
        (sum, item) => sum + item.price * item.count,
        0
    );

    const handleOrderSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setValidationError(null);

        const trimmedPhone = phone.trim();
        const trimmedAddress = address.trim();

        if (!trimmedPhone || !trimmedAddress) {
            setValidationError('Пожалуйста, укажите телефон и адрес доставки.');
            return;
        }

        if (!PHONE_REGEX.test(trimmedPhone)) {
            setValidationError('Укажите корректный номер телефона.');
            return;
        }

        if (trimmedAddress.length < 5) {
            setValidationError('Укажите более подробный адрес доставки.');
            return;
        }

        if (!agreement) {
            setValidationError('Необходимо согласиться с правилами доставки.');
            return;
        }

        try {
            await dispatch(
                placeOrder({ phone: trimmedPhone, address: trimmedAddress })
            ).unwrap();
            setPhone('');
            setAddress('');
            setAgreement(false);
        } catch {
            // Order error is stored in Redux state (orderError)
        }
    };

    return (
        <>
            <section className="cart">
                <h2 className="text-center">Корзина</h2>

                {orderSuccess && (
                    <div className="alert alert-success text-center" role="alert">
                        Ваш заказ успешно оформлен! Спасибо за покупку в Bosa Noga.
                    </div>
                )}

                {items.length === 0 ? (
                    <p className="text-center text-muted">
                        Ваша корзина пуста. <Link to="/catalog.html">Перейти в каталог</Link>
                    </p>
                ) : (
                    <table className="table table-bordered">
                        <thead>
                            <tr>
                                <th scope="col">#</th>
                                <th scope="col">Название</th>
                                <th scope="col">Размер</th>
                                <th scope="col">Кол-во</th>
                                <th scope="col">Стоимость</th>
                                <th scope="col">Итого</th>
                                <th scope="col">Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, idx) => (
                                <tr key={`${item.id}-${item.size}`}>
                                    <td scope="row">{idx + 1}</td>
                                    <td>
                                        <Link to={`/catalog/${item.id}.html`}>{item.title}</Link>
                                    </td>
                                    <td>{item.size}</td>
                                    <td>{item.count}</td>
                                    <td>{formatPrice(item.price)}</td>
                                    <td>{formatPrice(item.price * item.count)}</td>
                                    <td>
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger btn-sm"
                                            disabled={orderLoading}
                                            onClick={() =>
                                                dispatch(removeFromCart({ id: item.id, size: item.size }))
                                            }
                                        >
                                            Удалить
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            <tr>
                                <td colSpan={5} className="text-right">
                                    Общая стоимость
                                </td>
                                <td colSpan={2}>{formatPrice(totalAmount)}</td>
                            </tr>
                        </tbody>
                    </table>
                )}
            </section>

            {items.length > 0 && (
                <section className="order">
                    <h2 className="text-center">Оформить заказ</h2>

                    {orderLoading && <Preloader />}

                    {!orderLoading && orderError && <ErrorAlert message={orderError} />}

                    {!orderLoading && validationError && (
                        <ErrorAlert message={validationError} />
                    )}

                    <div className="card" style={{ maxWidth: '30rem', margin: '0 auto' }}>
                        <form className="card-body" onSubmit={handleOrderSubmit}>
                            <fieldset disabled={orderLoading}>
                                <div className="form-group">
                                    <label htmlFor="phone">Телефон</label>
                                    <input
                                        type="tel"
                                        className="form-control"
                                        id="phone"
                                        placeholder="Ваш телефон"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="address">Адрес доставки</label>
                                    <input
                                        className="form-control"
                                        id="address"
                                        placeholder="Адрес доставки"
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                    />
                                </div>
                                <div className="form-group form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="agreement"
                                        checked={agreement}
                                        onChange={(e) => setAgreement(e.target.checked)}
                                    />
                                    <label className="form-check-label" htmlFor="agreement">
                                        Согласен с правилами доставки
                                    </label>
                                </div>
                                <button type="submit" className="btn btn-outline-secondary">
                                    Оформить
                                </button>
                            </fieldset>
                        </form>
                    </div>
                </section>
            )}
        </>
    );
}
