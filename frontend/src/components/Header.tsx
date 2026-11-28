import { useState, useRef, type FormEvent } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { applyHeaderSearch, fetchInitialItems } from '../store/catalogSlice';
import type { RootState, AppDispatch } from '../store';

export function Header() {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const location = useLocation();
    const cartPositionsCount = useSelector((state: RootState) => state.cart.items.length);

    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [headerQuery, setHeaderQuery] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    const isOnCatalogPage =
        location.pathname === '/catalog.html' || location.pathname === '/catalog';

    const executeHeaderSearch = () => {
        const trimmed = headerQuery.trim();
        if (trimmed) {
            dispatch(applyHeaderSearch(trimmed));
            setHeaderQuery('');
            setIsSearchOpen(false);
            setIsMenuOpen(false);

            if (isOnCatalogPage) {
                dispatch(fetchInitialItems());
            } else {
                navigate('/catalog.html');
            }
        } else {
            setIsSearchOpen(false);
        }
    };

    const handleSearchIconClick = () => {
        if (!isSearchOpen) {
            setIsSearchOpen(true);
            setTimeout(() => inputRef.current?.focus(), 0);
        } else {
            executeHeaderSearch();
        }
    };

    const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        executeHeaderSearch();
    };

    const closeMenu = () => setIsMenuOpen(false);

    return (
        <header className="container">
            <div className="row">
                <div className="col">
                    <nav className="navbar navbar-expand-sm navbar-light bg-light">
                        <Link className="navbar-brand" to="/" onClick={closeMenu}>
                            <img src={`${import.meta.env.BASE_URL}img/header-logo.png`} alt="Bosa Noga" />
                        </Link>

                        <button
                            type="button"
                            className="navbar-toggler"
                            aria-controls="navbarMain"
                            aria-expanded={isMenuOpen}
                            aria-label="Переключить навигацию"
                            onClick={() => setIsMenuOpen((prev) => !prev)}
                        >
                            <span className="navbar-toggler-icon" />
                        </button>

                        <div className={`collapse navbar-collapse ${isMenuOpen ? 'show' : ''}`} id="navbarMain">
                            <ul className="navbar-nav mr-auto">
                                <li className="nav-item">
                                    <NavLink
                                        to="/"
                                        end
                                        onClick={closeMenu}
                                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                    >
                                        Главная
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink
                                        to="/catalog.html"
                                        onClick={closeMenu}
                                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                    >
                                        Каталог
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink
                                        to="/about.html"
                                        onClick={closeMenu}
                                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                    >
                                        О магазине
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink
                                        to="/contacts.html"
                                        onClick={closeMenu}
                                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                    >
                                        Контакты
                                    </NavLink>
                                </li>
                            </ul>

                            <div className="position-relative">
                                <div className="header-controls-pics">
                                    <button
                                        type="button"
                                        data-id="search-expander"
                                        aria-label="Поиск"
                                        className="header-controls-pic header-controls-search"
                                        onClick={handleSearchIconClick}
                                    />
                                    <Link
                                        to="/cart.html"
                                        onClick={closeMenu}
                                        aria-label="Корзина"
                                        className="header-controls-pic header-controls-cart"
                                    >
                                        {cartPositionsCount > 0 && (
                                            <div className="header-controls-cart-full">{cartPositionsCount}</div>
                                        )}
                                        <div className="header-controls-cart-menu" />
                                    </Link>
                                </div>

                                <form
                                    data-id="search-form"
                                    className={`header-controls-search-form form-inline ${isSearchOpen ? '' : 'invisible'
                                        }`}
                                    onSubmit={handleSearchSubmit}
                                >
                                    <input
                                        ref={inputRef}
                                        className="form-control"
                                        placeholder="Поиск"
                                        value={headerQuery}
                                        onChange={(e) => setHeaderQuery(e.target.value)}
                                    />
                                </form>
                            </div>
                        </div>
                    </nav>
                </div>
            </div>
        </header>
    );
}
