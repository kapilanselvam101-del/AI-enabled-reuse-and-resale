
from decimal import Decimal
from pathlib import Path
from uuid import uuid4

from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    status,
    UploadFile,
    File,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from database import engine, get_db, SessionLocal
from models import Base
from models import User, Product, Category, CartItem, Order, OrderItem, Payment
from schemas import (
    UserCreate,
    UserLogin,
    UserResponse,
    ProductCreate,
    ProductUpdate,
    ProductResponse,
)
from security import (
    hash_password,
    verify_password,
    create_access_token,
    verify_access_token,
)


# APP CONFIGURATION
app = FastAPI(
    title="ReUse AI API",
    description="Backend API for the ReUse AI marketplace",
    version="1.4.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "https://ai-enabled-reuse-and-resale-ui76.vercel.app",
        "https://ai-enabled-reuse-and-resale-q2st.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer(auto_error=False)


# PRODUCT IMAGE STORAGE
UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app.mount(
    "/uploads",
    StaticFiles(directory=str(UPLOAD_DIR)),
    name="uploads",
)


# CREATE MARKETPLACE CATEGORIES
@app.on_event("startup")
def create_default_categories():

    Base.metadata.create_all(bind=engine)

    category_names = [
        "Electronics",
        "Books",
        "Furniture",
        "Fashion",
        "Sports",
        "Home & Living",
    ]

    db = SessionLocal()

    try:
        for category_name in category_names:
            exists = db.query(Category).filter(
                Category.name == category_name
            ).first()

            if not exists:
                db.add(Category(name=category_name))

        db.commit()

    finally:
        db.close()


# AUTHENTICATION
def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: Session = Depends(get_db),
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required",
        )

    user_id = verify_access_token(credentials.credentials)

    if user_id is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token",
        )

    user = db.query(User).filter(User.id == user_id).first()

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=401,
            detail="User not found or inactive",
        )

    return user


# HOME AND HEALTH
@app.get("/")
def home():
    return {
        "message": "Welcome to ReUse AI!",
        "status": "Backend is running successfully",
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


# REGISTER
@app.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_user(
    user_data: UserCreate,
    db: Session = Depends(get_db),
):
    email = user_data.email.strip().lower()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered",
        )

    new_user = User(
        name=user_data.name.strip(),
        email=email,
        hashed_password=hash_password(user_data.password),
        role="buyer",
    )

    db.add(new_user)

    try:
        db.commit()
        db.refresh(new_user)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create account",
        )

    return new_user


# LOGIN
@app.post("/login")
def login_user(
    user_data: UserLogin,
    db: Session = Depends(get_db),
):
    email = user_data.email.strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not verify_password(
        user_data.password,
        user.hashed_password,
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="This account is inactive",
        )

    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
        },
    }


# MY PROFILE
@app.get("/me", response_model=UserResponse)
def get_my_profile(
    current_user: User = Depends(get_current_user),
):
    return current_user


# CATEGORIES
@app.get("/categories")
def get_categories(
    db: Session = Depends(get_db),
):
    return db.query(Category).order_by(
        Category.name
    ).all()


# CREATE PRODUCT
@app.post(
    "/products",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    category = db.query(Category).filter(
        Category.id == product_data.category_id
    ).first()

    if category is None:
        raise HTTPException(
            status_code=404,
            detail="Category not found",
        )

    new_product = Product(
        title=product_data.title.strip(),
        description=product_data.description.strip(),
        price=product_data.price,
        condition=product_data.condition.strip(),
        seller_id=current_user.id,
        category_id=category.id,
    )

    db.add(new_product)

    try:
        db.commit()
        db.refresh(new_product)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create product",
        )

    return new_product

# EDIT PRODUCT
@app.put(
    "/products/{product_id}",
    response_model=ProductResponse,
)
def update_product(
    product_id: int,
    product_data: ProductUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.seller_id == current_user.id,
    ).first()

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found or you are not the seller",
        )

    if product.status != "available":
        raise HTTPException(
            status_code=400,
            detail="Sold products cannot be edited",
        )

    category = db.query(Category).filter(
        Category.id == product_data.category_id
    ).first()

    if category is None:
        raise HTTPException(
            status_code=404,
            detail="Category not found",
        )

    product.title = product_data.title.strip()
    product.description = product_data.description.strip()
    product.price = product_data.price
    product.condition = product_data.condition.strip()
    product.category_id = category.id

    try:
        db.commit()
        db.refresh(product)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update product",
        )

    return product


# UPLOAD PRODUCT IMAGE
@app.post(
    "/products/{product_id}/image",
    response_model=ProductResponse,
)
async def upload_product_image(
    product_id: int,
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.seller_id == current_user.id,
    ).first()

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found or you are not the seller",
        )

    allowed_types = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
    }

    if image.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed",
        )

    image_content = await image.read()

    if not image_content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded image is empty",
        )

    if len(image_content) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image size must be 5 MB or less",
        )

    filename = f"{uuid4().hex}{allowed_types[image.content_type]}"
    file_path = UPLOAD_DIR / filename

    try:
        file_path.write_bytes(image_content)

        product.image_url = f"/uploads/{filename}"

        db.commit()
        db.refresh(product)

    except Exception:
        db.rollback()

        if file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=500,
            detail="Unable to save product image",
        )

    finally:
        await image.close()

    return product


# PUBLIC MARKETPLACE
@app.get(
    "/products",
    response_model=list[ProductResponse],
)
def get_products(
    db: Session = Depends(get_db),
):
    return (
        db.query(Product)
        .filter(Product.status == "available")
        .order_by(Product.created_at.desc())
        .all()
    )


# MY LISTINGS
@app.get(
    "/my-products",
    response_model=list[ProductResponse],
)
def get_my_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Product)
        .filter(Product.seller_id == current_user.id)
        .order_by(Product.created_at.desc())
        .all()
    )


# SINGLE PRODUCT
@app.get(
    "/products/{product_id}",
    response_model=ProductResponse,
)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.status == "available",
    ).first()

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    return product


# SHOPPING CART
@app.get("/cart")
def get_cart(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cart_items = db.query(CartItem).filter(
        CartItem.user_id == current_user.id
    ).all()

    items = []
    total = Decimal("0.00")

    for cart_item in cart_items:
        product = db.query(Product).filter(
            Product.id == cart_item.product_id
        ).first()

        if product is None or product.status != "available":
            continue

        line_total = Decimal(str(product.price)) * cart_item.quantity
        total += line_total

        items.append({
            "cart_item_id": cart_item.id,
            "product_id": product.id,
            "title": product.title,
            "price": float(product.price),
            "quantity": cart_item.quantity,
            "line_total": float(line_total),
            "seller_id": product.seller_id,
            "image_url": product.image_url,
        })

    return {
        "items": items,
        "item_count": len(items),
        "total": float(total),
    }


# ADD TO CART
@app.post(
    "/cart/{product_id}",
    status_code=status.HTTP_201_CREATED,
)
def add_to_cart(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.status == "available",
    ).first()

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Product is not available",
        )

    if product.seller_id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot buy your own product",
        )

    existing_item = db.query(CartItem).filter(
        CartItem.user_id == current_user.id,
        CartItem.product_id == product_id,
    ).first()

    if existing_item:
        return {"message": "Product is already in your cart"}

    db.add(CartItem(
        user_id=current_user.id,
        product_id=product_id,
        quantity=1,
    ))

    try:
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to add product to cart",
        )

    return {"message": "Product added to cart"}


# REMOVE FROM CART
@app.delete("/cart/{product_id}")
def remove_from_cart(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cart_item = db.query(CartItem).filter(
        CartItem.user_id == current_user.id,
        CartItem.product_id == product_id,
    ).first()

    if cart_item is None:
        raise HTTPException(
            status_code=404,
            detail="Cart item not found",
        )

    db.delete(cart_item)
    db.commit()

    return {"message": "Product removed from cart"}


# DEMO CHECKOUT ONLY — NO REAL PAYMENT
@app.post("/checkout")
def demo_checkout(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        cart_items = (
            db.query(CartItem)
            .filter(CartItem.user_id == current_user.id)
            .with_for_update()
            .all()
        )

        if not cart_items:
            raise HTTPException(
                status_code=400,
                detail="Your cart is empty",
            )

        products = []

        for cart_item in cart_items:
            product = (
                db.query(Product)
                .filter(Product.id == cart_item.product_id)
                .with_for_update()
                .first()
            )

            if product is None or product.status != "available":
                raise HTTPException(
                    status_code=409,
                    detail="A product in your cart is no longer available",
                )

            if product.seller_id == current_user.id:
                raise HTTPException(
                    status_code=400,
                    detail="Your cart contains your own product",
                )

            products.append((cart_item, product))

        seller_ids = {
            product.seller_id
            for _, product in products
        }

        if len(seller_ids) > 1:
            raise HTTPException(
                status_code=400,
                detail="For this version, checkout one seller's products at a time",
            )

        total = sum(
            (
                Decimal(str(product.price)) * cart_item.quantity
                for cart_item, product in products
            ),
            Decimal("0.00"),
        )

        new_order = Order(
            user_id=current_user.id,
            total_amount=float(total),
            status="demo_confirmed",
        )

        db.add(new_order)
        db.flush()

        for cart_item, product in products:
            db.add(OrderItem(
                order_id=new_order.id,
                product_id=product.id,
                quantity=cart_item.quantity,
                price=product.price,
            ))

            product.status = "sold"
            db.delete(cart_item)

        demo_payment = Payment(
            order_id=new_order.id,
            amount=float(total),
            status="simulated_success",
            payment_method="demo",
        )

        db.add(demo_payment)

        db.commit()
        db.refresh(new_order)

        return {
            "message": "Demo checkout completed. No real payment was taken.",
            "order_id": new_order.id,
            "total_amount": float(total),
            "order_status": new_order.status,
            "payment_status": demo_payment.status,
            "payment_method": "demo",
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as e:
        db.rollback()
        print("\n========== CHECKOUT ERROR ==========")
        print("ERROR TYPE:", type(e).__name__)
        print("ERROR MESSAGE:", repr(e))
        print("====================================\n")
        raise HTTPException(
            status_code=500,
            detail=f"Demo checkout failed: {type(e).__name__}: {e}",
        )


# MY ORDERS
@app.get("/orders")
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    orders = (
        db.query(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )

    result = []

    for order in orders:
        order_items = db.query(OrderItem).filter(
            OrderItem.order_id == order.id
        ).all()

        items = []

        for item in order_items:
            product = db.query(Product).filter(
                Product.id == item.product_id
            ).first()

            items.append({
                "product_id": item.product_id,
                "title": (
                    product.title
                    if product
                    else "Product no longer available"
                ),
                "quantity": item.quantity,
                "unit_price": float(item.price),
            })

        payment = db.query(Payment).filter(
            Payment.order_id == order.id
        ).first()

        result.append({
            "order_id": order.id,
            "total_amount": float(order.total_amount),
            "status": order.status,
            "payment_status": (
                payment.status if payment else "not_recorded"
            ),
            "created_at": order.created_at,
            "items": items,
        })

    return result
