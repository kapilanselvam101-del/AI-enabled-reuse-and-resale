
# ♻️ ReUse AI – Sustainable Reuse & Resale Marketplace

A full-stack web application designed to promote sustainable shopping by connecting buyers and sellers through a digital reuse and resale marketplace.

ReUse AI allows users to list pre-owned products, discover items, upload product images, add products to their cart, and place demo orders.

---

## 🌱 Project Overview

ReUse AI aims to reduce waste and encourage a circular economy by making it easier for people to reuse and resell products.

Instead of throwing away unused items, users can give them a second life by selling them to someone who needs them.

---

## ✨ Features

### 👤 User Management
- User registration and login
- JWT-based authentication
- Personal user dashboard

### 🛍️ Marketplace
- Browse available products
- Explore product categories
- View product information
- Upload product images
- Create product listings
- View your own listings

### 🛒 Shopping
- Add products to cart
- View cart items and total price
- Demo checkout
- View order history

### 🎨 User Interface
- Modern responsive design
- Clean marketplace layout
- Product cards and category navigation
- Mobile-friendly interface

---

## 🧰 Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Frontend development server |
| CSS | Styling and responsive design |
| Python | Backend programming |
| FastAPI | REST API |
| PostgreSQL | Database |
| SQLAlchemy | Database ORM |
| JWT | Authentication |

---

## 📂 Project Structure

```text
REUSE PROJECT/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── requirements.txt
│   └── uploads/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   │
│   ├── public/
│   ├── package.json
│   └── index.html
│
├── README.md
└── .gitignore
```

---

## ⚙️ Installation and Setup

### 1. Prerequisites

Install the following software:

- Python 3
- Node.js and npm
- PostgreSQL
- Visual Studio Code
- Git

### 2. Clone the Repository

```bash
git clone https://github.com/kapilanselvam101-del/AI-enabled-reuse-and-resale.git
```

Navigate into the project:

```bash
cd AI-enabled-reuse-and-resale
```

### 3. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your PostgreSQL database connection using your local environment configuration.

Start the backend:

```bash
python -m uvicorn main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

If PowerShell blocks npm scripts on Windows, use:

```powershell
npm.cmd run dev
```

Frontend URL is displayed in the terminal, usually:

http://localhost:5173

---

## 🗄️ Database

ReUse AI uses PostgreSQL to store application data.

The database manages information such as:

- User accounts
- Product categories
- Product listings
- Shopping cart items
- Orders and order details

Configure your database credentials locally. Never upload passwords or secret environment variables to GitHub.

---

## 💳 Payment Information

The current checkout process is a **demo checkout**.

No real payment is processed and no actual money is transferred.

Real payment gateway integration is planned for a future version.

---

## 🚀 Future Enhancements

- AI-powered product recommendations
- AI-based product categorization
- Real payment gateway integration
- Seller payout system
- Product search and advanced filters
- Product ratings and reviews
- Notifications and messaging
- Deployment to a cloud platform

---

## 🎯 Project Goal

To encourage sustainable consumption by creating a convenient digital marketplace where unused products can find new owners.

**Reduce Waste. Reuse More. Build a Sustainable Future.**

---

## 👨‍💻 Developer

Developed as a full-stack development project using React, FastAPI, and PostgreSQL.

---

## 📜 License

This project is currently developed for educational and portfolio purposes.
## 🖥️ Application Screenshots

### Homepage

![ReUse AI Homepage](screenshots/homepage.png)