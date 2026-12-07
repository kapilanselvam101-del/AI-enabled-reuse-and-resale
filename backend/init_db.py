from database import engine
from models import Base

# Create all tables defined in models.py
Base.metadata.create_all(bind=engine)

print("ReUse AI database tables created successfully!")