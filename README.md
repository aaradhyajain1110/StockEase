# StockEase – Inventory Management System

StockEase is a MERN stack-based inventory management application designed to help users manage products, monitor stock levels, and identify items that need restocking.

It provides a dashboard to view inventory information, add and update products, delete products, and track stock availability.
> Track what you have, and what's running out.
## Project Description
 
Small businesses often track stock in notebooks or spreadsheets and only notice an item is missing when a customer asks for it. StockEase replaces that with a simple dashboard where you can add products, update quantities, see total stock value in ₹, and get a clear visual warning when an item is low or out of stock.
 

## Features and Functionality
 
- **Product management (CRUD):** add, view, edit and delete products.
- **Dashboard summary cards:** total products, total stock value (₹), low-stock count and out-of-stock count.
- **Stock level indicator:** every product shows a progress bar and a status pill (`In stock`, `Low`, `Out`).
- **Configurable low-stock alert:** each product has its own `lowStockThreshold` (default `10`).
- **Search:** filter by product name or description.
- **Category filter:** one-click category chips, generated automatically from existing products.
- **"Needs restock" filter:** shows only low and out-of-stock items.
- **Indian Rupee formatting:** prices shown with `en-IN` formatting (e.g. ₹1,20,000).
- **Delete confirmation dialog** and toast notifications for add, update and delete.
- **Friendly empty, loading and error states** (including a clear message when the backend is not running).
- **Backend validation and security:**
  - Request body validation (name, price, quantity, category, threshold)
  - MongoDB ObjectId format validation on all `/:id` routes
  - Field whitelisting to prevent mass-assignment (`req.body` is never passed straight to Mongoose)
- **Accessible UI:** native `<dialog>` modals, ARIA labels, focus styles and reduced-motion support.

## Technologies Used

| Technology | Purpose |
|---|---|
| MongoDB | Database |
| Express.js | Backend framework |
| React.js | Frontend development |
| Node.js | Server-side runtime |
| Mongoose | MongoDB object modelling |
| CSS | Frontend styling |
| Git & GitHub | Version control |

Application Architecture
 
```
┌──────────────────────┐   HTTP / JSON    ┌──────────────────────┐   Mongoose   ┌───────────┐
│  React + Vite (UI)   │ ───────────────▶ │  Express REST API    │ ───────────▶ │  MongoDB  │
│  localhost:5173      │ ◀─────────────── │  localhost:5000      │ ◀─────────── │           │
└──────────────────────┘                  └──────────────────────┘              └───────────┘
```
 
```
StockEase/
├── backend/
│   ├── models/
│   │   └── product.js          # Mongoose schema
│   ├── routes/
│   │   └── productRoutes.js    # CRUD + low-stock routes, validation
│   ├── server.js               # Express app + MongoDB connection
│   ├── package.json
│   └── .env                    # MONGO_URI, PORT (not committed)
├── frontend/
│   ├── public/                 # favicon and static assets
│   ├── src/
│   │   ├── App.jsx             # Dashboard, product form, delete dialog
│   │   ├── App.css             # Styles
│   │   └── main.jsx            # React entry point
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── screenshots/                # Images used in this README
└── README.md
```

### How It Works

1. The React frontend provides the inventory dashboard and product management interface.
2. The frontend communicates with the backend through REST APIs.
3. Express.js handles API requests and responses.
4. Mongoose interacts with MongoDB to store and retrieve product information.
5. The dashboard displays the latest inventory information.

## Backend API Endpoints

The backend exposes the following product endpoints:

| Method | Endpoint | Function |
|---|---|---|
| GET | `/` | Check API server status |
| GET | `/api/products` | Retrieve all products |
| GET | `/api/products/low-stock` | Retrieve low-stock products |
| POST | `/api/products` | Add a product |
| GET | `/api/products/:id` | Retrieve a product by ID |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a local MongoDB installation
- Git

### 1. Clone the repository

```bash
git clone https://github.com/aaradhyajain1110/StockEase.git
cd StockEase
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the backend folder.

```env
PORT=5000
# Option A: local MongoDB
MONGO_URI=mongodb://127.0.0.1:27017/stockease
 
# Option B: MongoDB Atlas (use your own username, password and cluster)
# MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/stockease?retryWrites=true&w=majority
```

Replace the MongoDB connection string with your own database URI. Do not upload your actual `.env` file to GitHub.

### 4. Start the backend

```bash
npm run dev
```

The backend should run at:

`http://localhost:5000`

### 5. Install frontend dependencies

Open another terminal from the main project folder:

```bash
cd frontend
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Screenshots

Add your application screenshots to `docs/screenshots/` and use the following references:

### Inventory Dashboard

![StockEase Dashboard](docs/screenshots/stockease-dashboard.webp)

### Backend API Response

![StockEase API Response](docs/screenshots/products-api.png)

The dashboard screenshot demonstrates the inventory summary, product listing, search, filtering, and stock status indicators.

The API screenshot demonstrates the product data returned by the backend.

### Screenshots of the AI workflow
 
**Starting the session:** asking CodeZero to explain the project and review the product routes.
 
![CodeZero prompt](screenshots/Screenshot_2026-12-11_215608.png)
 
**Project overview generated by CodeZero:** it described the architecture (`server.js`, `productRoutes.js`, `product.js`).
 
![Project overview](screenshots/Screenshot_2026-12-11_215628.png)
 
**Validation improvements:** summary of changes it made to the routes and the verification it performed.
 
![Validation changes](screenshots/Screenshot_2026-12-11_215725.png)
 
**Fixing mass assignment:** I flagged the raw `req.body` issue and CodeZero started fixing it with a field whitelist.
 
![Mass assignment fix](screenshots/Screenshot_2026-12-11_220509.png)
 
**Pushing to GitHub:** asking how to publish the project and receiving step-by-step options.
 
![GitHub push guidance](screenshots/Screenshot_2026-12-11_221432.png)
 
**Command approval prompt:** CodeZero asking permission before running `git config`, so each command stays under my control.
 
![Command approval](screenshots/Screenshot_2026-12-11_221440.png)
 
![Push options](screenshots/Screenshot_2026-12-11_221450.png)
 

## AI Development Experience – Code0

I used the Code0 VS Code extension as an AI-assisted development tool during the development of StockEase.

It helped me understand the existing application structure, review backend routes, identify validation improvements, and examine implementation changes.

### Development Activities Using Code0

**1. Project Understanding and Architecture Review**

- Asked Code0 to explain how the project works.
- Used it to understand the relationship between the Express server, product routes, Mongoose model, and MongoDB.
- Independently checked the running application and its backend structure.

**2. Product API Route Review**

- Used Code0 to review `backend/routes/productRoutes.js`.
- Asked it to identify potential problems in the existing product routes.
- Reviewed its suggestions against the existing API implementation.

**3. Input Validation Improvements**

- Used Code0 to assist with improving product request validation.
- Added an `isValid` import from Mongoose for ObjectId validation and a `validateProduct()` helper for request-body validation.
- Reviewed the resulting code and checked that the route file loaded without syntax errors.

**4. Error Handling and API Verification**

- Used Code0 to review validation logic and error handling across the product routes.
- Independently checked the running backend at `http://localhost:5000`.
- Tested the GET `/api/products` endpoint and confirmed that product records were returned from MongoDB.

**5. Git and GitHub Integration**
- Used Code0 to assist with understanding the Git workflow and preparing the StockEase project for GitHub.
- Took assistance with repository setup, tracking project files, staging changes, committing code, and synchronizing local changes with the remote GitHub repository.
- Reviewed Git commands and repository status during the process.
- Verified the repository and project files on GitHub after pushing the changes.

### Role of AI in Development

Code0 was used as a development assistant, not as a replacement for understanding the implementation.

I reviewed the suggested changes and checked the application and API behaviour during development.

## Testing and Verification

The following checks have been performed during development:

| Test | Status |
|---|---|
| Backend server startup | Verified |
| MongoDB product retrieval | Verified |
| GET `/api/products` response | Verified |
| Dashboard product display | Verified |
| Complete create, update and delete workflows | Further testing required |
| Invalid input and error scenarios | Further testing required |

## Future Improvements

- User authentication and authorization.
- Product stock movement history.
- Advanced inventory reports.
- Improved dashboard analytics.
- Deployment to a cloud hosting platform.

## GitHub Repository

**Repository:** https://github.com/aaradhyajain1110/StockEase

---

Developed as a MERN Stack Technical Assessment Project.
