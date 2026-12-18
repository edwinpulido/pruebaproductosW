import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { loadProducts, resetFlow, setStep } from '../features/checkout/checkoutSlice';
import { formatMoney } from '../utils/card';

export function ResultPage() {
  const dispatch = useAppDispatch();
  const { transactionResult, selectedProduct } = useAppSelector((s) => s.checkout);
  const tx = transactionResult?.transaction;

  useEffect(() => {
    // Refresh stock in background
    dispatch(loadProducts());
  }, [dispatch]);

  useEffect(() => {
    if (!tx) return;
    const timer = setTimeout(() => {
      dispatch(resetFlow());
      dispatch(setStep('PRODUCT'));
    }, 8000);
    return () => clearTimeout(timer);
  }, [tx, dispatch]);

  if (!tx) {
    return (
      <div className="page result-page">
        <div className="result-card">
          <h2>No hay resultado de pago</h2>
          <button className="btn btn-primary" onClick={() => dispatch(setStep('PRODUCT'))}>Volver al producto</button>
        </div>
      </div>
    );
  }

  const success = tx.status === 'APPROVED';
  const pending = tx.status === 'PENDING';

  return (
    <div className="page result-page">
      <div className={`result-card ${success ? 'success' : pending ? 'pending' : 'failed'}`}>
        <div className="result-icon">{success ? '✓' : pending ? '…' : '!'}</div>
        <p className="eyebrow">Paso 4 de 5</p>
        <h1>{success ? 'Pago aprobado' : pending ? 'Pago en proceso' : 'Pago no completado'}</h1>
        <p className="subtitle">
          {success
            ? 'Tu transacción fue procesada correctamente y el producto fue asignado para entrega.'
            : pending
              ? 'La transacción quedó pendiente. Puedes volver al producto y verificar el estado más tarde.'
              : 'La transacción no fue aprobada. No se realizó el descuento de stock.'}
        </p>

        <div className="result-details">
          <div className="result-row"><span>Estado</span><strong>{tx.status}</strong></div>
          <div className="result-row"><span>Referencia</span><strong>{tx.reference}</strong></div>
          <div className="result-row"><span>ID transacción</span><strong className="mono">{tx.id}</strong></div>
          {tx.providerTransactionId && <div className="result-row"><span>ID proveedor</span><strong className="mono">{tx.providerTransactionId}</strong></div>}
          <div className="result-row"><span>Total</span><strong>{formatMoney(tx.totalInCents)}</strong></div>
          <div className="result-row"><span>Producto</span><strong>{formatMoney(tx.productAmountInCents)}</strong></div>
          <div className="result-row"><span>Tarifa base</span><strong>{formatMoney(tx.baseFeeInCents)}</strong></div>
          <div className="result-row"><span>Envío</span><strong>{formatMoney(tx.deliveryFeeInCents)}</strong></div>
          {transactionResult?.delivery && (
            <div className="result-row"><span>Entrega</span><strong>{transactionResult.delivery.address}, {transactionResult.delivery.city}</strong></div>
          )}
          {selectedProduct && (
            <div className="result-row"><span>Stock disponible</span><strong>{transactionResult?.product?.availableStock ?? selectedProduct.stock.available}</strong></div>
          )}
        </div>

        <p className="muted small">Serás redirigido a la página del producto en unos segundos.</p>
        <button className="btn btn-primary btn-block" onClick={() => { dispatch(resetFlow()); dispatch(setStep('PRODUCT')); }}>
          Volver al producto
        </button>
      </div>
    </div>
  );
}
