# Myreva Olfactives — E-Commerce Website

> Full-stack e-commerce platform for **Myreva Olfactives**, a luxury fragrance brand based in Pakistan.
> Built as a course project for **SEL-457 Software Design and Architecture** — Bahria University Karachi Campus.

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React + Vite + Tailwind CSS + Zustand   |
| Backend    | Node.js + Express                       |
| Database   | MongoDB Atlas (free tier)               |
| Auth       | JWT + bcrypt                            |
| Hosting    | Vercel (frontend) + Render (backend)   |

---

## Design Patterns

| Pattern      | Where Applied                                          | Location |
|--------------|--------------------------------------------------------|----------|
| **Observer** | Cart & Wishlist — Zustand stores notify all subscribers | `src/store/cartStore.js`, `wishlistStore.js` |
| **Strategy** | Product sorting & filtering — swappable algorithm objects | `src/patterns/strategies/index.js` |
| **Facade**   | Order placement — `OrderFacade.placeOrder()` hides 6 sub-systems | `src/patterns/facade/OrderFacade.js` |

---

## Features

### Customer-Facing
- Browse 10 luxury fragrances in grid or list view
- Filter by category (Homme / Femme / Unisex) with multi-category support
- Sort by price, name, or newest — each algorithm is a swappable Strategy object
- Live search across product names, inspiration, category, and tags
- Add to cart with size (55ml / 3ml) and quantity selection
- Wishlist with move-to-cart functionality
- Full checkout flow with shipping and billing address
- Sequential Order IDs in format `MYR-153`, `MYR-154`...
- Order confirmation screen with Google Maps embed, bank account details, and WhatsApp link
- Order history for logged-in users with live status updates
- Toast notifications on every action
- User registration and login

### Admin
- Protected `/admin` dashboard (requires `isAdmin: true` in MongoDB)
- Revenue stats, order counts by status
- Search and filter all orders
- One-click status updates: Pending → Paid → Dispatched → Delivered → Cancelled

---

## Prerequisites
- Node.js v18+
- npm
- MongoDB Atlas account (free tier)

---

## Project Structure

```
myreva-olfactives/
├── frontend/
│   ├── public/images/              ← 10 real product images
│   └── src/
│       ├── components/
│       │   ├── layout/             ← Navbar, Footer, ScrollToTop
│       │   ├── cart/               ← CartDrawer
│       │   ├── catalogue/          ← SearchBar
│       │   ├── ui/                 ← ToastContainer
│       │   └── auth/               ← ProtectedRoute, AdminRoute
│       ├── pages/
│       │   ├── HomePage.jsx
│       │   ├── CataloguePage.jsx   ← Strategy Pattern
│       │   ├── ProductDetailPage.jsx
│       │   ├── WishlistPage.jsx
│       │   ├── CheckoutPage.jsx    ← Facade Pattern
│       │   ├── OrderConfirmationPage.jsx
│       │   ├── OrderHistoryPage.jsx
│       │   ├── AdminPage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── RegisterPage.jsx
│       │   └── NotFoundPage.jsx
│       ├── store/
│       │   ├── cartStore.js        ← Observer Pattern (Subject)
│       │   ├── wishlistStore.js    ← Observer Pattern (Subject)
│       │   ├── authStore.js
│       │   └── toastStore.js
│       ├── patterns/
│       │   ├── strategies/
│       │   │   └── index.js        ← Strategy Pattern classes
│       │   └── facade/
│       │       └── OrderFacade.js  ← Facade Pattern + 6 sub-systems
│       ├── data/
│       │   └── products.js         ← All 10 products with real data
│       ├── config/
│       │   └── paymentConfig.js    ← Bank accounts, shipping fees
│       └── utils/
│           └── api.js              ← Axios instance with JWT interceptor
│
└── backend/
    └── src/
        ├── models/
        │   ├── User.js             ← name, email, password, isAdmin
        │   └── Order.js            ← orderId, items, status, customerInfo
        ├── routes/
        │   ├── auth.js             ← POST /register, POST /login
        │   ├── orders.js           ← POST /orders, GET /orders, GET /orders/:id
        │   ├── counter.js          ← GET /counter/next-order-id
        │   └── admin.js            ← GET /admin/orders, PATCH /admin/orders/:id/status, GET /admin/stats
        └── middleware/
            └── auth.js             ← protect (JWT), adminOnly (isAdmin check)
```

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Login, receive JWT |
| POST | `/api/orders` | — | Place a new order |
| GET  | `/api/orders` | JWT | Get logged-in user's orders |
| GET  | `/api/orders/:id` | — | Get single order by Order ID |
| GET  | `/api/counter/next-order-id` | — | Get next sequential Order ID |
| GET  | `/api/admin/orders` | JWT + isAdmin | Get all orders |
| PATCH | `/api/admin/orders/:id/status` | JWT + isAdmin | Update order status |
| GET  | `/api/admin/stats` | JWT + isAdmin | Get dashboard statistics |

---

## Order Status Flow

```
pending → paid → dispatched → delivered
                             ↘ cancelled (from any state via admin)
```

Updated by admin from the `/admin` dashboard in one click.

---

## Team

| Member | Role | Pattern / Area |
|--------|------|----------------|
| Muhammad Shayan Shakeel (TL) | Catalogue & Strategy | Strategy Pattern — filters, sorting, product data |
| Fatima Pervez | Cart & Observer | Observer Pattern — CartStore, WishlistStore, CartDrawer |
| Mehak Eeman | Checkout & Facade | Facade Pattern — OrderFacade, order routes, confirmation screen |
| Muhammad Zulqarnain | Auth, Shell & Deployment | Auth system, Navbar, Homepage, Netlify + Render deployment |

---

## Course Info

- **University:** Bahria University Karachi Campus
- **Department:** Software Engineering
- **Course:** SEL-457 — Software Design and Architecture
- **Instructor:** Engr. Sohaib Naseem
- **Semester:** BSE-4A, Spring 2026
