# Nook Store

A responsive React and Vite storefront connected to the existing SECE e-commerce API. The frontend does not contain sample catalog records; products are read from the live backend.

## Run locally

1. Open this folder in VS Code.
2. Open **Terminal → New Terminal**.
3. Install dependencies and start Vite:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite (normally `http://localhost:5173`).

Useful checks:

```bash
npm run lint
npm run build
```

## Backend connection

The Vite API base URL is configured in `.env`:

`https://backend-sece-ecom-vybp.onrender.com`

To use another backend, change `VITE_API_BASE_URL` in `.env` and restart the Vite dev server. `.env` is ignored by Git; `.env.example` documents the required variable.

The backend requires authentication for catalog reads as well as seller operations. Register as a buyer or seller, then sign in. Registration follows the backend's username and password rules and returns a message, so the app takes new users to the login page rather than treating registration as a login.

The login token is held in browser `sessionStorage` and sent as a Bearer token to protected endpoints. It is removed when the user logs out or the backend rejects an expired/invalid token. The backend does not expose a profile endpoint; the account page shows only email, role, and ID claims present in its JWT.

Sellers can manage their own products from **Seller studio**. Product ownership is enforced by the backend; the frontend also limits the displayed seller listings to the signed-in seller. The API provides product title, price, and image URL, but no description, cart, order, or payment features are connected here.

## Main routes

- `/` — storefront home
- `/products` — authenticated live catalog, search, and price sorting
- `/products/:id` — live product details
- `/login` and `/register` — backend authentication
- `/seller` — seller-only product management
- `/profile` — token-backed account details and logout
