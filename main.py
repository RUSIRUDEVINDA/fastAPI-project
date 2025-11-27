from fastapi import Depends,FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models import Products
from database import session,engine
import database_models
from sqlalchemy.orm import Session

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React App
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods (GET, POST, PUT, DELETE...)
    allow_headers=["*"],  # Allow all request headers
)


database_models.Base.metadata.create_all(bind=engine)

@app.get("/")
def greet():
    return "hello rusiru"

#product list
product_list = [
    Products(id=1, name="Laptop", price=999.99, description="High-performance laptop", quantity=10),
    Products(id=2, name="Mouse", price=19.99, description="Wireless mouse", quantity=50),
    Products(id=3, name="Camera", price=500.00, description="Digital camera", quantity=60)
]

def init_db():
    db = session()
    count = db.query(database_models.Products).count() # Check if products already exist and meaning of the count is to get the number of rows in the table
    
    if count == 0:      
        for product in product_list:   # Add initial products to the database
           db.add(database_models.Products(**product.model_dump()))# Unpack the product data using ** and map_dump() to convert Pydantic model to dictionary  
        db.commit()                               
        
init_db()

def get_db():
    db = session() # Create a new database session 
    try:
        yield db # Provide the database session to the caller
    finally:
        db.close()

@app.get("/products")
def get_all_products(db:Session = Depends(get_db)):    
    db_products = db.query(database_models.Products).all() # Query the database for all products

    return db_products  # Return the list, NOT a string "products"

@app.get("/products/{id}")
def get_product_by_id(id:int, db:Session = Depends(get_db)):
    db_products = db.query(database_models.Products).filter(database_models.Products.id == id).first() # Query the database for the product with the specified ID and first() means to get the first result as example there is only one product with that id
    for product in product_list:
        if product.id==id:
            return db_products
    return "prodcut not found"

@app.post("/products")
def add_product(product:Products, db:Session = Depends(get_db)): # product:Products mean is the request body should match the Products model
    db.add(database_models.Products(**product.model_dump()))
    db.commit()
    return product

@app.put("/products/{id}")
def update_product(id:int, product:Products, db:Session = Depends(get_db)):
    db_products = db.query(database_models.Products).filter(database_models.Products.id == id).first() 
    if db_products:
        db_products.name = product.name
        db_products.price = product.price
        db_products.description = product.description
        db_products.quantity = product.quantity
        db.commit()
        return "Updated successfully"
    else:
       return "product not found"

@app.delete("/products/{id}")
def delete_product(id:int, db:Session = Depends(get_db)):
    db_products = db.query(database_models.Products).filter(database_models.Products.id == id).first() 
    if db_products:
        db.delete(db_products)
        db.commit()
        return "Deleted successfully"
    else:
         return "product not found"
    