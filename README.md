# Phimart

[![Backend](https://github.com/Athaher-Sayem/Phimart/actions/workflows/backend.yml/badge.svg)](https://github.com/Athaher-Sayem/Phimart/actions/workflows/backend.yml)
[![Frontend](https://github.com/Athaher-Sayem/Phimart/actions/workflows/frontend.yml/badge.svg)](https://github.com/Athaher-Sayem/Phimart/actions/workflows/frontend.yml)

An online shop with a Django REST Framework API and a React storefront. Customers browse, keep a
cart, order and follow their orders. Staff move orders from placed to delivered.

![The shop page with search, filters and products](docs/shop.png)

## What it does

- **Shop:** search, filter by category and price, sort. Filters live in the URL, so they can be shared.
- **Cart and orders:** one cart per customer, checked against stock. Orders can be cancelled until they ship.
- **Stock that stays correct:** checkout locks the products it sells, so two people cannot buy the last item.
- **Reviews and wishlist:** only customers who received a product can review it, once.
- **Coupons:** percent off, with an expiry date, minimum order and use limits. Staff create them in Django admin.
- **Accounts:** email login with JWT, profile and password change.
- **Staff:** sales chart, orders to handle, low stock and best sellers. Add and edit products and photos, and move orders forward.
- **Bangla and English:** switch in the menu. Staff pages, product data and messages from the API are in English.
- **Payment:** cash on delivery, or cards and mobile banking through SSLCommerz. An order counts as
  paid only after the shop has asked SSLCommerz itself and the amount and currency match.

## How it fits together

```mermaid
flowchart TD
    C[Customer] --> S[React storefront]
    T[Staff] --> S
    S -->|JWT| A[Django REST API]
    A --> P[Products and reviews]
    A --> B[Cart]
    B --> O[Checkout locks the stock]
    O --> Y{Payment}
    Y -->|cash on delivery| D[Order placed]
    Y -->|card or mobile| Z[SSLCommerz]
    Z --> V[The shop asks SSLCommerz: paid, same amount?]
    V --> D
    P --> DB[(PostgreSQL or SQLite)]
    D --> DB
    P --> I[Cloudinary photos]
```

## Stack

| Part | Built with |
|---|---|
| API | Python 3.12, Django 6, Django REST Framework, Djoser, SimpleJWT, PostgreSQL or SQLite |
| Storefront | React 19, Vite, Tailwind CSS, daisyUI, React Router |
| Images | Cloudinary |
| Tests | pytest, Playwright, GitHub Actions |

## Run it locally

You need Python 3.12 or newer and Node.js 22 or newer.

**API**

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env             # then set SECRET_KEY
python manage.py migrate
python manage.py loaddata fixtures/product_data.json
python manage.py createsuperuser
python manage.py runserver
```

**Storefront**, in a second terminal

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. API docs are at http://127.0.0.1:8000/swagger/.

### Online payment

Without extra setup the shop offers cash on delivery only. To try online payment, register a free
[SSLCommerz test store](https://developer.sslcommerz.com/registration/) and put its id and password
in `.env`. SSLCommerz must be able to reach the API to send its own confirmation, so on your own
computer an order is confirmed when the customer returns to the shop.

Online orders reserve stock. `python manage.py release_unpaid_orders` cancels orders left unpaid for
24 hours. On Vercel this runs once a day.

### Deploy

See [docs/DEPLOY.md](docs/DEPLOY.md) for Vercel and Neon.

## Tests

```bash
pytest                           # API
cd frontend
npx playwright install chromium  # first time only
npm run e2e                      # starts the API and storefront, then shops in a real browser
```

The last-item race test needs real row locks, so it runs only when `DATABASE_URL` points to PostgreSQL. CI does this.

## API

All paths start with `/api/v1`. Send the token as `Authorization: JWT <token>`.

| Endpoint | Method | Who |
|---|---|---|
| `/auth/users/`, `/auth/jwt/create/` | POST | Anyone |
| `/products/`, `/categories/` | GET | Anyone |
| `/products/`, `/categories/`, `/products/{id}/images/` | POST, PATCH, DELETE | Staff |
| `/products/{id}/reviews/` | GET, POST | Anyone reads, buyers write |
| `/wishlist/`, `/wishlist/{product_id}/` | GET, PUT, DELETE | Member |
| `/coupons/check/` | POST | Member; shows the discount on their cart |
| `/carts/` | POST | Member; returns their existing cart |
| `/carts/{id}/items/` | GET, POST, PATCH, DELETE | Cart owner |
| `/orders/` | GET, POST | Member sees their own, staff see all |
| `/orders/{id}/pay/` | POST | Buyer; returns the payment page |
| `/orders/{id}/cancel/` | POST | Buyer before paying, or staff before shipping |
| `/orders/{id}/update_status/` | PATCH | Staff |
| `/reports/sales/?days=30` | GET | Staff; 7, 30 or 90 days |

## How an order stays correct

Every order change goes through [`OrderService`](order/services.py). Checkout runs in one
transaction: it locks the cart, locks the products in a fixed order, checks stock, then writes the
order. Status only moves forward, and cancelling puts stock back once.

## License

[MIT](LICENSE)
