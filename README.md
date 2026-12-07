# ♻ ReUse AI – AI-Enabled Reuse and Resale Marketplace

ReUse AI is a full-stack marketplace application designed to encourage reuse by allowing users to buy and sell pre-owned products.

The platform provides a simple interface for discovering products, listing unused items, managing shopping carts, and placing demo orders.

## ✨ Features

- User registration and login
- Product marketplace
- Product categories
- Add and manage product listings
- Product image uploads
- Shopping cart
- Order management
- Demo checkout (no real money is charged)
- PostgreSQL database integration
- Responsive React interface

## 🛠 Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Backend | Python FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| API Testing | FastAPI Swagger UI |

## 📁 Project Structure

```text
REUSE PROJECT/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── security.py
│   ├── init_db.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## ⚙ Requirements

Install the following software:

- Python 3.10 or newer
- Node.js and npm
- PostgreSQL
- Visual Studio Code

## 🚀 Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/kapilanselvam101-del/AI-enabled-reuse-and-resale.git
cd AI-enabled-reuse-and-resale
```

### 2. Configure PostgreSQL

Install and start PostgreSQL.

Create a database and configure the database connection in:

```text
backend/database.py
```

Use your own local PostgreSQL credentials. Never commit database passwords or secret keys.

### 3. Start the backend

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start FastAPI:

```bash
uvicorn main:app --reload
```

Backend:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 4. Start the frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start React:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

http://localhost:5173

## 🧪 Testing

- Register a new account.
- Log in.
- Browse marketplace categories.
- Add a product listing.
- Upload a product image.
- Add products to the cart.
- Complete a demo checkout.
- View order history.

## 💳 Payment Information

The current checkout is a simulated demo payment. No real financial transaction or seller payout is performed.

## 🤖 Future Enhancements

- AI-powered product recommendations
- AI-based product categorization
- Real payment gateway integration
- Seller payout functionality

## 👨‍💻 Developer

**Project:** ReUse AI  
**Type:** Full-Stack Web Application  
**Repository:** https://github.com/kapilanselvam101-del/AI-enabled-reuse-and-resale

---

*Give things another chance. Buy better. Reuse more. Waste less.*