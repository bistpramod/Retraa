# Retraa

**Buy. Sell. Play Again.**

Retraa is a consumer-to-consumer gaming marketplace built for a BSc CSIT sixth-semester E-commerce project. Players in Nepal can list physical games, consoles, accessories and collectibles, buy from other players and track delivery. All prices are in whole Nepalese rupees (NPR).

**Academic simulation only.** The QR encodes descriptive text and the demo total. No money moves. Use invented delivery details, transaction references and screenshots.

![Retraa home page showing the eight categories and featured listings](docs/storefront.webp)

[Image credits and licences](client/public/credits.html) · [System architecture and ER diagram](docs/diagrams.md)

## Run locally

Use **Node.js 24 LTS** with its bundled npm. The root package installs the frontend, backend and embedded SQLite driver together. If you use nvm, `.nvmrc` selects Node 24.

```sh
git clone <repository-url> retraa
cd retraa
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) or the local address printed by Vite. Express listens on the loopback interface at port 4000. Vite forwards `/api` and `/uploads`, so all browser requests use the frontend's origin. Stop both processes with Ctrl+C.

No manual database setup, SQLite command-line installation, API keys or environment file is needed. After installation, the catalogue, images, fonts and QR generator work offline. If port 4000 is occupied, copy `.env.example` to `.env`, change `PORT` and restart.

## Demo accounts

| Use | Email | Password |
| --- | --- | --- |
| Admin | `admin@retraa.com` | `Admin123!` |
| Buyer | `buyer@retraa.com` | `Buyer123!` |
| Seller | `seller@retraa.com` | `Seller123!` |

These credentials are public and intended for the local demo only. Buyer and seller are examples of the same user role. Each registered user can both buy and sell.

### Five-minute viva walkthrough

1. Sign in as the seller and choose **Sell Your Gear**. List a console for NPR 9,000. For an example upload, choose `client/public/images/catalogue/advance.webp`. Open **My listings** to see the pending product.
2. Sign in as the admin. Under **Listings**, inspect the description and approve the item. The listing now appears in the marketplace.
3. As the buyer, search for the title, filter by condition, open the item and add it to the cart. Continue to checkout. Use a fictional phone such as `9800000000`, an example address, and a unique reference such as `CLASS-001`. A mock image is optional.
4. Open **My orders**. The order shows **Pending Verification** and the item is reserved. In the admin panel, open **Orders & payments**, refresh the list, inspect the reference and optional proof, and choose **Verify payment**.
5. Advance the order through Processing, Shipped, Out for Delivery and Delivered. Refresh the buyer’s timeline. Open **My listings → Sales history** as the seller to see the recorded sale.
6. To show the alternate outcome, reject a pending payment on another order. The order closes and its items become available again.

Use different browser profiles for simultaneous sessions, or log out and switch accounts. Tabs within the same profile share the login cookie. The account menu is in the upper right.

## Objectives and features

- Demonstrate C2C exchange. Individuals own the products and set their own prices. Retraa coordinates discovery, moderation, checkout and order tracking.
- Let a guest browse without logging in. Search by product name, filter by category, condition and price range, sort by newest or price, and save favourites on the device.
- Support PC, PlayStation, Xbox and Nintendo games, gaming consoles, gaming accessories, retro games and gaming collectibles. Conditions are Brand New, Like New, Good and Fair.
- Let sellers add a photograph, edit available listings, remove them and inspect sold products. Creating or editing a listing sends it for review. Removed listings are hidden, preserving order references.
- Give admins totals for users, listings, available and sold products, orders, pending and verified payments and deliveries. Admins can moderate listings, suspend and restore users, review payments and manage delivery. Suspension blocks authenticated requests and hides that seller's listings.
- Demonstrate why single-item inventory requires a transaction. Adding an item to a cart leaves it available to others until checkout succeeds.

## Commands and storage

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite and Express with Concurrently. Automatically create and seed the local database. |
| `npm test` | Run the integration tests in a temporary database with local test servers. |
| `npm run build` | Build the frontend into `client/dist`. |
| `npm start` | Start Express. After a build, open [http://127.0.0.1:4000](http://127.0.0.1:4000) to use the built site. Stop the dev server first. |
| `npm run db:reset` | Rebuild the local demo with its original data. |

> **Warning** — Stop the servers before running `npm run db:reset`. It deletes all development accounts, listings, orders, payments and uploaded files in this installation, then seeds fresh demo data. Browser favourites live separately in local storage.

On first startup, `server/database/db.js` runs the schema, inserts eight categories and seeds seven accounts, 31 listings and four sample orders. Initially 27 products are available, one is reserved and three are sold. The seed transaction sets SQLite's `user_version` once. Restarts preserve changes.

Every installation has its own `server/database/retraa.sqlite` and `server/uploads/demo` directory. Separate clones do not synchronise. The SQLite files, local secrets, build output, dependencies and uploads are ignored by Git. The schema, seed, 14 reusable hardware images and 17 original SVG catalogue illustrations are versioned. Image credits are also available from the footer.

## Stack and MVC design

The frontend uses React, React Router, Vite, plain CSS and a small React context. Express and Node.js implement the REST API. The server uses better-sqlite3, bcryptjs, JSON Web Tokens, Multer and Sharp. The interface bundles qrcode.react, Lucide, Inter and Outfit locally.

```text
client/
  index.html, vite.config.js
  public/             local images, fallback and credits
  src/
    pages/            home, market, product, account, checkout and admin views
    components/       layout, product cards, pixel icons and file input
    context/          signed-in user, cart, categories and saved items
    services/         fetch helper, shared formatting and display constants
    styles/           plain CSS including responsive rules
server/
  app.js, config.js   Express server, startup and local settings
  routes/             HTTP endpoints and access requirements
  middleware/         authentication, role checks, validation and uploads
  controllers/        request validation, actions and HTTP responses
  models/             catalogue queries and transactional order logic
  database/           schema.sql, db.js, seed.js and reset.js
  uploads/            generated product photos and private payment images
tests/                Node integration tests
docs/                 diagrams and storefront screenshot
package.json          single dependency list and scripts
package-lock.json     reproducible dependency versions
```

The **view** is the React interface. A **controller** receives a request after routing and authentication, validates fields and returns JSON. **Models** query SQLite and apply multi-step business rules. For example, the checkout controller validates the delivery address, then the order model reserves the products and writes the order inside one transaction. Short account and reporting queries live directly in their controllers.

## Database schema

The [Mermaid diagrams](docs/diagrams.md) show the relationships. The complete constraints and indexes are in [schema.sql](server/database/schema.sql). Timestamps are stored in UTC.

| Table | Purpose and constraints |
| --- | --- |
| `users` | Primary key `id`, name, unique username and email, password hash, role and active flag. |
| `categories` | Primary key `id` and unique category name. |
| `products` | Primary key `id`, seller and category foreign keys, title, description, price, condition, image, approval, stock status and featured flag. Each row represents one item. |
| `cart_items` | Composite primary key `(user_id, product_id)` prevents duplicate cart entries. |
| `orders` | Primary key `id`, buyer foreign key, delivery contact and address, server total and delivery stage. |
| `order_items` | Composite primary key `(order_id, product_id)`, seller foreign key and snapshots of title, image and price. |
| `payments` | Primary key `id`, unique order foreign key, method, unique reference, optional screenshot, status and reviewing admin. |

## Payment, inventory and delivery

The buyer chooses Demo QR. The browser generates a non-payable QR locally. It submits a simulated reference, optional screenshot and the cart the buyer reviewed. The server reads the authenticated buyer's actual cart, checks ownership, approval and stock, compares the reviewed item IDs and prices, and calculates the total from SQLite.

`BEGIN IMMEDIATE` obtains a write lock before those checks. Conditional updates reserve only available products. The order, item snapshots, pending payment and cart removal commit together. A stale cart, reserved listing or duplicate reference causes the transaction to roll back. A second buyer receives HTTP 409.

| Event | Listing | Payment | Delivery |
| --- | --- | --- | --- |
| Checkout | Reserved | Pending Verification | Order Placed |
| Admin verifies | Sold | Verified | Payment Verified |
| Admin rejects | Available | Rejected | Cancelled |
| Admin cancels before shipment | Available | Cancelled | Cancelled |
| Delivery finishes | Sold | Verified | Delivered |

The successful sequence is **Order Placed → Payment Verified → Processing → Shipped → Out for Delivery → Delivered**. The server prevents skipping steps. A reviewer cannot verify their own payment. Shipment closes the cancellation window. Delivered and cancelled orders are final. Reserved and sold products are locked against seller edits.

## REST API summary

All paths use the `/api` prefix. Requests normally use JSON. Send files with `multipart/form-data`. Login and registration set a 12-hour HTTP-only, SameSite cookie. Session checks use the account's current role and active flag from SQLite.

| Access | Method and path | Function |
| --- | --- | --- |
| Public | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | Register, sign in, clear session or read current account |
| Public | `GET /categories`, `GET /products`, `GET /products/:id` | Browse and inspect products |
| Signed in | `POST /products`, `PUT /products/:id`, `DELETE /products/:id` | Create, edit or remove an owned listing |
| Signed in | `GET /seller/listings`, `GET /seller/sales` | Read own stock and sales history |
| Signed in | `GET /cart`, `POST /cart`, `DELETE /cart/:id` | View, add by `product_id` or remove by product ID |
| Signed in | `POST /orders`, `GET /orders` | Submit checkout and payment together, or list own orders |
| Admin | `GET /admin/stats`, `GET /admin/users`, `PATCH /admin/users/:id` | Dashboard and account management |
| Admin | `GET /admin/products`, `PATCH /admin/products/:id`, `DELETE /admin/products/:id` | Review, approve, reject or remove listings |
| Admin | `GET /admin/orders`, `PATCH /admin/orders/:id` | Review all orders, move to the next stage or cancel |
| Admin | `GET /admin/payments/:id/screenshot`, `PATCH /admin/payments/:id` | View proof and verify or reject using the order ID |

Product queries support `q`, `category` (numeric ID), `condition`, `min`, `max`, `featured=1`, `limit` and `sort=newest`, `low` or `high`. For example, `/api/products?q=switch&min=5000&sort=low` lists matching available items from least expensive to most expensive.

Multer accepts one `image` for listings or an optional `screenshot` for checkout. Sharp checks the actual JPG, PNG or WebP content, limits the input to 25 megapixels and resizes it to at most 1,600 pixels per side. The file limit is 5 MB. Only product uploads are served publicly. Payment screenshots require an admin session.

## Verification

Run `npm test` from the project root. The tests cover catalogue startup, login, registration, roles, filters, uploads, seller ownership, moderation, carts, competing checkouts, payment proof, rollback, cancellation, delivery, account suspension, restart persistence, Vite's proxy and isolated production startup. Tests use disposable data and do not reset the local demo.

For a visual check, follow the walkthrough at desktop and phone widths. At small sizes, the admin tables scroll horizontally within their own containers. Run `npm run build` to check the Vite production bundle.

## Limitations and future work

- Delivery, payment review and cancellation are simulated. There is no banking, real shipping, escrow or refund processing. An admin manually handles pending reservations.
- SQLite and local files suit a classroom demo on one computer. Browsers need to refresh order and admin views to see changes from other sessions. Favourites belong to the browser profile.
- The development signing key is random on each API startup unless configured in `.env`. A restart can require another login. Credentials are hashed with bcryptjs.
- This project is designed for a local viva. With `NODE_ENV=production` the server requires a private `JWT_SECRET` of at least 32 bytes, uses secure cookies, separates its database and uploads, and creates categories only. A live deployment would also need HTTPS, a privately provisioned admin, login rate limits, backups and operational review. Never publish the demo credentials as a live service.
- Possible extensions include seller reviews, downloadable receipts, reservation expiry, order notifications and paginated search.
