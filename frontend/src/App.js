// App.js
import React, { useState, useEffect } from 'react';
import './App.css';

const App = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [newProduct, setNewProduct] = useState({
    id: '',
    name: '',
    description: '',
    price: '',
    quantity: ''
  });
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(false);

  const API_BASE_URL = 'http://localhost:8000';

  // Fetch products from database
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      if (response.ok) {
        const data = await response.json();
        // Sort products by ID in ascending order
        const sortedProducts = data.sort((a, b) => a.id - b.id);
        setProducts(sortedProducts);
      } else {
        console.error('Failed to fetch products');
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    
    const productData = {
      id: parseInt(newProduct.id),
      name: newProduct.name,
      description: newProduct.description,
      price: parseFloat(newProduct.price),
      quantity: parseInt(newProduct.quantity)
    };

    try {
      if (editingProduct) {
        // Update existing product - try both PUT and PATCH
        let response = await fetch(`${API_BASE_URL}/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(productData),
        });

        // If PUT fails, try PATCH
        if (!response.ok) {
          response = await fetch(`${API_BASE_URL}/products/${editingProduct.id}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData),
          });
        }

        if (response.ok) {
          await fetchProducts();
          setEditingProduct(null);
        } else {
          console.error('Failed to update product');
          alert('Failed to update product. Please check if the ID exists.');
        }
      } else {
        // Add new product
        const response = await fetch(`${API_BASE_URL}/products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(productData),
        });

        if (response.ok) {
          await fetchProducts();
        } else {
          console.error('Failed to add product');
          alert('Failed to add product. Product ID might already exist.');
        }
      }
      
      // Reset form
      setNewProduct({
        id: '',
        name: '',
        description: '',
        price: '',
        quantity: ''
      });
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Error connecting to server. Please make sure the backend is running.');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setNewProduct({
      id: product.id.toString(),
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      quantity: product.quantity.toString()
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          await fetchProducts();
        } else {
          console.error('Failed to delete product');
          alert('Failed to delete product. Product might not exist.');
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Error connecting to server.');
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewProduct({
      ...newProduct,
      [name]: value
    });
  };

  const cancelEdit = () => {
    setEditingProduct(null);
    setNewProduct({
      id: '',
      name: '',
      description: '',
      price: '',
      quantity: ''
    });
  };

  const filteredProducts = products.filter(product =>
    product.id.toString().includes(searchTerm) ||
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="app">
      <header className="app-header">
        <h1>Track Products</h1>
        <div className="total-products">
          <h2>Total: {products.length}</h2>
        </div>
      </header>

      <main className="main-content">
        {/* Add Product Section */}
        <section className="add-product-section">
          <h3>{editingProduct ? 'Edit Product' : 'Add Product'}</h3>
          <form onSubmit={handleAddProduct} className="product-form">
            <div className="form-row">
              <div className="form-group">
                <label>ID</label>
                <input
                  type="number"
                  name="id"
                  value={newProduct.id}
                  onChange={handleInputChange}
                  required
                  disabled={editingProduct} // Disable ID when editing
                />
              </div>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={newProduct.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  name="description"
                  value={newProduct.description}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Price</label>
                <input
                  type="number"
                  name="price"
                  value={newProduct.price}
                  onChange={handleInputChange}
                  step="0.01"
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  value={newProduct.quantity}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-buttons">
                <button type="submit" className="add-button">
                  {editingProduct ? 'Update' : 'Add'}
                </button>
                {editingProduct && (
                  <button type="button" onClick={cancelEdit} className="cancel-button">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>
        </section>

        <hr className="divider" />

        {/* Products Table */}
        <section className="products-section">
          <div className="table-header">
            <h3>Products</h3>
            <div className="search-box">
              <input
                type="text"
                placeholder="Search by id, name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>
          
          <div className="table-container">
            {loading ? (
              <div className="loading">Loading products...</div>
            ) : (
              <table className="products-table">
                <thead>
                  <tr>
                    <th>ID ↑</th>
                    <th>NAME</th>
                    <th>DESCRIPTION</th>
                    <th>PRICE</th>
                    <th>QUANTITY</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(product => (
                    <tr key={product.id}>
                      <td>{product.id}</td>
                      <td>{product.name}</td>
                      <td>{product.description}</td>
                      <td>${product.price.toFixed(2)}</td>
                      <td>{product.quantity}</td>
                      <td className="actions">
                        <button 
                          onClick={() => handleEdit(product)}
                          className="edit-button"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="delete-button"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {filteredProducts.length === 0 && !loading && (
              <div className="no-products">No products found</div>
            )}
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <h2>Track. Manage. Grow.</h2>
          <p>Streamline your inventory with smart product management that scales with your business.</p>
          <div className="powered-by">
            POWERED BY <strong>RUSIRU</strong>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;