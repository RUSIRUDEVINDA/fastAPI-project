from sqlalchemy import Column, Integer, String, Float
from sqlalchemy.ext.declarative import declarative_base
from models import Products

Base = declarative_base() # Define the base class for declarative models,declarative models Aare such as Products

class Products(Base):

    __tablename__ = "my_products"  # Define the table name in the database

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    price = Column(Float)
    description = Column(String)
    quantity = Column(Integer)
