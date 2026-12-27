# Deploy to Vercel and Neon

The API and the storefront are two Vercel projects made from this one repository.

## 1. Database

Create a project on [Neon](https://neon.tech) and copy its **pooled** connection string.

## 2. API project

Import the repository in Vercel and keep the root directory as it is. Set these variables:

| Variable | Value |
|---|---|
| `SECRET_KEY` | A new random key, see `.env.example` |
| `DATABASE_URL` | The Neon connection string, for Production only |
| `ALLOWED_HOSTS` | The API's domain, such as `phimart-api.vercel.app` |
| `CORS_ALLOWED_ORIGINS` | The storefront's address, such as `https://phimart.vercel.app` |
| `FRONTEND_PROTOCOL` | `https` |
| `FRONTEND_DOMAIN` | The storefront's domain, such as `phimart.vercel.app` |
| `CRON_SECRET` | A second random key |
| `cloud_name`, `cloudinary_api_key`, `api_secret` | From Cloudinary, for product photos |
| `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD` | Optional, for online payment |

Production deployments run the database migrations. Preview deployments do not.

## 3. Storefront project

Import the same repository again, set the root directory to `frontend`, and set `VITE_API_URL` to the
API's address followed by `/api/v1`, such as `https://phimart-api.vercel.app/api/v1`.

## 4. Fill the shop

From your computer, with `DATABASE_URL` set to the Neon string:

```bash
python manage.py seed_demo --password "choose-one"
python manage.py createsuperuser
```

`seed_demo` adds sample products, the coupon `WELCOME10` and the customer `demo@example.com`. That
customer is never staff, so its password can be shared.
