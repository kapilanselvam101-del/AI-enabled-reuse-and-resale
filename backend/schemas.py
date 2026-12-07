
from pydantic import BaseModel, Field


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str

    model_config = {"from_attributes": True}


class ProductCreate(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    description: str = Field(min_length=10, max_length=2000)
    price: float = Field(gt=0)
    condition: str = Field(min_length=2, max_length=30)
    category_id: int = Field(gt=0)


class ProductUpdate(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    description: str = Field(min_length=10, max_length=2000)
    price: float = Field(gt=0)
    condition: str = Field(min_length=2, max_length=30)
    category_id: int = Field(gt=0)


class ProductResponse(BaseModel):
    id: int
    title: str
    description: str
    price: float
    condition: str
    status: str
    seller_id: int
    category_id: int
    image_url: str | None = None

    model_config = {"from_attributes": True}
