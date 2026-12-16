# Nonna's Table: Restaurant System

A full-stack restaurant website for **Nonna's Table**, built for SODV2201. Customers can browse the menu, order for pickup or delivery, book tables and track their orders. The restaurant manages everything from an admin dashboard.

## Features

**Customers**
- Menu with photos, category tabs, search and filters, and badges for specials, popular dishes and dietary tags
- Cart that survives a page refresh, with 5% GST calculated by the server
- Pickup or delivery orders, an order confirmation page with live status tracking, and 1–5 feedback ratings
- Table reservations (the server assigns the smallest free table that fits the party)
- Profile page with order history and dietary / favourite-category preferences that pre-select the menu filters
- Built-in AI menu assistant that uses your preferences

**Admin**
- Orders: filter by status and move orders through Pending → Preparing → Ready → Completed
- Reservations: approve or cancel bookings
- Menu: add, edit, hide or delete items, including photos
- Analytics: sales and feedback overview

## Tech stack

- **Frontend:** React 19, React Router, Vite
- **Backend:** Node.js, Express 5, express-session (stored in MySQL), bcryptjs
- **Database:** MySQL 8

## Getting started

### Prerequisites
- Node.js 20+
- MySQL 8, running locally

### 1. Install dependencies
```bash
npm install
cd backend && npm install
```

### 2. Configure the backend
The project includes `backend/.env` with the settings used for development. Open it and make sure the values match your own MySQL setup:
```
DB_HOST=localhost
DB_USER=<your MySQL user>
DB_PASSWORD=<your MySQL password>
DB_NAME=restaurant_db
```
`backend/.env.example` shows the full list of settings (including `PORT` and `SESSION_SECRET`).

### 3. Set up the database
Create the database, then load the schema and sample data:
```bash
mysql -u <user> -p -e "CREATE DATABASE IF NOT EXISTS restaurant_db"
mysql -u <user> -p restaurant_db < restaurantDB.sql
```
Then, from `backend/`:
```bash
npm run migrate        # adds newer columns and tables
npm run seed           # loads the sample menu (only if the menu is empty)
node createAdmin.js    # creates the admin account
```
The admin login is `admin@restaurant.com` / `admin123`. Change this password before any real use.

### 4. Run it
In two terminals:
```bash
# Terminal 1: API on http://localhost:5000
cd backend && npm run dev

# Terminal 2: website on http://localhost:5173
npm run dev
```
The backend only accepts requests from `http://localhost:5173`, so keep the frontend on that port.

## Scripts

| Where | Command | What it does |
|---|---|---|
| root | `npm run dev` | Start the Vite dev server |
| root | `npm run build` | Production build into `dist/` |
| root | `npm run lint` | Run Oxlint |
| `backend/` | `npm run dev` | Start the API with auto-restart |
| `backend/` | `npm start` | Start the API |
| `backend/` | `npm run migrate` | Apply schema updates |
| `backend/` | `npm run seed` | Load the sample menu |

## Project structure

```
restaurant-system/
├── src/
│   ├── pages/         # Route-level pages (Home, Menu, Cart, Profile, Admin...)
│   ├── components/    # UI pieces; admin/ holds the dashboard tabs
│   ├── context/       # Auth, restaurant data, toasts and confirm dialog
│   ├── data/          # Restaurant info, pricing, order statuses
│   └── hooks/         # useLocalStorage
├── public/images/     # Menu photos
├── backend/
│   ├── routes/        # Express routes
│   ├── controllers/   # Request handlers
│   ├── services/      # Table assignment, AI replies
│   └── migrate.js     # Schema migrations
└── restaurantDB.sql   # Database dump
```
