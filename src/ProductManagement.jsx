
import { useEffect, useState } from "react";

import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "./firebase";
import "./ProductManagement.css";

const categories = [
  "Stationery",
  "Groceries & Snacks",
  "Personal Care",
  "Household Essentials"
];

function ProductManagement() {
  const [products, setProducts] = useState([]);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Stationery");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Get products from Firestore in real time
  useEffect(() => {
    const productsRef = collection(db, "products");

    const unsubscribe = onSnapshot(
      productsRef,
      (snapshot) => {
        const productList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }));

        setProducts(productList);
      },
      (err) => {
        setError("Unable to load products. Check your Firestore rules.");
        console.error(err);
      }
    );

    return () => unsubscribe();
  }, []);

  // Clear form
  const resetForm = () => {
    setName("");
    setCategory("Stationery");
    setPrice("");
    setQuantity("");
    setImageUrl("");
    setEditingId(null);
    setError("");
  };

  // Add or update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const numericPrice = Number(price);
    const numericQuantity = Number(quantity);

    if (
      !name.trim() ||
      !Number.isFinite(numericPrice) ||
      numericPrice < 0 ||
      !Number.isInteger(numericQuantity) ||
      numericQuantity < 0
    ) {
      setError("Enter a valid product name, price and whole-number quantity.");
      return;
    }

    setLoading(true);

    const productData = {
      name: name.trim(),
      category,
      price: numericPrice,
      quantity: numericQuantity,
      imageUrl: imageUrl.trim(),
      updatedAt: serverTimestamp()
    };

    try {
      if (editingId) {
        await updateDoc(
          doc(db, "products", editingId),
          productData
        );
      } else {
        await addDoc(
          collection(db, "products"),
          {
            ...productData,
            createdAt: serverTimestamp()
          }
        );
      }

      resetForm();
    } catch (err) {
      console.error(err);
      setError("Could not save the product. Check Firebase permissions.");
    } finally {
      setLoading(false);
    }
  };

  // Load product details into the form
  const handleEdit = (product) => {
    setName(product.name || "");
    setCategory(product.category || "Stationery");
    setPrice(String(product.price ?? ""));
    setQuantity(String(product.quantity ?? ""));
    setImageUrl(product.imageUrl || "");
    setEditingId(product.id);
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Delete product
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setError("");

    try {
      await deleteDoc(doc(db, "products", id));

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      console.error(err);
      setError("Could not delete the product. Check Firebase permissions.");
    }
  };

  return (
    <section className="product-management">

      <div className="product-heading">
        <div>
          <h2>Product Management</h2>
          <p>Add and manage your store inventory.</p>
        </div>

        <span className="product-count">
          {products.length} Products
        </span>
      </div>

      <div className="product-form-card">

        <h3>{editingId ? "Edit Product" : "Add New Product"}</h3>

        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            <div className="field">
              <label>Product Name</label>
              <input
                type="text"
                placeholder="Example: Notebook"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Price (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Enter price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label>Available Quantity</label>
              <input
                type="number"
                min="0"
                step="1"
                placeholder="Enter quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>

            <div className="field full-width">
              <label>Product Image URL (Optional)</label>
              <input
                type="url"
                placeholder="Paste an image URL"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>

          </div>

          {error && <p className="product-error">{error}</p>}

          <div className="form-actions">
            <button type="submit" disabled={loading}>
              {loading
                ? "Saving..."
                : editingId
                  ? "Update Product"
                  : "Add Product"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>

        </form>
      </div>

      <div className="inventory-card">

        <h3>Current Inventory</h3>

        {products.length === 0 ? (
          <p className="empty-message">
            No products added yet. Add your first product above.
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-name-cell">
                        {product.imageUrl && (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                          />
                        )}
                        <span>{product.name}</span>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td>
                      ₹{Number(product.price).toFixed(2)}
                    </td>

                    <td>{product.quantity}</td>

                    <td>
                      <span
                        className={
                          Number(product.quantity) > 0
                            ? "stock-status in-stock"
                            : "stock-status out-stock"
                        }
                      >
                        {Number(product.quantity) > 0
                          ? "In Stock"
                          : "Out of Stock"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="edit-button"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => handleDelete(product.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </section>
  );
}

export default ProductManagement;
