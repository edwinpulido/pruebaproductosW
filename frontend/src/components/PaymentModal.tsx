import { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { setCard, setCustomer } from '../features/checkout/checkoutSlice';
import { detectCardBrand, formatCardNumber, isValidExpiry, luhnCheck } from '../utils/card';

interface Props {
  onClose: () => void;
  onContinue: () => void;
}

export function PaymentModal({ onClose, onContinue }: Props) {
  const dispatch = useAppDispatch();
  const { customer, card } = useAppSelector((s) => s.checkout);
  const [localCustomer, setLocalCustomer] = useState(customer);
  const [localCard, setLocalCard] = useState(card);
  const [touched, setTouched] = useState(false);

  const brand = useMemo(() => detectCardBrand(localCard.number), [localCard.number]);

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!localCustomer.name.trim()) e.name = 'Nombre requerido';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(localCustomer.email)) e.email = 'Correo inválido';
    if (localCustomer.phone.replace(/\D/g, '').length < 7) e.phone = 'Teléfono inválido';
    if (!localCustomer.address.trim()) e.address = 'Dirección requerida';
    if (!localCustomer.city.trim()) e.city = 'Ciudad requerida';

    const num = localCard.number.replace(/\s+/g, '');
    if (!/^\d{13,19}$/.test(num) || !luhnCheck(num)) e.number = 'Número de tarjeta inválido';
    if (!localCard.cardHolder.trim()) e.cardHolder = 'Nombre del titular requerido';
    if (!isValidExpiry(localCard.expMonth, localCard.expYear)) e.expiry = 'Fecha de expiración inválida';
    if (!/^\d{3,4}$/.test(localCard.cvc)) e.cvc = 'CVC inválido';
    return e;
  }, [localCustomer, localCard]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (Object.keys(errors).length > 0) return;
    dispatch(setCustomer(localCustomer));
    dispatch(setCard({ ...localCard, number: localCard.number.replace(/\s+/g, '') }));
    onContinue();
  };

  const setC = (patch: Partial<typeof localCustomer>) => setLocalCustomer((p) => ({ ...p, ...patch }));
  const setK = (patch: Partial<typeof localCard>) => setLocalCard((p) => ({ ...p, ...patch }));

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Pago con tarjeta">
      <div className="modal">
        <div className="modal-header">
          <div>
            <p className="eyebrow">Paso 2 de 5</p>
            <h3>Pago con tarjeta</h3>
            <p className="subtitle">Ingresa los datos de tu tarjeta y la información de entrega.</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>

        <form className="modal-body" onSubmit={submit}>
          <div className="form-section">
            <div className="section-title-row">
              <h4>Tarjeta de crédito</h4>
              <div className="brand-badges">
                <span className={`brand-badge ${brand === 'visa' ? 'active' : ''}`} aria-label="Visa">VISA</span>
                <span className={`brand-badge ${brand === 'mastercard' ? 'active' : ''}`} aria-label="Mastercard">
                  <span className="mc-circles"><span className="mc red" /><span className="mc orange" /></span>
                  <span className="mc-text">Mastercard</span>
                </span>
              </div>
            </div>

            <label className="field">
              <span className="field-label">Número de tarjeta</span>
              <input
                className={`input ${touched && errors.number ? 'input-error' : ''}`}
                placeholder="4242 4242 4242 4242"
                inputMode="numeric"
                autoComplete="cc-number"
                value={formatCardNumber(localCard.number)}
                onChange={(e) => setK({ number: e.target.value.replace(/\D/g, '').slice(0, 19) })}
              />
              {touched && errors.number && <span className="field-error">{errors.number}</span>}
            </label>

            <label className="field">
              <span className="field-label">Nombre del titular</span>
              <input
                className={`input ${touched && errors.cardHolder ? 'input-error' : ''}`}
                placeholder="Como aparece en la tarjeta"
                autoComplete="cc-name"
                value={localCard.cardHolder}
                onChange={(e) => setK({ cardHolder: e.target.value.toUpperCase() })}
              />
              {touched && errors.cardHolder && <span className="field-error">{errors.cardHolder}</span>}
            </label>

            <div className="field-row">
              <label className="field">
                <span className="field-label">Mes (MM)</span>
                <input className={`input ${touched && errors.expiry ? 'input-error' : ''}`} placeholder="MM" inputMode="numeric" maxLength={2} value={localCard.expMonth} onChange={(e) => setK({ expMonth: e.target.value.replace(/\D/g, '').slice(0, 2) })} />
              </label>
              <label className="field">
                <span className="field-label">Año (YY/AAAA)</span>
                <input className={`input ${touched && errors.expiry ? 'input-error' : ''}`} placeholder="YY" inputMode="numeric" maxLength={4} value={localCard.expYear} onChange={(e) => setK({ expYear: e.target.value.replace(/\D/g, '').slice(0, 4) })} />
              </label>
              <label className="field">
                <span className="field-label">CVC</span>
                <input className={`input ${touched && errors.cvc ? 'input-error' : ''}`} placeholder="123" inputMode="numeric" maxLength={4} value={localCard.cvc} onChange={(e) => setK({ cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })} />
              </label>
            </div>
            {touched && errors.expiry && <span className="field-error">{errors.expiry}</span>}
          </div>

          <div className="form-section">
            <h4>Información de entrega</h4>
            <label className="field">
              <span className="field-label">Nombre completo</span>
              <input className={`input ${touched && errors.name ? 'input-error' : ''}`} value={localCustomer.name} onChange={(e) => setC({ name: e.target.value })} placeholder="Tu nombre" />
              {touched && errors.name && <span className="field-error">{errors.name}</span>}
            </label>
            <label className="field">
              <span className="field-label">Correo</span>
              <input className={`input ${touched && errors.email ? 'input-error' : ''}`} type="email" value={localCustomer.email} onChange={(e) => setC({ email: e.target.value })} placeholder="correo@ejemplo.com" />
              {touched && errors.email && <span className="field-error">{errors.email}</span>}
            </label>
            <label className="field">
              <span className="field-label">Teléfono</span>
              <input className={`input ${touched && errors.phone ? 'input-error' : ''}`} inputMode="tel" value={localCustomer.phone} onChange={(e) => setC({ phone: e.target.value })} placeholder="3001234567" />
              {touched && errors.phone && <span className="field-error">{errors.phone}</span>}
            </label>
            <label className="field">
              <span className="field-label">Dirección</span>
              <input className={`input ${touched && errors.address ? 'input-error' : ''}`} value={localCustomer.address} onChange={(e) => setC({ address: e.target.value })} placeholder="Calle 123 #45-67" />
              {touched && errors.address && <span className="field-error">{errors.address}</span>}
            </label>
            <label className="field">
              <span className="field-label">Ciudad</span>
              <input className={`input ${touched && errors.city ? 'input-error' : ''}`} value={localCustomer.city} onChange={(e) => setC({ city: e.target.value })} placeholder="Bogotá" />
              {touched && errors.city && <span className="field-error">{errors.city}</span>}
            </label>
          </div>

          <p className="secure-note">Usa datos de tarjeta de prueba (sandbox). No se almacenan datos sensibles.</p>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">Continuar al resumen</button>
          </div>
        </form>
      </div>
    </div>
  );
}
