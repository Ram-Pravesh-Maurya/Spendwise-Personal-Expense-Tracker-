# SpendWise – Personal Expense Tracker

A modern, responsive, and secure full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application designed for students and individuals to monitor their income, control expenses, plan monthly budgets, and visualize personal financial trends.

Created as a **3rd-year B.Tech CSE Mini Project**.

---

## 1. Project Objectives

- **Financial Awareness**: Help users, particularly college students, cultivate healthy spending habits by recording their inflows (scholarships, pocket money, freelancing) and outflows (food, travel, education, shopping).
- **Budget Discipline**: Empower users to establish monthly budgets with automatic progress tracking and instant alerts whenever spending exceeds the allocated target.
- **Data Security & Isolation**: Provide secure JWT-based authentication ensuring that every user only accesses their own financial transactions and budget records.
- **Visual Analytics**: Deliver actionable visual insights via interactive Recharts bar charts showing 6-month income vs. expense comparisons.
- **Beginner-Friendly Architecture**: Maintain a clear separation of concerns across models, controllers, routes, React components, and context providers for easy learning and evaluation.

---

## 2. Key Features

### User Authentication & Security
- **User Registration**: Form validation (name length, standard email formatting, $\ge 6$ character passwords), duplicate email prevention, and automatic password salting and hashing using `bcryptjs` (10 rounds).
- **User Login**: Secure credential verification generating a 7-day JSON Web Token (JWT).
- **Protected Routes**: Client-side `ProtectedRoute` guards ensuring unauthorized users are automatically redirected to the login page.
- **Session Persistence**: Local storage token sync with `/api/auth/me` background verification to maintain login sessions across page reloads.
- **Logout Action**: Clears tokens and cached user data, cleanly terminating the session.

### Expense & Income Management
- **Add Expense & Income**: Clean forms supporting titles, amounts, custom dates, descriptions, and predefined categories:
  - **Expense Categories**: *Food, Travel, Education, Shopping, Entertainment, Other*
  - **Income Categories**: *Pocket Money, Scholarship, Other*
- **View Records**: Dedicated tables with formatted amounts, category badges, and timestamps.
- **Edit Modal**: Dedicated popup modal prefilled with existing transaction data for quick updates.
- **Delete Confirmation**: Modal confirmation safeguard before permanently deleting an item.

### Financial Dashboard
- **Dynamic Summary Cards**: Real-time totals for:
  - **Total Income**: Lifetime earnings recorded.
  - **Total Expenses**: Lifetime spending recorded.
  - **Available Balance**: Computed dynamically via $\text{Available Balance} = \text{Total Income} - \text{Total Expenses}$.
- **Monthly Income vs. Expense Bar Chart**: Interactive bar chart built with **Recharts** displaying monthly cash flow comparisons.
- **Recent Transactions Table**: Displays the 5 most recent activities with direct navigation to full history.

### Monthly Budget Planning
- **Set & Update Budget**: Allows users to configure and update spending limits for any month and year.
- **Usage Metrics**: Live calculations of total monthly expenses, remaining balance ($\text{Limit} - \text{Expenses}$), and usage percentage.
- **Budget Exceeded Warning**: Visual warning banner triggered immediately when monthly spending exceeds the target limit.
- **Category Breakdown**: Percentage breakdown of spending by category for the selected month.

### Transaction History & Export
- **Search**: Real-time title search with debouncing.
- **Category Filter**: Filter records by specific category.
- **Type Filter**: Filter by *All*, *Income Only*, or *Expense Only*.
- **Sorting**: Toggle between *Newest First* and *Oldest First*.
- **CSV Export**: One-click download of all transaction history for spreadsheet analysis.

---

## 3. Technology Stack

### Frontend
- **React.js 19**: Modern component-based user interface.
- **Vite 8**: High-speed build tool and dev server.
- **React Router DOM v7**: Declarative routing and protected routes.
- **Bootstrap 5 & Bootstrap Icons**: Modern, responsive CSS framework and icon library.
- **Recharts**: Composable charting library built on React components.
- **Axios**: HTTP client with request interceptors for automatic JWT authorization injection.

### Backend
- **Node.js**: Server runtime environment.
- **Express.js**: REST API routing framework.
- **MongoDB**: NoSQL database for document-oriented storage.
- **Mongoose**: Object Data Modeling (ODM) library for MongoDB.
- **JSON Web Tokens (JWT)**: Stateless token-based authentication.
- **bcryptjs**: Cryptographic password hashing.
- **cors & dotenv**: Cross-origin resource sharing and environment management.

---

## 4. Folder Structure

```
personal expense tracker/
├── README.md
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB Mongoose connection configuration
│   ├── controllers/
│   │   ├── authController.js     # User registration, login, and profile (getMe)
│   │   ├── transactionController.js # Income & Expense CRUD operations
│   │   ├── dashboardController.js # Dynamic totals, formula balance, & Recharts data
│   │   └── budgetController.js   # Monthly limits, remaining calculations, & warnings
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT Bearer token protection middleware
│   ├── models/
│   │   ├── User.js               # User Schema (name, email, hashed password)
│   │   ├── Transaction.js        # Transaction Schema (userId, title, amount, type, category, date, desc)
│   │   └── Budget.js             # Budget Schema (userId, month, year, monthlyLimit)
│   ├── routes/
│   │   ├── authRoutes.js         # POST /register, POST /login, GET /me
│   │   ├── transactionRoutes.js  # GET, POST, PUT, DELETE /transactions
│   │   ├── dashboardRoutes.js    # GET /dashboard
│   │   └── budgetRoutes.js       # GET, POST /budget
│   ├── .env.example              # Template environment variables
│   ├── .env                      # Local server configuration
│   ├── package.json              # Backend scripts and dependencies
│   ├── server.js                 # Main Express server entry point
│   ├── test-auth.js              # Auth & security unit tests
│   ├── test-section3.js          # Business logic & calculation unit tests
│   └── test-e2e.js               # 13-point end-to-end integration test runner
└── frontend/
    ├── public/
    │   └── favicon.svg
    ├── src/
    │   ├── assets/               # Logos and icons
    │   ├── components/
    │   │   ├── Layout.jsx        # Dashboard layout shell (Sidebar + Navbar + Content)
    │   │   ├── Navbar.jsx        # Top header displaying user initials and live date
    │   │   ├── ProtectedRoute.jsx # Guard redirecting unauthenticated users to /login
    │   │   └── Sidebar.jsx       # Navigation sidebar with active highlight & logout
    │   ├── context/
    │   │   └── AuthContext.jsx   # Global authentication state, login, register, logout
    │   ├── pages/
    │   │   ├── Login.jsx         # Sign in page with error alerts
    │   │   ├── Register.jsx      # Create account page with validation alerts
    │   │   ├── Dashboard.jsx     # Financial summary cards, Recharts chart, recent items
    │   │   ├── Expenses.jsx      # Expense manager with add form & edit/delete modals
    │   │   ├── Income.jsx        # Income manager with add form & edit/delete modals
    │   │   ├── Budget.jsx        # Monthly budget targets, progress bars & warnings
    │   │   └── Transactions.jsx  # Complete transaction history with search, filter, sort & CSV export
    │   ├── services/
    │   │   └── api.js            # Axios instance with JWT Authorization Bearer interceptor
    │   ├── App.css               # Styling (white background, blue/purple accents, card shadows)
    │   ├── App.jsx               # Route declarations wrapped in AuthProvider & ProtectedRoute
    │   ├── index.css             # Base styles, typography, and scrollbars
    │   └── main.jsx              # React DOM entry point
    ├── index.html                # HTML entry point with Plus Jakarta Sans font
    ├── package.json              # Frontend scripts and dependencies
    └── vite.config.js            # Vite configuration
```

---

## 5. MongoDB Setup Guide

You can connect SpendWise to either **Local MongoDB** or **MongoDB Atlas (Free Cloud)**.

### Option A: Local MongoDB
1. Download and install [MongoDB Community Server](https://www.mongodb.com/try/download/community).
2. Ensure MongoDB is running locally on port `27017`.
3. In `backend/.env`, configure:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/spendwise
   ```

### Option B: MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free Shared Cluster (M0).
3. Under **Database Access**, create a user with username and password.
4. Under **Network Access**, allow access from anywhere (`0.0.0.0/0`).
5. Click **Connect** $\rightarrow$ **Drivers** and copy your URI.
6. Paste into `backend/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/spendwise?retryWrites=true&w=majority
   ```

---

## 6. Installation & Running Instructions

### Step 1: Clone and Enter the Directory
```bash
cd "personal expense tracker"
```

### Step 2: Set Up and Run the Backend Server
```bash
cd backend
npm install
npm run dev
```
- The backend server will run at: `http://localhost:5000`

To execute the complete 56-assertion automated test suite:
```bash
npm test
```

### Step 3: Set Up and Run the Frontend
In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
- The frontend web application will run at: `http://localhost:5173`

---

## 7. How to Test the Application

1. Open `http://localhost:5173` in your browser. Unauthenticated visits automatically redirect to `/login`.
2. Click **Create an account** and register a new user profile.
3. Upon registration, you will be redirected to the **Dashboard**.
4. Navigate to **Income** and add your monthly allowance or scholarship.
5. Navigate to **Expenses** and add expenses (e.g. food, books, travel).
6. Return to **Dashboard** to see live updated cards and the **Recharts Monthly Bar Chart**.
7. Navigate to **Budget**, set a monthly spending target, and view real-time remaining calculations or warnings.
8. Navigate to **Transactions** to search, filter by type or category, sort by date, and export records as a CSV file.
9. Click **Logout** from the sidebar to end the session.
