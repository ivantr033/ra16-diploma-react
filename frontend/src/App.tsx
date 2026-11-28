import { HashRouter, Routes, Route, useParams } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { Header } from './components/Header';
import { Banner } from './components/Banner';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { AboutPage } from './pages/AboutPage';
import { ContactsPage } from './pages/ContactsPage';
import { ProductPage } from './pages/ProductPage';
import { CartPage } from './pages/CartPage';
import { NotFoundPage } from './pages/NotFoundPage';
import './App.css';

function ProductPageWrapper() {
  const { id } = useParams<{ id: string }>();
  return <ProductPage key={id} />;
}

export default function App() {
  return (
    <Provider store={store}>
      <HashRouter>
        <Header />
        <main className="container">
          <div className="row">
            <div className="col">
              <Banner />
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/catalog.html" element={<CatalogPage />} />
                <Route path="/catalog" element={<CatalogPage />} />
                <Route path="/about.html" element={<AboutPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contacts.html" element={<ContactsPage />} />
                <Route path="/contacts" element={<ContactsPage />} />
                <Route path="/catalog/:id" element={<ProductPageWrapper />} />
                <Route path="/cart.html" element={<CartPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </div>
          </div>
        </main>
        <Footer />
      </HashRouter>
    </Provider>
  );
}
