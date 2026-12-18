import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './app/hooks';
import { loadAcceptanceToken, loadProducts, refreshSelectedProduct } from './features/checkout/checkoutSlice';
import { ProductPage } from './pages/ProductPage';
import { SummaryPage } from './pages/SummaryPage';
import { ResultPage } from './pages/ResultPage';

export default function App() {
  const dispatch = useAppDispatch();
  const { step, selectedProduct, acceptanceToken } = useAppSelector((s) => s.checkout);

  useEffect(() => {
    dispatch(loadProducts());
    if (!acceptanceToken) dispatch(loadAcceptanceToken());
  }, [dispatch, acceptanceToken]);

  useEffect(() => {
    // Refresh selected product stock on mount (resilience / fresh stock)
    if (selectedProduct?.id) {
      dispatch(refreshSelectedProduct(selectedProduct.id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">◆</span>
          <span className="brand-name">Tienda</span>
        </div>
        <div className="step-indicator" aria-label="Progreso">
          {['Producto', 'Pago', 'Resumen', 'Resultado'].map((label, i) => {
            const stepMap = ['PRODUCT', 'PAYMENT', 'SUMMARY', 'RESULT'];
            const active = stepMap.indexOf(step) >= i;
            const current = stepMap[i] === step;
            return (
              <div key={label} className={`step-dot-wrap ${active ? 'active' : ''} ${current ? 'current' : ''}`}>
                <span className="step-dot">{i + 1}</span>
                <span className="step-label">{label}</span>
              </div>
            );
          })}
        </div>
      </header>

      <main className="app-main">
        {(step === 'PRODUCT' || step === 'PAYMENT') && <ProductPage />}
        {step === 'SUMMARY' && <SummaryPage />}
        {step === 'RESULT' && <ResultPage />}
      </main>

      <footer className="app-footer">
        <span>Pago seguro · Datos protegidos</span>
      </footer>
    </div>
  );
}
