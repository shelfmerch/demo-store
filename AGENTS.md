## Printify MERN Demo Store — agent handoff

### What this repo is
- **Goal**: demo e-commerce store that creates Printify products dynamically (blueprints/providers/variants), uploads artwork, publishes products, simulates checkout, pushes orders to Printify, and processes Printify webhooks.
- **Stack**: **MongoDB + Express (Node) + React (Vite) + Printify Open API**.
- **Top-level structure**:
  - `backend/`: Express API + Mongo persistence + Printify proxy + webhook receiver
  - `client/`: React/Vite UI (Tailwind) + cart + builder (Konva canvas editor)

### How to run (local dev)
- **Backend**:
  - `cd backend`
  - `npm install`
  - Start: `node server.js` (see “Gotchas”: no `dev` script currently)
  - Default URL: `http://localhost:5000`
- **Frontend**:
  - `cd client`
  - `npm install`
  - Start: `npm run dev`
  - Vite dev server runs on `http://localhost:3000` (configured in `client/vite.config.js`)

### Environment variables
Backend reads env from `backend/.env` (example in `backend/.env.example`):
- **`PORT`**: API port (defaults to 5000)
- **`MONGO_URI`**: Mongo connection string
- **`PRINTIFY_API_KEY`**: Printify personal access token (backend-only)
- **`PRINTIFY_SHOP_ID`**: Printify shop ID
- **`PRINTIFY_BASE_URL`**: usually `https://api.printify.com/v1`

### Backend architecture (where to look first)
- **Entrypoints**
  - `backend/server.js`: starts HTTP server, loads env
  - `backend/app.js`: builds the Express app, connects Mongo, mounts routes
- **DB**
  - `backend/config/db.js`: Mongoose connection
  - **Models**:
    - `backend/models/Product.js`: local product cache (Printify product id, variants, images)
    - `backend/models/Order.js`: order records + status updates from webhooks
    - `backend/models/Upload.js`: uploaded artwork records
    - `backend/models/Blueprint.js`: cached catalog blueprints
    - `backend/models/Design.js`: richer “design placement” schema (present but not currently wired into routes)
- **Routing**
  - `backend/routes/printifyRoutes.js`: `/api/printify/*`
  - `backend/routes/webhookRoutes.js`: `/api/webhooks/*`
- **Controllers**
  - `backend/controllers/printifyController.js`: catalog fetch, upload, product create, order create, webhook install
  - `backend/controllers/webhookController.js`: Printify webhook receiver (order status updates)
- **Printify API wrapper**
  - `backend/services/printifyService.js`: Axios client with `Authorization: Bearer ...` interceptor and thin API methods
- **Webhooks**
  - `backend/app.js` captures raw request bytes via `express.json({ verify })` and stores them on `req.rawBody` (intended for signature verification).
  - Actual handler: `POST /api/webhooks/printify` in `backend/controllers/webhookController.js` (signature validation is currently stubbed/commented).

### Frontend architecture (where to look first)
- **Entrypoints**
  - `client/src/main.jsx` → `client/src/App.jsx`
- **Routing**
  - `client/src/App.jsx` uses `react-router-dom` routes:
    - `/` → `Home`
    - `/admin/catalog` → `AdminCatalog`
    - `/admin/builder/:blueprintId` → `Builder`
    - `/cart` → `Cart`
    - `/checkout` → `Checkout`
    - `/orders` → `Orders`
- **API client**
  - `client/src/services/api.js`: Axios instance with `baseURL: '/api'`
  - `client/vite.config.js`: proxies `/api` → `http://localhost:5000`
- **Cart state**
  - `client/src/context/CartContext.jsx`: React context persisted to `localStorage` under `printify_demo_cart`
- **Builder/editor**
  - State: `client/src/store/useEditorStore.ts` (Zustand)
  - Canvas: `client/src/components/CanvasEditor.tsx` (react-konva)
  - Tools panel: `client/src/components/Toolbar.tsx`
  - Flow page: `client/src/pages/Builder.tsx`

### End-to-end flows (high signal)
- **Browse + add to cart**
  - UI: `client/src/pages/Home.jsx`
  - Data: `GET /api/printify/products` → `backend/controllers/printifyController.js#getProducts` (reads Mongo `Product`)
- **Pick blueprint → open builder**
  - UI: `client/src/pages/AdminCatalog.tsx` calls `GET /api/printify/catalog/blueprints`
  - Backend caches blueprints in Mongo `Blueprint` on first fetch.
- **Design → upload artwork → create product**
  - Builder triggers export via a `window.exportCurrentCanvas()` hook installed by `CanvasEditor`.
  - Upload step: `POST /api/printify/uploads/local` (multipart) → Printify `/uploads/images.json`
  - Create product: `POST /api/printify/products` → Printify `/shops/:shopId/products.json` and then stores Mongo `Product`
- **Checkout → create order → watch status**
  - Checkout: `client/src/pages/Checkout.jsx` posts `POST /api/printify/orders`
  - Orders view: `client/src/pages/Orders.jsx` polls `GET /api/printify/orders` every 10s
  - Webhook updates: `POST /api/webhooks/printify` upserts Mongo `Order.status`

### “Where do I change X?”
- **Add/modify backend endpoint**: `backend/routes/*` → `backend/controllers/*` → optionally `backend/services/printifyService.js`
- **Change Mongo persistence**: `backend/models/*` and write/read logic in controllers
- **Adjust product creation payload**: `client/src/pages/Builder.tsx` (payload) + `backend/controllers/printifyController.js#createProduct` (persistence mapping)
- **Webhook behavior / security**: `backend/app.js` (raw body) + `backend/controllers/webhookController.js`
- **Cart behavior**: `client/src/context/CartContext.jsx`

### Gotchas / known discrepancies
- **Backend start script mismatch**: root `README.md` mentions `npm run dev`, but `backend/package.json` currently only has a `test` script. Use `node server.js` unless you add a dev script.
- **Route mismatch: “/builder”**:
  - Root `README.md` references `/builder`
  - `Home.jsx` links to `/builder`
  - Actual router only defines `/admin/builder/:blueprintId` (and Navbar’s builder link is commented out).
- **Order shipping name fields likely won’t render**:
  - Backend stores `customerInfo: orderData.address_to` (Printify format uses `first_name`, `last_name`, …)
  - UI reads `order.customerInfo.firstName/lastName` (camelCase), so those may show blank until normalized.
- **Webhook signature validation is not enforced**: structure is present but commented; don’t treat this as production-secure.
- **`backend/modules/auth/` exists but is empty**: no auth module wired into `backend/app.js` yet.
- **Sensitive logging**: `backend/server.js` logs `MONGO_URI` at startup (fine for local demo, avoid for real deployments).

### Tips for webhook testing
- Webhook URL must be public (ngrok/cloudflared). Install via `POST /api/printify/webhooks/install` with JSON like `{ "url": "https://<public-host>" }`.
- If you implement signature verification, use `req.rawBody` from `backend/app.js` and compare against `x-printify-signature` (HMAC-SHA256).

