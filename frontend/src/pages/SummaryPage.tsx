import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { loadAcceptanceToken, setStep, submitCheckout } from '../features/checkout/checkoutSlice';
import { formatMoney, maskCard } from '../utils/card';

const BASE_FEE = 150000; // cents - matches backend default
const DELIVERY_FEE = 120000;

export function SummaryPage() {
  const dispatch = useAppDispatch();
  const { selectedProduct, quantity, customer, card, acceptanceToken, loading, error } = useAppSelector((s) => s.checkout);

  useEffect(() => {
    if (!acceptanceToken) dispatch(loadAcceptanceToken());
  }, [dispatch, acceptanceToken]);

  if (!selectedProduct) {
    return (
      <div className="page">
        <p>No hay producto seleccionado.</p>
        <button className="btn btn-primary" onClick={() => dispatch(setStep('PRODUCT'))}>Volver</button>
      </div>
    );
  }

  const productAmount = selectedProduct.priceInCents * quantity;
  const total = productAmount + BASE_FEE + DELIVERY_FEE;
  const canPay = !!acceptanceToken && !!card.number && !!customer.email && !loading;

  const handlePay = async () => {
    if (!acceptanceToken) return;
    await dispatch(submitCheckout({
      productId: selectedProduct.id,
      quantity,
      acceptanceToken,
      customer,
      card,
    }));
  };

  return (
    <div className="page summary-page">
      <div className="backdrop">
        <div className="backdrop-back">
          <button className="back-link" onClick={() => dispatch(setStep('PRODUCT'))}>← Volver al producto</button>
          <p className="eyebrow">Paso 3 de 5</p>
          <h1>Resumen de pago</h1>
          <p className="subtitle">Confirma los valores antes de pagar. El cargo se procesa de forma segura.</p>
          <div className="backdrop-customer">
            <p><strong>Entrega a:</strong> {customer.name}</p>
            <p>{customer.address}, {customer.city}</p>
            <p>{customer.email} · {customer.phone}</p>
          </div>
        </div>

        <div className="backdrop-front">
          <div className="summary-card">
            <div className="summary-header">
              <div>
                <p className="eyebrow">Detalle</p>
                <h2>{selectedProduct.name}</h2>
                <p className="muted">Cantidad: {quantity}</p>
              </div>
              <img src={selectedProduct.imageUrl} alt={selectedProduct.name} className="summary-thumb" />
            </div>

            <div className="summary-lines">
              <div className="summary-line">
                <span>Producto</span>
                <span>{formatMoney(productAmount)}</span>
              </div>
              <div className="summary-line">
                <span>Tarifa base</span>
                <span>{formatMoney(BASE_FEE)}</span>
              </div>
              <div className="summary-line">
                <span>Tarifa de envío</span>
                <span>{formatMoney(DELIVERY_FEE)}</span>
              </div>
              <div className="summary-line total">
                <span>Total</span>
                <span>{formatMoney(total)}</span>
              </div>
            </div>

            <div className="payment-method-box">
              <p className="eyebrow">Método de pago</p>
              <p className="payment-method-value">Tarjeta de crédito · {maskCard(card.number)}</p>
              <p className="muted small">Titular: {card.cardHolder || '—'}</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {!acceptanceToken && <div className="alert alert-warn">Obteniendo token de aceptación...</div>}
            {!card.number && (
              <div className="alert alert-warn">
                Por seguridad debes volver a ingresar la tarjeta para continuar.
                <button className="link-btn" onClick={() => dispatch(setStep('PRODUCT'))}>Volver</button>
              </div>
            )}

            <button className="btn btn-primary btn-block" onClick={handlePay} disabled={!canPay}>
              {loading ? 'Procesando pago...' : `Pagar ${formatMoney(total)}`}
            </button>
            <p className="secure-note">Al pagar aceptas el procesamiento seguro de la transacción.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
