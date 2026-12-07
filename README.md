
# ♻️ ReUse AI – AI-Enabled Reuse & Resale Marketplace

A full-stack web-based reuse and resale marketplace designed to encourage sustainable shopping by connecting buyers and sellers through a simple, user-friendly platform.

ReUse AI allows users to explore second-hand products, create listings, upload product images, manage shopping carts, and place demo orders.

## 🚀 Latest Update

The project has received a major frontend and functionality update, including:

- 🎨 **Premium UI redesign** with a modern, clean, earthy color theme.
- 🔐 **User Authentication** with registration and login.
- 🛍️ **Product Marketplace** to explore available second-hand products.
- 📸 **Product Image Upload** with support for JPEG, PNG, and WebP.
- 🏷️ **Seller Listings** to create and manage product listings.
- 🛒 **Shopping Cart** to add and manage products.
- 📦 **Order Management** to view placed orders and order history.
- 💳 **Demo Checkout** to simulate the buying process without real payments.
- 📱 Improved navigation and user experience.

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Python
- FastAPI
- SQLAlchemy
- JWT Authentication

### Database
- PostgreSQL

## ✨ Key Features

### 👤 User Authentication
- Create a new account.
- Secure login using JWT authentication.
- Access account-related features.

### 🔍 Explore Products
- Browse available second-hand products.
- Explore products across different categories.
- View product details and images.

### 🏪 Sell Products
- Create new product listings.
- Add product descriptions, prices, and conditions.
- Upload product images.
- Manage your own listings.

### 🛒 Shopping Cart
- Add products to the cart.
- Review selected products.
- View the cart total.

### 📦 Orders
- Complete a simulated checkout.
- View order history.
- Track orders through the application.

## 📂 Project Structure

```text
REUSE PROJECT/
│
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── database.py
│   ├── schemas.py
│   ├── requirements.txt
│   └── uploads/
│
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── App.css
    │   └── ...
    ├── package.json
    └── index.html
```

*The structure may vary slightly depending on the latest project files.*

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/kapilanselvam101-del/AI-enabled-reuse-and-resale.git
cd AI-enabled-reuse-and-resale
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your PostgreSQL database and environment variables according to the project's backend configuration.

Start the backend:

```bash
python -m uvicorn main:app --reload
```

Backend API:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

If PowerShell blocks the npm command, use:

```powershell
npm.cmd run dev
```

Open the local URL displayed in the terminal, usually:

http://localhost:5173

## 🗄️ Database

ReUse AI uses PostgreSQL to store application data, including:

- User accounts
- Product listings
- Categories
- Cart information
- Orders and order items

A PostgreSQL database must be configured before running the application.

## 🔒 Security & Payment Information

- Authentication uses JWT tokens.
- Database credentials and secret keys should be stored in environment variables.
- Never upload `.env` files or private credentials to GitHub.
- Checkout currently uses a demo confirmation flow. No real money is charged.
- Real payment gateway integration and seller payouts are not yet implemented.

## 🔮 Future Enhancements

- AI-powered product recommendations.
- AI-based product categorization.
- Real payment gateway integration.
- Seller payout system.
- Product reviews and ratings.
- Advanced search and filtering.
- Deployment to a cloud hosting platform.

## 🎯 Project Objective

The main objective of ReUse AI is to promote sustainable consumption by making the buying and selling of pre-owned products easier and more accessible.

By encouraging the reuse of products, the platform aims to reduce unnecessary waste and support a circular economy.

## 👨‍💻 Developer

**Developed as a Full-Stack Development Project**

**Technologies:** React.js | FastAPI | Python | PostgreSQL

## 📄 License

This project is currently developed for educational and demonstration purposes.
