# FullStack Payment Checkout

Aplicación fullstack (SPA + API) para un flujo de compra con tarjeta de crédito, construida como prueba técnica.

## Stack

- **Frontend:** React + TypeScript + Vite, Redux Toolkit (estado global), CSS mobile-first (Flexbox/Grid).
- **Backend:** NestJS + TypeScript, Arquitectura Hexagonal (puertos y adaptadores), Railway Oriented Programming (Result) en casos de uso.
- **Base de datos:** PostgreSQL + Prisma (migraciones y seed).
- **Pruebas:** Jest (backend y frontend) con cobertura > 80%.
- **Integración de pagos:** API sandbox del proveedor de pagos (tokenización + transacción con tarjeta). Ver variables en `backend/.env.example`.

## Estructura

```
/backend   -> API NestJS (hexagonal)
/frontend  -> SPA React + Redux
/docker-compose.yml -> PostgreSQL local
```

### Backend (hexagonal)

```
backend/src/
  modules/
    products/      (domain, application, infrastructure)
    customers/
    transactions/
    deliveries/
    payments/      (adaptador al proveedor de pagos)
  shared/
    result/        (Result / ROP)
    errors/
    http/
    database/
```

- **Domain:** entidades y puertos (interfaces).
- **Application:** casos de uso (orquestación, ROP con `Result`).
- **Infrastructure:** controladores HTTP (delgados), repositorios Prisma, adaptador de pagos.

## Flujo funcional (5 pasos)

1. **Producto:** muestra producto, descripción, precio y stock disponible.
2. **Pago (modal):** captura datos de tarjeta (validación + detección Visa/Mastercard) y datos de entrega.
3. **Resumen (backdrop):** muestra monto del producto + tarifa base + tarifa de envío y botón de pago.
4. **Procesamiento:** crea transacción `PENDING` en backend, tokeniza tarjeta y crea transacción en el proveedor, actualiza estado, crea entrega y descuenta stock si es aprobada.
5. **Resultado:** muestra estado final y redirige a la página del producto con stock actualizado.

La app es resiliente al refresco: el estado del flujo se persiste en `localStorage` (sin guardar número/CVC completo de tarjeta).

## Modelo de datos

- **Product** (id, name, description, priceInCents, imageUrl)
- **Stock** (id, productId, available, reserved) — 1:1 con Product
- **Customer** (id, name, email, phone, address, city)
- **Transaction** (id, reference, customerId, productId, quantity, productAmountInCents, baseFeeInCents, deliveryFeeInCents, totalInCents, status[PENDING|APPROVED|DECLINED|ERROR|VOIDED], providerTransactionId, paymentMethod, lastError)
- **Delivery** (id, transactionId, customerId, address, city, status[PENDING|ASSIGNED|SHIPPED|DELIVERED])

Relaciones: Customer 1-N Transaction, Product 1-N Transaction, Transaction 1-1 Delivery, Product 1-1 Stock.

## API (endpoints)

Base URL local: `http://localhost:3001/api`  
Swagger: `http://localhost:3001/api/docs`

- `GET /api/products` — lista productos con stock
- `GET /api/products/:id` — detalle de producto
- `GET /api/stock` — lista stock
- `GET /api/stock/:productId` — stock por producto
- `POST /api/customers` — crea cliente
- `GET /api/customers/:id` — obtiene cliente
- `GET /api/payments/acceptance-token` — token de aceptación del proveedor
- `POST /api/transactions/checkout` — crea transacción PENDING, procesa pago y finaliza
- `GET /api/transactions/:id` — estado de transacción
- `GET /api/deliveries/:id` — entrega por id
- `GET /api/deliveries/transaction/:transactionId` — entrega por transacción

Colección Postman: `docs/postman_collection.json`.

## Configuración

### 1) Base de datos
```bash
docker compose up -d
```

### 2) Backend
```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```

### 3) Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:3001/api`

Para producción, define `VITE_API_URL` con la URL pública del backend (incluyendo `/api`) antes de compilar:

```bash
VITE_API_URL=https://TU_BACKEND/api npm run build
```

## Variables de entorno (backend)

Ver `backend/.env.example`. Las llaves del proveedor se configuran por entorno para sandbox (pruebas, sin dinero real).

- `DATABASE_URL`
- `PAYMENT_API_BASE_URL`
- `PAYMENT_PUBLIC_KEY`
- `PAYMENT_PRIVATE_KEY`
- `PAYMENT_INTEGRITY_SECRET`
- `BASE_FEE_IN_CENTS`
- `DELIVERY_FEE_IN_CENTS`

## Pruebas y cobertura

### Backend (Jest)
```bash
cd backend
npm run test:cov
```

Resultado:
- Test Suites: **18 passed**
- Tests: **50 passed**
- Cobertura (all files): **Statements 89.31% | Branches 66.66% | Functions 90.27% | Lines 93.76%**

### Frontend (Jest)
```bash
cd frontend
npm run test:cov
```

Resultado:
- Test Suites: **2 passed**
- Tests: **15 passed**
- Cobertura (scope probado: utils + checkout slice): **Statements 91.26% | Branches 66.66% | Functions 96.55% | Lines 98.11%**

## Seguridad

- Helmet + CORS restringido + validación de DTOs (`whitelist`, `forbidNonWhitelisted`).
- No se persisten datos sensibles de tarjeta (número/CVC no se guardan en localStorage; el backend no almacena tarjeta).
- Llaves/secretos por variables de entorno.
- Cálculo de firma de integridad en servidor para la transacción.

## Despliegue (AWS - recomendado)

- **Frontend (SPA):** S3 + CloudFront (HTTPS).
- **Backend:** ECS Fargate / Lambda (API) detrás de API Gateway o ALB.
- **DB:** RDS PostgreSQL.
- Configurar variables de entorno y CORS al dominio del frontend.

> Nota: el despliegue real requiere credenciales/cuenta AWS del propietario. El proyecto queda listo para desplegar con la configuración anterior.

## Notas

- No se incluye endpoint de creación de productos (el seed los carga).
- Los montos se manejan en centavos para evitar errores de precisión.
- El flujo de pago persiste la transacción en `PENDING` antes de llamar al proveedor y luego actualiza el resultado.
