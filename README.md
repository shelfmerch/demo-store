# Printify MERN Demo Store

A fully functional, end-to-end demo e-commerce store integrating with the Printify Open API using the MERN stack (MongoDB, Express, React/Vite, Node.js). 

This project demonstrates how to dynamically fetch catalog items, upload artwork, dynamically generate and publish custom products using Printify blueprints and print providers, handle cart functionality, simulate a checkout, push orders to Printify, and listen for Printify webhooks.

## 📁 Project Structure

- **`backend/`**: Node.js & Express API serving Printify proxy endpoints and webhook listener.
- **`client/`**: React & Vite frontend with a clean, minimalist UI using TailwindCSS.

## 🚀 Setup Instructions

### 1. Prerequisites
- Node.js (v16+)
- MongoDB (running locally or a MongoDB Atlas URI)
- A [Printify Account](https://printify.com/) and an API Token
- A Printify Shop ID (found in your Printify dashboard settings or via API)

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (copy from `.env.example`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/printify-demo
   PRINTIFY_API_KEY=your_printify_personal_access_token
   PRINTIFY_SHOP_ID=your_printify_shop_id
   PRINTIFY_BASE_URL=https://api.printify.com/v1
   ```
4. Start the development server:
   ```bash
   npm run dev
   # OR
   node server.js
   ```
   The backend will run on `http://localhost:5000`.

### 3. Frontend Setup
1. Navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:3000` (or whatever Vite assigns, usually 5173). The frontend is configured to proxy `/api` requests to `http://localhost:5000`.

## 🧠 End-to-End Flow Demo

1. **Product Builder**: Go to `/builder`. 
   - Enter a title.
   - Select a Printify Blueprint and a Print Provider.
   - Provide an image URL (must be public) to upload artwork to Printify.
   - Click "Create Product". This dynamically calls Printify, publishes the product, and saves it to your MongoDB.
2. **Shop**: Go to `/` (Home).
   - Your newly created products will appear here.
   - Add them to your cart.
3. **Checkout**: Go to `/cart` -> Proceed to Checkout.
   - Fill in dummy shipping details.
   - "Pay" (simulated). This pushes the order directly to Printify API.
4. **Orders & Webhooks**:
   - Go to `/orders` to view your store's order history.
   - Orders begin in `created` status.
   - As Printify processes the order (sent-to-production, fulfilled, etc), the Webhook Listener on the backend updates the order status in real-time.

## 🔌 API Endpoints Exposed

- `GET /api/printify/shops`
- `GET /api/printify/catalog/blueprints`
- `GET /api/printify/catalog/providers/:blueprintId`
- `GET /api/printify/catalog/variants/:blueprintId/:providerId`
- `POST /api/printify/uploads`
- `POST /api/printify/products`
- `GET /api/printify/products`
- `POST /api/printify/orders`
- `GET /api/printify/orders`
- `POST /api/printify/webhooks/install`
- `POST /api/webhooks/printify` (Webhook receiver)

## 🛡 Security Note
- The API key exists ONLY on the backend.
- Webhook endpoints should be protected via HMAC signature verification in a true production environment.
