import { useAppDispatch, useAppSelector } from '../app/hooks';
import { selectProduct, setQuantity, setStep } from '../features/checkout/checkoutSlice';
import { formatMoney } from '../utils/card';
import { PaymentModal } from '../components/PaymentModal';

export function ProductPage() {
  const dispatch = useAppDispatch();
  const { products, selectedProduct, quantity, loading, error, transactionResult, step } = useAppSelector((s) => s.checkout);

  const product = selectedProduct;
  const outOfStock = !product || product.stock.available <= 0;

  const handlePayClick = () => {
    if (!product || outOfStock) return;
    dispatch(setStep('PAYMENT'));
  };

  return (
    <div className="page product-page">
      <section className="page-intro">
        <p className="eyebrow">Producto seleccionado</p>
        <h1>Compra segura y rápida</h1>
        <p className="subtitle">Revisa el producto, el stock disponible y paga con tarjeta de crédito.</p>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && !product ? (
        <div className="skeleton-card">Cargando producto...</div>
      ) : (
        <div className="product-layout">
          <div className="product-card">
            <div className="product-image-wrap">
              {product?.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="product-image" loading="lazy" />
              ) : (
                <div className="product-image placeholder" />
              )}
              {product && (
                <span className={`stock-badge ${product.stock.available > 0 ? 'in' : 'out'}`}>
                  {product.stock.available > 0 ? `${product.stock.available} disponibles` : 'Agotado'}
                </span>
              )}
            </div>
            <div className="product-body">
              <p className="eyebrow">Producto</p>
              <h2 className="product-name">{product?.name || 'Sin producto'}</h2>
              <p className="product-description">{product?.description}</p>
              <div className="product-price-row">
                <span className="product-price">{product ? formatMoney(product.priceInCents) : '-'}</span>
                <span className="product-price-note">Precio unitario</span>
              </div>

              {products.length > 1 && (
                <div className="product-switcher">
                  <label className="field-label" htmlFor="product-select">Cambiar producto</label>
                  <select
                    id="product-select"
                    className="input"
                    value={product?.id || ''}
                    onChange={(e) => {
                      const p = products.find((x) => x.id === e.target.value);
                      if (p) dispatch(selectProduct(p));
                    }}
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="quantity-row">
                <label className="field-label">Cantidad</label>
                <div className="quantity-control">
                  <button type="button" className="qty-btn" onClick={() => dispatch(setQuantity(quantity - 1))} disabled={quantity <= 1}>−</button>
                  <span className="qty-value">{quantity}</span>
                  <button type="button" className="qty-btn" onClick={() => dispatch(setQuantity(quantity + 1))} disabled={!product || quantity >= product.stock.available}>+</button>
                </div>
              </div>

              <button className="btn btn-primary btn-block" onClick={handlePayClick} disabled={outOfStock}>
                <span className="btn-icon">💳</span>
                Pay with credit card
              </button>
              <p className="secure-note">Tus datos se usan solo para procesar esta compra.</p>
            </div>
          </div>

          {transactionResult && (
            <div className="last-tx-card">
              <p className="eyebrow">Última transacción</p>
              <p className="last-tx-status">Estado: <strong>{transactionResult.transaction.status}</strong></p>
              <p className="last-tx-ref">Ref: {transactionResult.transaction.reference}</p>
              <button className="btn btn-ghost" onClick={() => dispatch(setStep('RESULT'))}>Ver resultado</button>
            </div>
          )}
        </div>
      )}

      {product && step === 'PAYMENT' && (
        <PaymentModal
          onClose={() => dispatch(setStep('PRODUCT'))}
          onContinue={() => dispatch(setStep('SUMMARY'))}
        />
      )}
    </div>
  );
}
